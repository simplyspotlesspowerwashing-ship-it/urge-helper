import { describe, expect, it } from "vitest";
import { changePassword, deleteAccount, getData, login, memoryKV, putData, recover, register, sessionUser, upstashKV } from "../accounts";
import { decryptText, deriveKeys, encryptText, fromB64, newDataKey, newRecoveryCode, normalizeRecoveryCode, toB64, unwrapKey, wrapKey } from "@/lib/account";

const kv = memoryKV();
let n = 0;
const uname = () => `user${Date.now() % 100000}${n++}`;
const H = (c: string) => c.repeat(64);

async function account(username = uname()) {
  const pw = await deriveKeys(username, "correct horse battery", "password");
  const rc = await deriveKeys(username, "RECOVERYCODE", "recovery");
  const dataKey = newDataKey();
  const body = { username, auth: pw.auth, recoveryAuth: rc.auth, wrapped: await wrapKey(pw.kek, dataKey), wrappedRecovery: await wrapKey(rc.kek, dataKey) };
  const r = await register(kv, body);
  if (!r.ok) throw new Error(r.error);
  return { username, pw, rc, dataKey, token: r.value.token, body };
}

describe("client crypto", () => {
  it("round-trips text, and the wrong key can't read it", async () => {
    const k = newDataKey();
    const blob = await encryptText(k, "my reasons: sleep before midnight");
    expect(blob).not.toContain("midnight");
    expect(await decryptText(k, blob)).toBe("my reasons: sleep before midnight");
    await expect(decryptText(newDataKey(), blob)).rejects.toThrow();
  });

  it("the same password gives the same keys; another password or user doesn't", async () => {
    const a = await deriveKeys("sam", "pass word 1", "password");
    const b = await deriveKeys("sam", "pass word 1", "password");
    const c = await deriveKeys("sam", "pass word 2", "password");
    const d = await deriveKeys("alex", "pass word 1", "password");
    const e = await deriveKeys("sam", "pass word 1", "recovery");
    expect(a.auth).toBe(b.auth);
    expect(new Set([a.auth, c.auth, d.auth, e.auth]).size).toBe(4);
    const k = newDataKey();
    expect(await unwrapKey(b.kek, await wrapKey(a.kek, k))).toEqual(k);
    await expect(unwrapKey(c.kek, await wrapKey(a.kek, k))).rejects.toThrow();
  });

  it("base64 survives every byte value", () => {
    const b = new Uint8Array(256).map((_, i) => i);
    expect(fromB64(toB64(b))).toEqual(b);
  });

  it("recovery codes are 20 characters, grouped, and forgiving to type", () => {
    const c = newRecoveryCode();
    expect(c).toMatch(/^[A-Z2-9]{4}(-[A-Z2-9]{4}){4}$/);
    expect(normalizeRecoveryCode(` ${c.toLowerCase().replaceAll("-", " ")} `)).toBe(c.replaceAll("-", ""));
    expect(c).not.toMatch(/[01IOLU]/);
  });
});

