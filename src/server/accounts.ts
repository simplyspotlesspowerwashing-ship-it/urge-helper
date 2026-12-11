/**
 * Accounts: sign in with Google, back up progress, move it to another device.
 *
 * Google proves who someone is with a signed ID token; we check its signature against Google's
 * published keys, its audience (our client ID), issuer and expiry, and key the account on the
 * token's subject ("sub"), which never changes for a Google account. We keep the email only to
 * show which account is signed in.
 *
 * The backup is the device's data as JSON. It's encrypted at rest here with a server key
 * (AES-256-GCM, ACCOUNT_DATA_KEY), so a leaked database copy is unreadable without that key. The
 * server can read it, though; the privacy copy says so.
 *
 * Storage: Upstash Redis over REST when configured, an in-memory map otherwise (development and
 * tests only), the same as push.
 */
import { createCipheriv, createDecipheriv, createHash, createPublicKey, randomBytes, verify as verifySig, type JsonWebKey } from "node:crypto";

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

/* ---------------- Settings ---------------- */

/** The OAuth client ID from Google Cloud. Public: the browser needs it for the button. */
export const googleClientId = () => process.env.GOOGLE_CLIENT_ID?.trim() || "";

/** Largest backup accepted (characters of JSON). */
export const MAX_BLOB = 4 * 1024 * 1024;
const SESSION_TTL = 60 * 60 * 24 * 180;
const ISSUERS = ["accounts.google.com", "https://accounts.google.com"];
const SKEW = 60;

export type Result<T> = { ok: true; value: T } | { ok: false; status: number; error: string };
const fail = (status: number, error: string) => ({ ok: false, status, error }) as const;
const ok = <T,>(value: T) => ({ ok: true, value }) as const;

export interface AccountRecord {
  sub: string;
  email: string;
  createdAt: number;
}

export interface DataRecord {
  /** The backup, sealed with the server key: base64url(iv | ciphertext | tag). */
  sealed: string;
  version: number;
  updatedAt: number;
}

const tokenHash = (t: string) => createHash("sha256").update(t).digest("hex");
const keys = {
  account: (sub: string) => `uh:g:acct:${sub}`,
  data: (sub: string) => `uh:g:data:${sub}`,
  session: (t: string) => `uh:g:sess:${tokenHash(t)}`,
};

/* ---------------- Google ID tokens ---------------- */

type Jwk = JsonWebKey & { kid?: string };
export type KeySource = () => Promise<Jwk[]>;

let cachedKeys: { keys: Jwk[]; until: number } | null = null;
/** Google's signing keys, cached for as long as Google's Cache-Control says. */
export const googleKeys: KeySource = async () => {
  if (cachedKeys && cachedKeys.until > Date.now()) return cachedKeys.keys;
  const res = await fetch("https://www.googleapis.com/oauth2/v3/certs");
  if (!res.ok) throw new Error(`Google keys: ${res.status}`);
  const maxAge = Number(/max-age=(\d+)/.exec(res.headers.get("cache-control") ?? "")?.[1] ?? 3600);
  const { keys: k } = (await res.json()) as { keys: Jwk[] };
  cachedKeys = { keys: k, until: Date.now() + Math.min(maxAge, 86400) * 1000 };
  return k;
};

const b64url = (s: string) => Buffer.from(s, "base64url");

export interface GoogleIdentity {
  sub: string;
  email: string;
}

/** Checks a Google ID token. Returns who it's for, or a reason it was refused. */
export async function verifyGoogleToken(token: string, clientId: string, getKeys: KeySource = googleKeys, now = Date.now()): Promise<Result<GoogleIdentity>> {
  if (!clientId) return fail(503, "Google sign-in isn't set up on this server yet.");
  const parts = token.split(".");
  if (parts.length !== 3 || token.length > 4096) return fail(400, "bad request");
  let header: { alg?: string; kid?: string };
  let claims: { iss?: string; aud?: string; sub?: string; email?: string; exp?: number; iat?: number };
  try {
    header = JSON.parse(b64url(parts[0]).toString("utf8"));
    claims = JSON.parse(b64url(parts[1]).toString("utf8"));
  } catch {
    return fail(400, "bad request");
  }
  if (header.alg !== "RS256" || !header.kid) return fail(401, "That sign-in didn't check out. Try again.");
  const jwk = (await getKeys()).find((k) => k.kid === header.kid);
  if (!jwk) return fail(401, "That sign-in didn't check out. Try again.");
  const signed = verifySig("RSA-SHA256", Buffer.from(`${parts[0]}.${parts[1]}`), createPublicKey({ key: jwk, format: "jwk" }), b64url(parts[2]));
  if (!signed) return fail(401, "That sign-in didn't check out. Try again.");
  const t = now / 1000;
  if (!claims.iss || !ISSUERS.includes(claims.iss) || claims.aud !== clientId) return fail(401, "That sign-in didn't check out. Try again.");
  if (typeof claims.exp !== "number" || claims.exp + SKEW < t) return fail(401, "That sign-in expired. Try again.");
  if (typeof claims.iat === "number" && claims.iat - SKEW > t) return fail(401, "That sign-in didn't check out. Try again.");
  if (typeof claims.sub !== "string" || !/^[0-9A-Za-z_-]{1,255}$/.test(claims.sub)) return fail(401, "That sign-in didn't check out. Try again.");
  return ok({ sub: claims.sub, email: typeof claims.email === "string" ? claims.email.slice(0, 320) : "" });
}

