/**
 * Accounts. The server never sees a password or anything a user wrote.
 *
 * The browser turns the password into two keys: one proves who you are (sent here, stored only
 * as a scrypt hash) and one encrypts a random data key (never sent). Everything on the device is
 * encrypted with that data key before upload, so this store holds a username, password and
 * recovery-code verifiers, two wrapped copies of the data key, and one encrypted blob.
 *
 * Storage: Upstash Redis over REST when configured, an in-memory map otherwise (development and
 * tests only), the same as push.
 */
import { randomBytes, scrypt as scryptCb, timingSafeEqual, createHash } from "node:crypto";

export interface KV {
  get(key: string): Promise<string | null>;
  set(key: string, value: string, ttlSec?: number): Promise<void>;
  /** Sets only if absent; true when set. */
  setNew(key: string, value: string): Promise<boolean>;
  del(key: string): Promise<void>;
  /** Increments a counter and returns it; the first increment starts the TTL. */
  incr(key: string, ttlSec: number): Promise<number>;
}

export function memoryKV(): KV {
  const g = globalThis as unknown as { __uhKV?: Map<string, { v: string; exp: number }> };
  const m = (g.__uhKV ??= new Map());
  const live = (k: string) => {
    const e = m.get(k);
    if (!e) return null;
    if (e.exp && e.exp < Date.now()) {
      m.delete(k);
      return null;
    }
    return e;
  };
  return {
    async get(k) {
      return live(k)?.v ?? null;
    },
    async set(k, v, ttl) {
      m.set(k, { v, exp: ttl ? Date.now() + ttl * 1000 : 0 });
    },
    async setNew(k, v) {
      if (live(k)) return false;
      m.set(k, { v, exp: 0 });
      return true;
    },
    async del(k) {
      m.delete(k);
    },
    async incr(k, ttl) {
      const e = live(k);
      const n = (e ? Number(e.v) : 0) + 1;
      m.set(k, { v: String(n), exp: e?.exp || Date.now() + ttl * 1000 });
      return n;
    },
  };
}

