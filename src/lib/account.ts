/**
 * Accounts, client side. Keys come from the password in this browser; the server gets a proof of
 * the password (never the password) and encrypted data (never the key).
 *
 *   password ──PBKDF2──▶ auth (sent, stored as a scrypt hash) + key-encryption key (kept here)
 *   random data key ──AES-GCM with that key──▶ "wrapped" (stored on the server)
 *   everything on the device ──AES-GCM with the data key──▶ blob (stored on the server)
 *
 * A recovery code does the same as a second password. Lose both and the data can't be read by
 * anyone, including us. That's the point.
 */
import { exportAll, importAll, parseBackup } from "./backup";
import { withBase } from "./base";

const enc = new TextEncoder();
const dec = new TextDecoder();
const ITERATIONS = 310_000;

/* ---------------- Encoding ---------------- */

export function toB64(b: Uint8Array): string {
  let s = "";
  for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000));
  return btoa(s).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
}

export function fromB64(s: string): Uint8Array {
  const t = s.replaceAll("-", "+").replaceAll("_", "/");
  const bin = atob(t + "=".repeat((4 - (t.length % 4)) % 4));
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

const hex = (b: Uint8Array) => [...b].map((x) => x.toString(16).padStart(2, "0")).join("");

/* ---------------- Keys ---------------- */

export const MIN_PASSWORD = 10;
export const USERNAME_RE = /^[a-z0-9][a-z0-9_.-]{2,31}$/;

export function normalizeUsername(u: string): string {
  return u.trim().toLowerCase();
}

/** Recovery codes: 20 characters without look-alikes, shown in groups of 4. */
const RC_ALPHABET = "ABCDEFGHJKMNPQRSTVWXYZ23456789";
export function newRecoveryCode(): string {
  const r = crypto.getRandomValues(new Uint8Array(20));
  const chars = [...r].map((x) => RC_ALPHABET[x % RC_ALPHABET.length]);
  return chars.join("").match(/.{4}/g)!.join("-");
}
export function normalizeRecoveryCode(c: string): string {
  return c.toUpperCase().replace(/[^A-Z0-9]/g, "");
}

/** auth: proof for the server. kek: encrypts the data key. Purpose keeps password and recovery keys apart. */
export async function deriveKeys(username: string, secret: string, purpose: "password" | "recovery") {
  const base = await crypto.subtle.importKey("raw", enc.encode(secret), "PBKDF2", false, ["deriveBits"]);
  const bits = new Uint8Array(
    await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: enc.encode(`urge-helper/v1/${purpose}/${username}`), iterations: ITERATIONS }, base, 512),
  );
  const kek = await crypto.subtle.importKey("raw", bits.slice(32), "AES-GCM", false, ["encrypt", "decrypt"]);
  return { auth: hex(bits.slice(0, 32)), kek };
}

async function seal(key: CryptoKey, data: Uint8Array): Promise<string> {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, data as BufferSource));
  const out = new Uint8Array(12 + ct.length);
  out.set(iv);
  out.set(ct, 12);
  return toB64(out);
}

async function open(key: CryptoKey, sealed: string): Promise<Uint8Array> {
  const b = fromB64(sealed);
  return new Uint8Array(await crypto.subtle.decrypt({ name: "AES-GCM", iv: b.slice(0, 12) }, key, b.slice(12) as BufferSource));
}

export const newDataKey = () => crypto.getRandomValues(new Uint8Array(32));
export const wrapKey = (kek: CryptoKey, dataKey: Uint8Array) => seal(kek, dataKey);
export const unwrapKey = (kek: CryptoKey, wrapped: string) => open(kek, wrapped);
const aes = (raw: Uint8Array) => crypto.subtle.importKey("raw", raw as BufferSource, "AES-GCM", false, ["encrypt", "decrypt"]);

export async function encryptText(dataKey: Uint8Array, text: string): Promise<string> {
  return seal(await aes(dataKey), enc.encode(text));
}

export async function decryptText(dataKey: Uint8Array, blob: string): Promise<string> {
  return dec.decode(await open(await aes(dataKey), blob));
}

/* ---------------- Local session ---------------- */

const LS = "uh-account";

export interface LocalAccount {
  username: string;
  token: string;
  /** The data key, base64. Kept on this device beside the data it protects. */
  key: string;
  /** Server version this device last matched. */
  version: number;
  /** Hash of the data last uploaded or downloaded, to tell whether anything changed since. */
  hash: string;
  syncedAt: string | null;
  /** Set when the account and this device both changed since they last matched. */
  conflict?: boolean;
}

