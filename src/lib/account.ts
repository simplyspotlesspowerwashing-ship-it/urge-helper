/**
 * Accounts, client side: sign in with Google, then keep this device and the account's backup level.
 *
 * Google's button hands us an ID token; the server checks it and returns a session token. Backups
 * are the device's data as JSON, sent over HTTPS and stored encrypted with a server key (see
 * src/server/accounts.ts). The server can read them, and the privacy copy says so.
 */
import { exportAll, importAll, parseBackup } from "./backup";
import { withBase } from "./base";

const enc = new TextEncoder();
const hex = (b: Uint8Array) => [...b].map((x) => x.toString(16).padStart(2, "0")).join("");

/* ---------------- Local session ---------------- */

const LS = "uh-account";

export interface LocalAccount {
  /** The Google account's email, to show which account is signed in. */
  email: string;
  token: string;
  /** Server version this device last matched. */
  version: number;
  /** Hash of the data last uploaded or downloaded, to tell whether anything changed since. */
  hash: string;
  syncedAt: string | null;
  /** Set when the account and this device both changed since they last matched. */
  conflict?: boolean;
  /** When sign-in started, while it is still deciding which copy wins; background sync waits for it. */
  pending?: number;
}

export function getAccount(): LocalAccount | null {
  if (typeof window === "undefined") return null;
  try {
    const a = JSON.parse(localStorage.getItem(LS) ?? "null") as Partial<LocalAccount> | null;
    // Sessions from the earlier username accounts have no email: treat them as signed out.
    return a && typeof a.email === "string" && typeof a.token === "string" ? (a as LocalAccount) : null;
  } catch {
    return null;
  }
}

export function saveAccount(a: LocalAccount | null) {
  if (a) localStorage.setItem(LS, JSON.stringify(a));
  else localStorage.removeItem(LS);
  window.dispatchEvent(new Event("uh-account"));
}

/**
 * Sign-in is switched off: progress lives on the device (it survives closing the tab and
 * restarting the phone), and the backup file in Settings covers moving phones. The account code
 * stays for later; turn it on with NEXT_PUBLIC_SIGNIN=1 at build time, on a host with the server.
 */
export const accountsAvailable = () => process.env.NEXT_PUBLIC_SIGNIN === "1" && process.env.NEXT_PUBLIC_ACCOUNTS !== "0";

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

/** The Google client ID the server is set up with, or null when sign-in isn't switched on. */
export async function googleClientId(): Promise<string | null> {
  const { googleClientId: id } = await call<{ googleClientId: string | null }>("config", { method: "GET" });
  return id;
}

/** Meta rows each device works out for itself (its reminder schedule): never synced. */
const DEVICE_ONLY = ["reminders", "reminderSync"];

async function hashTables(tables: unknown): Promise<string> {
  return hex(new Uint8Array(await crypto.subtle.digest("SHA-256", enc.encode(JSON.stringify(tables)))));
}

async function snapshot(): Promise<{ text: string; hash: string; onboarded: boolean }> {
  const b = await exportAll();
  b.tables.meta = (b.tables.meta as { key: string }[]).filter((r) => !DEVICE_ONLY.includes(r.key));
  const onboarded = (b.tables.meta as { key: string }[]).some((r) => r.key === "intake");
  // The export time changes every call; leave it out of the change check.
  return { text: JSON.stringify(b), hash: await hashTables(b.tables), onboarded };
}

type Remote = { text: string; version: number } | null;

/**
 * Signs in with the ID token from Google's button.
 * - The account has no backup yet: this device's progress is saved to it.
 * - This device has no plan yet: the account's backup comes onto it.
 * - Both have progress and they differ: nothing is overwritten; the Account page asks which to keep.
 */
export async function signInWithGoogle(credential: string): Promise<"uploaded" | "restored" | "conflict"> {
  const { token, email } = await call<{ token: string; email: string }>("google", { body: { credential } });
  saveAccount({ email, token, version: 0, hash: "", syncedAt: null, pending: Date.now() });
  try {
    const r = await settleAfterSignIn(token);
    const a = getAccount();
    if (a) saveAccount({ ...a, pending: undefined });
    return r;
  } catch (e) {
    // Half signed in helps no one: sign out so the next try starts clean. Nothing on the device changed.
    saveAccount(null);
    throw e;
  }
}