export function upstashKV(url: string, token: string, fetchImpl: typeof fetch = fetch): KV {
  const call = async (cmd: (string | number)[]) => {
    const res = await fetchImpl(url, { method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" }, body: JSON.stringify(cmd) });
    if (!res.ok) throw new Error(`Store error ${res.status}`);
    return ((await res.json()) as { result: unknown }).result;
  };
  return {
    async get(k) {
      return ((await call(["GET", k])) as string | null) ?? null;
    },
    async set(k, v, ttl) {
      await call(ttl ? ["SET", k, v, "EX", ttl] : ["SET", k, v]);
    },
    async setNew(k, v) {
      return (await call(["SET", k, v, "NX"])) === "OK";
    },
    async del(k) {
      await call(["DEL", k]);
    },
    async incr(k, ttl) {
      const n = Number(await call(["INCR", k]));
      if (n === 1) await call(["EXPIRE", k, ttl]);
      return n;
    },
  };
}

export function kvFromEnv(): KV {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  return url && token ? upstashKV(url, token) : memoryKV();
}

/* ---------------- Validation ---------------- */

export const USERNAME = /^[a-z0-9][a-z0-9_.-]{2,31}$/;
const HEX64 = /^[0-9a-f]{64}$/;
const B64 = /^[A-Za-z0-9+/=_-]+$/;
/** Largest encrypted blob accepted (base64 characters). */
export const MAX_BLOB = 4 * 1024 * 1024;
const SESSION_TTL = 60 * 60 * 24 * 180;
const FAIL_LIMIT = 10;
const FAIL_WINDOW = 15 * 60;

export interface AccountRecord {
  username: string;
  /** scrypt(salt, auth) for the password and the recovery code. */
  pw: { salt: string; hash: string };
  rc: { salt: string; hash: string };
  /** The data key, encrypted with the password key and with the recovery key (client-side). */
  wrapped: string;
  wrappedRecovery: string;
  createdAt: number;
}

export interface DataRecord {
  blob: string;
  version: number;
  updatedAt: number;
}

export type Result<T> = { ok: true; value: T } | { ok: false; status: number; error: string };
const fail = (status: number, error: string) => ({ ok: false, status, error }) as const;
const ok = <T,>(value: T) => ({ ok: true, value }) as const;

const isWrapped = (s: unknown): s is string => typeof s === "string" && s.length > 20 && s.length < 400 && B64.test(s);

function scrypt(secret: string, salt: string): Promise<string> {
  return new Promise((resolve, reject) =>
    scryptCb(secret, salt, 32, { N: 16384, r: 8, p: 1 }, (err, key) => (err ? reject(err) : resolve(key.toString("hex")))),
  );
}

async function verifier(secret: string) {
  const salt = randomBytes(16).toString("hex");
  return { salt, hash: await scrypt(secret, salt) };
}

async function matches(secret: string, v: { salt: string; hash: string }) {
  const got = Buffer.from(await scrypt(secret, v.salt), "hex");
  const want = Buffer.from(v.hash, "hex");
  return got.length === want.length && timingSafeEqual(got, want);
}

const tokenHash = (t: string) => createHash("sha256").update(t).digest("hex");
const keys = {
  account: (u: string) => `uh:acct:${u}`,
  data: (u: string) => `uh:data:${u}`,
  session: (t: string) => `uh:sess:${tokenHash(t)}`,
  fails: (u: string) => `uh:fail:${u}`,
};

async function newSession(kv: KV, username: string): Promise<string> {
  const token = randomBytes(32).toString("base64url");
  await kv.set(keys.session(token), username, SESSION_TTL);
  return token;
}

/** The username a bearer token belongs to, or null. */
export async function sessionUser(kv: KV, authorization: string | null): Promise<string | null> {
  const m = /^Bearer ([A-Za-z0-9_-]{20,100})$/.exec(authorization ?? "");
  if (!m) return null;
  return kv.get(keys.session(m[1]));
}

async function loadAccount(kv: KV, username: string): Promise<AccountRecord | null> {
  const raw = await kv.get(keys.account(username));
  return raw ? (JSON.parse(raw) as AccountRecord) : null;
}

/* ---------------- Operations ---------------- */

export async function register(kv: KV, body: Record<string, unknown>): Promise<Result<{ token: string }>> {
  const { username, auth, recoveryAuth, wrapped, wrappedRecovery } = body;
  if (typeof username !== "string" || !USERNAME.test(username)) return fail(400, "Usernames are 3 to 32 letters, numbers, dots, dashes or underscores.");
  if (typeof auth !== "string" || !HEX64.test(auth) || typeof recoveryAuth !== "string" || !HEX64.test(recoveryAuth)) return fail(400, "bad request");
  if (!isWrapped(wrapped) || !isWrapped(wrappedRecovery)) return fail(400, "bad request");
  const rec: AccountRecord = { username, pw: await verifier(auth), rc: await verifier(recoveryAuth), wrapped, wrappedRecovery, createdAt: Date.now() };
  if (!(await kv.setNew(keys.account(username), JSON.stringify(rec)))) return fail(409, "That username is taken.");
  return ok({ token: await newSession(kv, username) });
}

async function throttled(kv: KV, username: string): Promise<boolean> {
  const n = Number((await kv.get(keys.fails(username))) ?? 0);
  return n >= FAIL_LIMIT;
}

export async function login(kv: KV, body: Record<string, unknown>): Promise<Result<{ token: string; wrapped: string }>> {
  const { username, auth } = body;
  if (typeof username !== "string" || !USERNAME.test(username) || typeof auth !== "string" || !HEX64.test(auth)) return fail(400, "bad request");
  if (await throttled(kv, username)) return fail(429, "Too many tries. Wait 15 minutes and try again.");
  const acct = await loadAccount(kv, username);
  // Same answer for an unknown user and a wrong password.
  if (!acct || !(await matches(auth, acct.pw))) {
    await kv.incr(keys.fails(username), FAIL_WINDOW);
    return fail(401, "That username and password don't match.");
  }
  await kv.del(keys.fails(username));
  return ok({ token: await newSession(kv, username), wrapped: acct.wrapped });
}

/** Signs in with the recovery code; the client must then set a new password. */
export async function recover(kv: KV, body: Record<string, unknown>): Promise<Result<{ token: string; wrappedRecovery: string }>> {
  const { username, recoveryAuth } = body;
  if (typeof username !== "string" || !USERNAME.test(username) || typeof recoveryAuth !== "string" || !HEX64.test(recoveryAuth)) return fail(400, "bad request");
  if (await throttled(kv, username)) return fail(429, "Too many tries. Wait 15 minutes and try again.");
  const acct = await loadAccount(kv, username);
  if (!acct || !(await matches(recoveryAuth, acct.rc))) {
    await kv.incr(keys.fails(username), FAIL_WINDOW);
    return fail(401, "That username and recovery code don't match.");
  }
  await kv.del(keys.fails(username));
  return ok({ token: await newSession(kv, username), wrappedRecovery: acct.wrappedRecovery });
}

export async function changePassword(kv: KV, username: string, body: Record<string, unknown>): Promise<Result<true>> {
  const { auth, wrapped } = body;
  if (typeof auth !== "string" || !HEX64.test(auth) || !isWrapped(wrapped)) return fail(400, "bad request");
  const acct = await loadAccount(kv, username);
  if (!acct) return fail(404, "not found");
  await kv.set(keys.account(username), JSON.stringify({ ...acct, pw: await verifier(auth), wrapped }));
  return ok(true);
}

export async function getData(kv: KV, username: string): Promise<Result<DataRecord | null>> {
  if (!(await loadAccount(kv, username))) return fail(404, "not found");
  const raw = await kv.get(keys.data(username));
  return ok(raw ? (JSON.parse(raw) as DataRecord) : null);
}

/** Saves the encrypted blob. baseVersion must match the stored version, so two devices can't silently overwrite each other. */
export async function putData(kv: KV, username: string, body: Record<string, unknown>): Promise<Result<{ version: number }>> {
  const { blob, baseVersion, force } = body;
  if (typeof blob !== "string" || !blob.length || blob.length > MAX_BLOB || !B64.test(blob)) return fail(400, "bad request");
  // A session can outlive its account (deleted on another device): don't recreate the data.
  if (!(await loadAccount(kv, username))) return fail(404, "not found");
  const cur = await getData(kv, username);
  const version = cur.ok && cur.value ? cur.value.version : 0;
  if (force !== true && baseVersion !== version) return fail(409, "conflict");
  const next: DataRecord = { blob, version: version + 1, updatedAt: Date.now() };
  await kv.set(keys.data(username), JSON.stringify(next));
  return ok({ version: next.version });
}

export async function logout(kv: KV, authorization: string | null): Promise<void> {
  const m = /^Bearer ([A-Za-z0-9_-]{20,100})$/.exec(authorization ?? "");
  if (m) await kv.del(keys.session(m[1]));
}

export async function deleteAccount(kv: KV, username: string, authorization: string | null): Promise<void> {
  await kv.del(keys.account(username));
  await kv.del(keys.data(username));
  await logout(kv, authorization);
}
