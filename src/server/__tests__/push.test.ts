import { generateKeyPairSync, createPublicKey, verify } from "node:crypto";
import { describe, expect, it } from "vitest";
import { fromB64url, isPushEndpoint, sendWake, vapidJwt, vapidKey } from "../webpush";
import { dueRecords, memoryStore, parseSubscribe, upstashStore, type PushRecord } from "../push-store";

function keys() {
  const { publicKey, privateKey } = generateKeyPairSync("ec", { namedCurve: "P-256" });
  const pub = publicKey.export({ format: "jwk" });
  const d = privateKey.export({ format: "jwk" }).d!;
  const point = Buffer.concat([Buffer.from([4]), Buffer.from(pub.x!, "base64url"), Buffer.from(pub.y!, "base64url")]).toString("base64url");
  return { point, d, publicKey };
}

describe("VAPID", () => {
  it("signs a JWT the public key verifies", () => {
    const k = keys();
    const jwt = vapidJwt("https://fcm.googleapis.com", "mailto:a@example.com", vapidKey(k.point, k.d), 1000);
    const [h, b, s] = jwt.split(".");
    expect(JSON.parse(fromB64url(b).toString())).toEqual({ aud: "https://fcm.googleapis.com", exp: 1000 + 43200, sub: "mailto:a@example.com" });
    expect(verify("sha256", Buffer.from(`${h}.${b}`), { key: createPublicKey(k.publicKey.export({ format: "pem", type: "spki" })), dsaEncoding: "ieee-p1363" }, fromB64url(s))).toBe(true);
  });
  it("rejects a malformed public key", () => {
    expect(() => vapidKey("AAAA", "BBBB")).toThrow();
  });
  it("sends an empty push and reports gone subscriptions", async () => {
    const k = keys();
    const calls: RequestInit[] = [];
    const ok = await sendWake("https://fcm.googleapis.com/fcm/send/abc", { publicKey: k.point, privateKey: k.d, subject: "mailto:a@example.com" }, (async (_u: string, init: RequestInit) => {
      calls.push(init);
      return new Response(null, { status: 201 });
    }) as never);
    expect(ok).toBe("ok");
    expect((calls[0].headers as Record<string, string>).Authorization).toMatch(/^vapid t=.+\..+\..+, k=/);
    expect(calls[0].body).toBeUndefined();
    const gone = await sendWake("https://fcm.googleapis.com/x", { publicKey: k.point, privateKey: k.d, subject: "mailto:a" }, (async () => new Response(null, { status: 410 })) as never);
    expect(gone).toBe("gone");
  });
});

describe("push endpoints", () => {
  it("allows only real push services over https", () => {
    expect(isPushEndpoint("https://fcm.googleapis.com/fcm/send/x")).toBe(true);
    expect(isPushEndpoint("https://web.push.apple.com/abc")).toBe(true);
    expect(isPushEndpoint("https://updates.push.services.mozilla.com/wpush/v2/x")).toBe(true);
    expect(isPushEndpoint("http://fcm.googleapis.com/x")).toBe(false);
    expect(isPushEndpoint("https://evil.example.com/push.apple.com")).toBe(false);
    expect(isPushEndpoint("https://push.apple.com.evil.com/")).toBe(false);
    expect(isPushEndpoint("https://fcm.googleapis.com:8443/x")).toBe(false);
    expect(isPushEndpoint("https://169.254.169.254/")).toBe(false);
    expect(isPushEndpoint(42)).toBe(false);
  });
});

describe("parseSubscribe", () => {
  const now = 1_800_000_000_000;
  it("keeps only near-future numeric times and a sane time zone", () => {
    const r = parseSubscribe({ subscription: { endpoint: "https://fcm.googleapis.com/x", keys: { p256dh: "a", auth: "b" } }, times: [now + 1000, "x", now - 3_600_000, now + 30 * 86400000, now + 500], tz: "Europe/Berlin" }, now) as PushRecord;
    expect(r.times).toEqual([now + 500, now + 1000]);
    expect(r.tz).toBe("Europe/Berlin");
    expect(parseSubscribe({ subscription: { endpoint: "https://fcm.googleapis.com/x" }, times: [], tz: "<script>" }, now)).toMatchObject({ tz: "UTC" });
  });
  it("rejects bad bodies", () => {
    expect(parseSubscribe(null)).toBe("missing subscription");
    expect(parseSubscribe({ subscription: { endpoint: "x" }, times: "1" })).toBe("bad times");
    expect(parseSubscribe({ subscription: { endpoint: "x" }, times: Array(21).fill(1) })).toBe("bad times");
  });
});

describe("dueRecords", () => {
  const rec = (times: number[], updatedAt = 0): PushRecord => ({ endpoint: `e${times.join()}`, subscription: { endpoint: "e" }, times, tz: "UTC", updatedAt });
  it("finds reminders in the window and trims sent times", () => {
    const { due, next, stale } = dueRecords([rec([100, 400]), rec([600], 500), rec([50], 500)], 90, 300);
    expect(due.map((r) => r.times)).toEqual([[100, 400]]);
    expect(next.map((r) => r.times)).toEqual([[400], []]);
    expect(stale).toEqual([]);
  });
  it("marks records with nothing upcoming and no update in 10 days as stale", () => {
    const now = 20 * 86400000;
    expect(dueRecords([rec([1], 0)], now - 1000, now).stale).toHaveLength(1);
  });
});

describe("stores", () => {
  it("memory store puts, lists, removes", async () => {
    const s = memoryStore();
    await s.put({ endpoint: "m1", subscription: { endpoint: "m1" }, times: [1], tz: "UTC", updatedAt: 0 });
    expect((await s.all()).some((r) => r.endpoint === "m1")).toBe(true);
    await s.remove("m1");
    expect((await s.all()).some((r) => r.endpoint === "m1")).toBe(false);
  });
  it("upstash store speaks the REST command format", async () => {
    const sent: unknown[] = [];
    const data = new Map<string, string>();
    const f = (async (_u: string, init: RequestInit) => {
      const cmd = JSON.parse(String(init.body)) as string[];
      sent.push(cmd[0]);
      if (cmd[0] === "HSET") data.set(cmd[2], cmd[3]);
      if (cmd[0] === "HDEL") data.delete(cmd[2]);
      const result = cmd[0] === "HGETALL" ? [...data.entries()].flat().concat(["bad", "{"]) : 1;
      return Response.json({ result });
    }) as never;
    const s = upstashStore("https://x.upstash.io", "t", f);
    await s.put({ endpoint: "u1", subscription: { endpoint: "u1" }, times: [], tz: "UTC", updatedAt: 0 });
    expect((await s.all()).map((r) => r.endpoint)).toEqual(["u1"]);
    await s.remove("u1");
    expect(sent).toEqual(["HSET", "HGETALL", "HDEL"]);
  });
});