/* ---------------- Encryption at rest ---------------- */

let devKey: Buffer | null = null;
/** ACCOUNT_DATA_KEY: 32 random bytes, base64. Without it (development, tests) a per-process key is used. */
export function dataKey(): Buffer | null {
  const raw = process.env.ACCOUNT_DATA_KEY?.trim();
  if (raw) {
    const k = Buffer.from(raw, "base64");
    return k.length === 32 ? k : null;
  }
  // Real storage without a real key would lose every backup on restart: refuse instead.
  if (process.env.UPSTASH_REDIS_REST_URL) return null;
  return (devKey ??= randomBytes(32));
}

export function seal(key: Buffer, text: string): string {
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", key, iv);
  const ct = Buffer.concat([c.update(text, "utf8"), c.final()]);
  return Buffer.concat([iv, ct, c.getAuthTag()]).toString("base64url");
}

export function unseal(key: Buffer, sealed: string): string {
  const b = Buffer.from(sealed, "base64url");
  const d = createDecipheriv("aes-256-gcm", key, b.subarray(0, 12));
  d.setAuthTag(b.subarray(b.length - 16));
  return Buffer.concat([d.update(b.subarray(12, b.length - 16)), d.final()]).toString("utf8");
}

/* ---------------- Sessions ---------------- */

async function newSession(kv: KV, sub: string): Promise<string> {
  const token = randomBytes(32).toString("base64url");
  await kv.set(keys.session(token), sub, SESSION_TTL);
  return token;
}

const bearer = (authorization: string | null) => /^Bearer ([A-Za-z0-9_-]{20,100})$/.exec(authorization ?? "")?.[1] ?? null;

/** The account a bearer token belongs to, or null. */
export async function sessionUser(kv: KV, authorization: string | null): Promise<string | null> {
  const t = bearer(authorization);
  return t ? kv.get(keys.session(t)) : null;
}

async function loadAccount(kv: KV, sub: string): Promise<AccountRecord | null> {
  const raw = await kv.get(keys.account(sub));
  return raw ? (JSON.parse(raw) as AccountRecord) : null;
}

/* ---------------- Operations ---------------- */

/** Signs in with a Google ID token, creating the account the first time. */
export async function googleSignIn(kv: KV, body: Record<string, unknown>, getKeys: KeySource = googleKeys): Promise<Result<{ token: string; email: string; created: boolean }>> {
  const { credential } = body;
  if (typeof credential !== "string") return fail(400, "bad request");
  const who = await verifyGoogleToken(credential, googleClientId(), getKeys);
  if (!who.ok) return who;
  const { sub, email } = who.value;
  const existing = await loadAccount(kv, sub);
  const rec: AccountRecord = { sub, email, createdAt: existing?.createdAt ?? Date.now() };
  await kv.set(keys.account(sub), JSON.stringify(rec));
  return ok({ token: await newSession(kv, sub), email, created: !existing });
}

export async function getData(kv: KV, sub: string): Promise<Result<{ text: string; version: number; updatedAt: number } | null>> {
  if (!(await loadAccount(kv, sub))) return fail(404, "not found");
  const raw = await kv.get(keys.data(sub));
  if (!raw) return ok(null);
  const key = dataKey();
  if (!key) return fail(500, "Backups aren't set up correctly on this server.");
  const rec = JSON.parse(raw) as DataRecord;
  try {
    return ok({ text: unseal(key, rec.sealed), version: rec.version, updatedAt: rec.updatedAt });
  } catch {
    return fail(500, "The saved backup couldn't be read.");
  }
}

/** Saves the backup. baseVersion must match the stored version, so two devices can't silently overwrite each other. */
export async function putData(kv: KV, sub: string, body: Record<string, unknown>): Promise<Result<{ version: number }>> {
  const { text, baseVersion, force } = body;
  if (typeof text !== "string" || !text.length || text.length > MAX_BLOB) return fail(400, "bad request");
  // A session can outlive its account (deleted on another device): don't recreate the data.
  if (!(await loadAccount(kv, sub))) return fail(404, "not found");
  const key = dataKey();
  if (!key) return fail(500, "Backups aren't set up correctly on this server.");
  const raw = await kv.get(keys.data(sub));
  const version = raw ? (JSON.parse(raw) as DataRecord).version : 0;
  if (force !== true && baseVersion !== version) return fail(409, "conflict");
  const next: DataRecord = { sealed: seal(key, text), version: version + 1, updatedAt: Date.now() };
  await kv.set(keys.data(sub), JSON.stringify(next));
  return ok({ version: next.version });
}

export async function logout(kv: KV, authorization: string | null): Promise<void> {
  const t = bearer(authorization);
  if (t) await kv.del(keys.session(t));
}

export async function deleteAccount(kv: KV, sub: string, authorization: string | null): Promise<void> {
  await kv.del(keys.account(sub));
  await kv.del(keys.data(sub));
  await logout(kv, authorization);
}