export function getAccount(): LocalAccount | null {
  if (typeof window === "undefined") return null;
  try {
    return JSON.parse(localStorage.getItem(LS) ?? "null") as LocalAccount | null;
  } catch {
    return null;
  }
}

export function saveAccount(a: LocalAccount | null) {
  if (a) localStorage.setItem(LS, JSON.stringify(a));
  else localStorage.removeItem(LS);
  window.dispatchEvent(new Event("uh-account"));
}

/** Accounts need the server; the static previews (GitHub Pages, the artifact) have none. */
export const accountsAvailable = () => process.env.NEXT_PUBLIC_ACCOUNTS !== "0";

/* ---------------- Server calls ---------------- */

export class AccountError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
  }
}

async function call<T>(op: string, opts: { method?: "GET" | "POST"; body?: unknown; token?: string } = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch(withBase(`/api/account/${op}`), {
      method: opts.method ?? "POST",
      headers: { "Content-Type": "application/json", ...(opts.token ? { Authorization: `Bearer ${opts.token}` } : {}) },
      body: opts.body === undefined ? undefined : JSON.stringify(opts.body),
      cache: "no-store",
    });
  } catch {
    throw new AccountError("No connection. Your data is safe on this device; try again when you're online.", 0);
  }
  const json = (await res.json().catch(() => ({}))) as { error?: string };
  if (!res.ok) throw new AccountError(json.error ?? "Something went wrong. Try again.", res.status);
  return json as T;
}

/** Meta rows each device works out for itself (its reminder schedule): never synced. */
const DEVICE_ONLY = ["reminders", "reminderSync"];

async function hashTables(tables: unknown): Promise<string> {
  return hex(new Uint8Array(await crypto.subtle.digest("SHA-256", enc.encode(JSON.stringify(tables)))));
}

async function snapshot(): Promise<{ text: string; hash: string }> {
  const b = await exportAll();
  b.tables.meta = (b.tables.meta as { key: string }[]).filter((r) => !DEVICE_ONLY.includes(r.key));
  // The export time changes every call; leave it out of the change check.
  return { text: JSON.stringify(b), hash: await hashTables(b.tables) };
}

/** Creates the account and uploads this device's data. Returns the recovery code to show once. */
export async function createAccount(usernameRaw: string, password: string): Promise<string> {
  const username = normalizeUsername(usernameRaw);
  const recoveryCode = newRecoveryCode();
  const [pw, rc] = await Promise.all([deriveKeys(username, password, "password"), deriveKeys(username, normalizeRecoveryCode(recoveryCode), "recovery")]);
  const dataKey = newDataKey();
  const { token } = await call<{ token: string }>("register", {
    body: { username, auth: pw.auth, recoveryAuth: rc.auth, wrapped: await wrapKey(pw.kek, dataKey), wrappedRecovery: await wrapKey(rc.kek, dataKey) },
  });
  saveAccount({ username, token, key: toB64(dataKey), version: 0, hash: "", syncedAt: null });
  // The account exists now, so the code must reach the person even if this first backup fails;
  // the next sync (page load, leaving the app, Back up now) retries it.
  await sync().catch(() => undefined);
  return recoveryCode;
}

/** Signs in. If the account already has data, it replaces what's on this device. */
export async function signIn(usernameRaw: string, password: string): Promise<"restored" | "uploaded"> {
  const username = normalizeUsername(usernameRaw);
  const pw = await deriveKeys(username, password, "password");
  const { token, wrapped } = await call<{ token: string; wrapped: string }>("login", { body: { username, auth: pw.auth } });
  const dataKey = await unwrapKey(pw.kek, wrapped);
  return afterSignIn(username, token, dataKey);
}

/** Signs in with the recovery code and sets a new password. */
export async function recoverAccount(usernameRaw: string, code: string, newPassword: string): Promise<"restored" | "uploaded"> {
  const username = normalizeUsername(usernameRaw);
  const rc = await deriveKeys(username, normalizeRecoveryCode(code), "recovery");
  const { token, wrappedRecovery } = await call<{ token: string; wrappedRecovery: string }>("recover", { body: { username, recoveryAuth: rc.auth } });
  const dataKey = await unwrapKey(rc.kek, wrappedRecovery);
  const pw = await deriveKeys(username, newPassword, "password");
  await call("password", { token, body: { auth: pw.auth, wrapped: await wrapKey(pw.kek, dataKey) } });
  return afterSignIn(username, token, dataKey);
}