describe("accounts server", () => {
  it("registers once per username and validates input", async () => {
    const a = await account();
    expect(await sessionUser(kv, `Bearer ${a.token}`)).toBe(a.username);
    const again = await register(kv, a.body);
    expect(again.ok || again.status).toBe(409);
    for (const bad of [{ ...a.body, username: "ab" }, { ...a.body, username: "Has Space" }, { ...a.body, auth: "xyz" }, { ...a.body, wrapped: "<script>" }, {}])
      expect((await register(kv, bad as Record<string, unknown>)).ok).toBe(false);
  });

  it("stores no password, no recovery code and no data key in readable form", async () => {
    const a = await account();
    const raw = (await kv.get(`uh:acct:${a.username}`))!;
    expect(raw).not.toContain(a.pw.auth);
    expect(raw).not.toContain(a.rc.auth);
    expect(raw).not.toContain(toB64(a.dataKey));
  });

  it("logs in with the right password only, the same error for unknown users, and throttles", async () => {
    const a = await account();
    const good = await login(kv, { username: a.username, auth: a.pw.auth });
    expect(good.ok).toBe(true);
    const wrong = await login(kv, { username: a.username, auth: H("a") });
    const unknown = await login(kv, { username: uname(), auth: H("a") });
    expect(!wrong.ok && !unknown.ok && wrong.error === unknown.error && wrong.status === 401).toBe(true);
    for (let i = 0; i < 10; i++) await login(kv, { username: a.username, auth: H("b") });
    const locked = await login(kv, { username: a.username, auth: a.pw.auth });
    expect(locked.ok || locked.status).toBe(429);
  });

  it("data saves with versions and refuses a stale write", async () => {
    const a = await account();
    expect(await getData(kv, a.username)).toEqual({ ok: true, value: null });
    const v1 = await putData(kv, a.username, { blob: "QUJD", baseVersion: 0 });
    expect(v1).toEqual({ ok: true, value: { version: 1 } });
    const stale = await putData(kv, a.username, { blob: "REVG", baseVersion: 0 });
    expect(stale.ok || stale.status).toBe(409);
    expect((await putData(kv, a.username, { blob: "REVG", force: true })).ok).toBe(true);
    const got = await getData(kv, a.username);
    expect(got.ok && got.value?.blob).toBe("REVG");
    expect((await putData(kv, a.username, { blob: "not base64!", baseVersion: 2 })).ok).toBe(false);
  });

  it("recovery code signs in, returns the recovery copy of the key, and allows a new password", async () => {
    const a = await account();
    const r = await recover(kv, { username: a.username, recoveryAuth: a.rc.auth });
    if (!r.ok) throw new Error(r.error);
    expect(await unwrapKey(a.rc.kek, r.value.wrappedRecovery)).toEqual(a.dataKey);
    const pw2 = await deriveKeys(a.username, "a brand new password", "password");
    expect((await changePassword(kv, a.username, { auth: pw2.auth, wrapped: await wrapKey(pw2.kek, a.dataKey) })).ok).toBe(true);
    expect((await login(kv, { username: a.username, auth: a.pw.auth })).ok).toBe(false);
    const l2 = await login(kv, { username: a.username, auth: pw2.auth });
    if (!l2.ok) throw new Error(l2.error);
    expect(await unwrapKey(pw2.kek, l2.value.wrapped)).toEqual(a.dataKey);
  });

  it("deleting removes the account and data, and old sessions can't recreate it", async () => {
    const a = await account();
    const other = await login(kv, { username: a.username, auth: a.pw.auth });
    await putData(kv, a.username, { blob: "QUJD", baseVersion: 0 });
    await deleteAccount(kv, a.username, `Bearer ${a.token}`);
    expect(await sessionUser(kv, `Bearer ${a.token}`)).toBeNull();
    expect((await login(kv, { username: a.username, auth: a.pw.auth })).ok).toBe(false);
    expect(other.ok && (await sessionUser(kv, `Bearer ${other.value.token}`))).toBe(a.username);
    expect((await putData(kv, a.username, { blob: "QUJD", force: true })).ok).toBe(false);
    expect(await kv.get(`uh:data:${a.username}`)).toBeNull();
  });

  it("rejects malformed bearer tokens", async () => {
    expect(await sessionUser(kv, null)).toBeNull();
    expect(await sessionUser(kv, "Bearer short")).toBeNull();
    expect(await sessionUser(kv, "Basic abcdefghijklmnopqrstuvwxyz")).toBeNull();
  });

  it("speaks Redis commands to Upstash", async () => {
    const sent: unknown[] = [];
    const store = upstashKV("https://example.upstash.io", "t", (async (_u: string, init: RequestInit) => {
      const cmd = JSON.parse(String(init.body));
      sent.push(cmd);
      const result = cmd[0] === "SET" && cmd.includes("NX") ? "OK" : cmd[0] === "INCR" ? 1 : null;
      return new Response(JSON.stringify({ result }));
    }) as typeof fetch);
    expect(await store.setNew("k", "v")).toBe(true);
    await store.set("s", "u", 60);
    expect(await store.incr("f", 900)).toBe(1);
    expect(sent).toEqual([["SET", "k", "v", "NX"], ["SET", "s", "u", "EX", 60], ["INCR", "f"], ["EXPIRE", "f", 900]]);
  });
});