async function settleAfterSignIn(token: string): Promise<"uploaded" | "restored" | "conflict"> {
  const { data } = await call<{ data: Remote }>("data", { method: "GET", token });
  const theirs = data ? parseBackup(data.text) : null;
  const theyHavePlan = !!theirs && typeof theirs !== "string" && (theirs.tables.meta as { key: string }[]).some((r) => r.key === "intake");
  const here = await snapshot();
  if (!theyHavePlan) {
    // Nothing worth keeping there: save this device's progress over it (if it has any yet).
    if (here.onboarded) await resolveConflict("device");
    return "uploaded";
  }
  if (!here.onboarded) {
    await restore(data!.text, data!.version);
    return "restored";
  }
  if (typeof theirs !== "string" && (await hashTables(theirs!.tables)) === here.hash) {
    saveAccount({ ...getAccount()!, version: data!.version, hash: here.hash, syncedAt: new Date().toISOString(), conflict: false });
    return "restored";
  }
  saveAccount({ ...getAccount()!, version: 0, hash: "", conflict: true });
  return "conflict";
}

async function restore(text: string, version: number) {
  const a = getAccount()!;
  const b = parseBackup(text);
  if (typeof b === "string") throw new AccountError("The saved data couldn't be read.", 0);
  await importAll(b);
  const { hash } = await snapshot();
  saveAccount({ ...a, version, hash, syncedAt: new Date().toISOString(), conflict: false });
}

export type SyncResult = "none" | "uploaded" | "downloaded" | "conflict" | "signedOut" | "offline";

let running: Promise<SyncResult> | null = null;
let queued: Promise<SyncResult> | null = null;

/**
 * Brings this device and the account level. Unchanged here and newer there: download.
 * Changed here: upload. Changed in both places: flag a conflict for the person to settle.
 *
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
  if (a.pending) {
    if (Date.now() - a.pending < 120_000) return "none";
    // A sign-in that never finished (the page closed mid-way): start over signed out.
    saveAccount(null);
    return "signedOut";
  }
  if (a.conflict) return "conflict";
  try {
    const { text, hash, onboarded } = await snapshot();
    const { data } = await call<{ data: Remote }>("data", { method: "GET", token: a.token });
    const remote = data?.version ?? 0;
    const changedHere = hash !== a.hash;
    if (remote > a.version) {
      if (changedHere && a.hash) {
        // Both moved, but maybe to the same place (each ran the same daily upkeep): no conflict then.
        const theirs = parseBackup(data!.text);
        if (typeof theirs !== "string" && (await hashTables(theirs.tables)) === hash) {
          saveAccount({ ...a, version: remote, hash, syncedAt: new Date().toISOString(), conflict: false });
          return "none";
        }
        saveAccount({ ...a, conflict: true });
        return "conflict";
      }
      await restore(data!.text, remote);
      return "downloaded";
    }
    // No plan on this device yet: nothing to back up.
    if (!changedHere || !onboarded) return "none";
    const { version } = await call<{ version: number }>("data", { token: a.token, body: { text, baseVersion: remote } });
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
  const { data } = await call<{ data: Remote }>("data", { method: "GET", token: a.token });
  if (keep === "account" && data) return restore(data.text, data.version);
  const { text, hash } = await snapshot();
  const { version } = await call<{ version: number }>("data", { token: a.token, body: { text, force: true } });
  saveAccount({ ...a, version, hash, syncedAt: new Date().toISOString(), conflict: false });
}

export async function signOut(): Promise<void> {
  const a = getAccount();
  if (a) await call("logout", { token: a.token }).catch(() => {});
  saveAccount(null);
  // Also forget the Google auto-select so the next person on a shared device must pick an account.
  (window as unknown as { google?: { accounts?: { id?: { disableAutoSelect?: () => void } } } }).google?.accounts?.id?.disableAutoSelect?.();
}

export async function deleteAccountEverywhere(): Promise<void> {
  const a = getAccount();
  if (!a) return;
  await call("delete", { token: a.token, body: {} });
  saveAccount(null);
}