export async function changeAccountPassword(newPassword: string): Promise<void> {
  const a = getAccount();
  if (!a) throw new AccountError("Not signed in.", 401);
  const pw = await deriveKeys(a.username, newPassword, "password");
  await call("password", { token: a.token, body: { auth: pw.auth, wrapped: await wrapKey(pw.kek, fromB64(a.key)) } });
}

async function afterSignIn(username: string, token: string, dataKey: Uint8Array): Promise<"restored" | "uploaded"> {
  saveAccount({ username, token, key: toB64(dataKey), version: 0, hash: "", syncedAt: null });
  const { data } = await call<{ data: { blob: string; version: number } | null }>("data", { method: "GET", token });
  if (data) {
    await restore(data.blob, data.version);
    return "restored";
  }
  await sync();
  return "uploaded";
}

async function restore(blob: string, version: number) {
  const a = getAccount()!;
  const text = await decryptText(fromB64(a.key), blob);
  const b = parseBackup(text);
  if (typeof b === "string") throw new AccountError("The saved data couldn't be read.", 0);
  await importAll(b);
  const { hash } = await snapshot();
  saveAccount({ ...a, version, hash, syncedAt: new Date().toISOString(), conflict: false });
}

export type SyncResult = "none" | "uploaded" | "downloaded" | "conflict" | "signedOut" | "offline";

/**
 * Brings this device and the account level. Unchanged here and newer there: download.
 * Changed here: upload. Changed in both places: flag a conflict for the person to settle.
 */
let running: Promise<SyncResult> | null = null;
let queued: Promise<SyncResult> | null = null;

/**
 * One sync at a time: two at once would both upload on the same base version and one would fail.
 * A call made while one runs waits for it and then runs once more, so it sees the latest changes;
 * calls made meanwhile share that one follow-up run.
 */
export function sync(): Promise<SyncResult> {
  if (!running) {
    running = syncOnce().finally(() => (running = null));
    return running;
  }
  if (!queued) {
    queued = running
      .catch(() => undefined)
      .then(() => {
        queued = null;
        return sync();
      });
  }
  return queued;
}

async function syncOnce(): Promise<SyncResult> {
  const a = getAccount();
  if (!a) return "none";
  try {
    const { text, hash } = await snapshot();
    const { data } = await call<{ data: { blob: string; version: number } | null }>("data", { method: "GET", token: a.token });
    const remote = data?.version ?? 0;
    const changedHere = hash !== a.hash;
    if (remote > a.version) {
      if (changedHere && a.hash) {
        // Both moved, but maybe to the same place (each ran the same daily upkeep): no conflict then.
        const theirs = parseBackup(await decryptText(fromB64(a.key), data!.blob));
        if (typeof theirs !== "string" && (await hashTables(theirs.tables)) === hash) {
          saveAccount({ ...a, version: remote, hash, syncedAt: new Date().toISOString(), conflict: false });
          return "none";
        }
        saveAccount({ ...a, conflict: true });
        return "conflict";
      }
      await restore(data!.blob, remote);
      return "downloaded";
    }
    if (!changedHere) return "none";
    const blob = await encryptText(fromB64(a.key), text);
    const { version } = await call<{ version: number }>("data", { token: a.token, body: { blob, baseVersion: remote } });
    saveAccount({ ...a, version, hash, syncedAt: new Date().toISOString(), conflict: false });
    return "uploaded";
  } catch (e) {
    if (e instanceof AccountError && (e.status === 401 || e.status === 404)) {
      saveAccount(null);
      return "signedOut";
    }
    if (e instanceof AccountError && e.status === 0) return "offline";
    throw e;
  }
}

/** Settles a conflict: keep this device (overwrite the account) or take the account's copy. */
export async function resolveConflict(keep: "device" | "account"): Promise<void> {
  const a = getAccount();
  if (!a) return;
  const { data } = await call<{ data: { blob: string; version: number } | null }>("data", { method: "GET", token: a.token });
  if (keep === "account" && data) return restore(data.blob, data.version);
  const { text, hash } = await snapshot();
  const blob = await encryptText(fromB64(a.key), text);
  const { version } = await call<{ version: number }>("data", { token: a.token, body: { blob, force: true } });
  saveAccount({ ...a, version, hash, syncedAt: new Date().toISOString(), conflict: false });
}

export async function signOut(): Promise<void> {
  const a = getAccount();
  if (a) await call("logout", { token: a.token }).catch(() => {});
  saveAccount(null);
}

export async function deleteAccountEverywhere(): Promise<void> {
  const a = getAccount();
  if (!a) return;
  await call("delete", { token: a.token, body: {} });
  saveAccount(null);
}
