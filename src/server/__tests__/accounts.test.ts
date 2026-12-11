import { generateKeyPairSync, sign } from "node:crypto";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { dataKey, deleteAccount, getData, googleSignIn, memoryKV, putData, seal, sessionUser, unseal, upstashKV, verifyGoogleToken, type KeySource } from "../accounts";

const CLIENT = "123-abc.apps.googleusercontent.com";
const { privateKey, publicKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
const other = generateKeyPairSync("rsa", { modulusLength: 2048 });
const keys: KeySource = async () => [{ ...publicKey.export({ format: "jwk" }), kid: "k1", alg: "RS256", use: "sig" }];

const b64 = (o: unknown) => Buffer.from(JSON.stringify(o)).toString("base64url");
function token(claims: Record<string, unknown> = {}, opts: { kid?: string; alg?: string; key?: typeof privateKey } = {}) {
  const now = Math.floor(Date.now() / 1000);
  const head = b64({ alg: opts.alg ?? "RS256", kid: opts.kid ?? "k1", typ: "JWT" });
  const body = b64({ iss: "https://accounts.google.com", aud: CLIENT, sub: "1100220033", email: "sam@example.com", iat: now, exp: now + 3600, ...claims });
  const sig = sign("RSA-SHA256", Buffer.from(`${head}.${body}`), opts.key ?? privateKey).toString("base64url");
  return `${head}.${body}.${sig}`;
}

let kv = memoryKV();
beforeEach(() => {
  process.env.GOOGLE_CLIENT_ID = CLIENT;
  (globalThis as unknown as { __uhKV?: unknown }).__uhKV = undefined;
  kv = memoryKV();
});
afterEach(() => {
  delete process.env.GOOGLE_CLIENT_ID;
  delete process.env.ACCOUNT_DATA_KEY;
  delete process.env.UPSTASH_REDIS_REST_URL;
});

describe("Google ID token check", () => {
  it("accepts a token Google signed for our client", async () => {
    const r = await verifyGoogleToken(token(), CLIENT, keys);
    expect(r).toEqual({ ok: true, value: { sub: "1100220033", email: "sam@example.com" } });
    // Both issuer spellings Google documents.
    expect((await verifyGoogleToken(token({ iss: "accounts.google.com" }), CLIENT, keys)).ok).toBe(true);
  });

  it.each([
    ["another app's audience", token({ aud: "someone-else.apps.googleusercontent.com" })],
    ["another issuer", token({ iss: "https://evil.example" })],
    ["an expired token", token({ exp: Math.floor(Date.now() / 1000) - 600 })],
    ["a token issued in the future", token({ iat: Math.floor(Date.now() / 1000) + 600 })],
    ["a signature from another key", token({}, { key: other.privateKey })],
    ["an unknown key id", token({}, { kid: "nope" })],
    ["alg none", token({}, { alg: "none" })],
    ["a bad subject", token({ sub: "../../x" })],
  ])("refuses %s", async (_label, t) => {
    const r = await verifyGoogleToken(t, CLIENT, keys);
    expect(r.ok).toBe(false);
  });

  it("refuses a tampered body", async () => {
    const [h, , s] = token().split(".");
    const forged = `${h}.${b64({ iss: "https://accounts.google.com", aud: CLIENT, sub: "999", exp: Math.floor(Date.now() / 1000) + 3600 })}.${s}`;
    expect((await verifyGoogleToken(forged, CLIENT, keys)).ok).toBe(false);
  });

  it("refuses garbage and says when sign-in isn't set up", async () => {
    expect((await verifyGoogleToken("a.b", CLIENT, keys)).ok).toBe(false);
    expect((await verifyGoogleToken("%%%.%%%.%%%", CLIENT, keys)).ok).toBe(false);
    const off = await verifyGoogleToken(token(), "", keys);
    expect(off).toMatchObject({ ok: false, status: 503 });
  });
});

describe("accounts", () => {
  async function signIn(claims: Record<string, unknown> = {}) {
    const r = await googleSignIn(kv, { credential: token(claims) }, keys);
    if (!r.ok) throw new Error(r.error);
    return r.value;
  }

  it("creates the account on first sign-in and finds it again after", async () => {
    const a = await signIn();
    expect(a.created).toBe(true);
    expect(a.email).toBe("sam@example.com");
    expect(await sessionUser(kv, `Bearer ${a.token}`)).toBe("1100220033");
    const b = await signIn({ email: "sam.new@example.com" });
    expect(b.created).toBe(false);
    expect(b.token).not.toBe(a.token);
    // Same Google account (sub), even if the email changed.
    expect(await sessionUser(kv, `Bearer ${b.token}`)).toBe("1100220033");
  });

  it("stores the backup encrypted and returns it intact", async () => {
    const { token: t } = await signIn();
    const sub = (await sessionUser(kv, `Bearer ${t}`))!;
    const text = JSON.stringify({ app: "urge-helper", note: "my reasons: sleep before midnight" });
    expect(await putData(kv, sub, { text, baseVersion: 0 })).toEqual({ ok: true, value: { version: 1 } });
    const raw = await kv.get(`uh:g:data:${sub}`);
    expect(raw).not.toContain("midnight");
    const got = await getData(kv, sub);
    expect(got.ok && got.value?.text).toBe(text);
  });

  it("won't let a stale device overwrite a newer backup unless forced", async () => {
    const { token: t } = await signIn();
    const sub = (await sessionUser(kv, `Bearer ${t}`))!;
    await putData(kv, sub, { text: "one", baseVersion: 0 });
    expect(await putData(kv, sub, { text: "two", baseVersion: 0 })).toMatchObject({ ok: false, status: 409 });
    expect(await putData(kv, sub, { text: "two", force: true })).toEqual({ ok: true, value: { version: 2 } });
  });

  it("rejects bad uploads", async () => {
    const { token: t } = await signIn();
    const sub = (await sessionUser(kv, `Bearer ${t}`))!;
    expect((await putData(kv, sub, { text: "", baseVersion: 0 })).ok).toBe(false);
    expect((await putData(kv, sub, { text: 5, baseVersion: 0 })).ok).toBe(false);
    expect((await putData(kv, "never-signed-in", { text: "x", baseVersion: 0 })).ok).toBe(false);
  });

  it("delete removes the account, the backup and the session", async () => {
    const { token: t } = await signIn();
    const sub = (await sessionUser(kv, `Bearer ${t}`))!;
    await putData(kv, sub, { text: "x", baseVersion: 0 });
    await deleteAccount(kv, sub, `Bearer ${t}`);
    expect(await sessionUser(kv, `Bearer ${t}`)).toBeNull();
    expect(await kv.get(`uh:g:data:${sub}`)).toBeNull();
    expect((await getData(kv, sub)).ok).toBe(false);
  });

  it("ignores malformed bearer headers", async () => {
    expect(await sessionUser(kv, null)).toBeNull();
    expect(await sessionUser(kv, "Bearer short")).toBeNull();
    expect(await sessionUser(kv, "Basic abcdefghijklmnopqrstuvwxyz")).toBeNull();
  });
});

describe("encryption at rest", () => {
  it("round-trips, and the wrong key or a changed byte fails", () => {
    const k = Buffer.alloc(32, 7);
    const s = seal(k, "hello");
    expect(unseal(k, s)).toBe("hello");
    expect(() => unseal(Buffer.alloc(32, 8), s)).toThrow();
    const b = Buffer.from(s, "base64url");
    b[14] ^= 1;
    expect(() => unseal(k, b.toString("base64url"))).toThrow();
  });

  it("uses ACCOUNT_DATA_KEY, and refuses real storage without a valid one", () => {
    process.env.ACCOUNT_DATA_KEY = Buffer.alloc(32, 1).toString("base64");
    expect(dataKey()).toEqual(Buffer.alloc(32, 1));
    process.env.ACCOUNT_DATA_KEY = Buffer.alloc(16, 1).toString("base64");
    expect(dataKey()).toBeNull();
    delete process.env.ACCOUNT_DATA_KEY;
    process.env.UPSTASH_REDIS_REST_URL = "https://example.upstash.io";
    expect(dataKey()).toBeNull();
  });
});

describe("Upstash store", () => {
  it("sends the right commands", async () => {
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
