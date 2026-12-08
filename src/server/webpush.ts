/**
 * Minimal Web Push sender for empty "wake" pushes (RFC 8030 + VAPID, RFC 8292).
 * No payload means no message encryption is needed: the service worker writes the text
 * from the device's own data. Signing uses Node's crypto (ES256).
 */
import { createPrivateKey, sign, type KeyObject } from "node:crypto";

export const PUSH_HOSTS = [/^fcm\.googleapis\.com$/, /^updates\.push\.services\.mozilla\.com$/, /^push\.services\.mozilla\.com$/, /(^|\.)push\.apple\.com$/, /(^|\.)notify\.windows\.com$/];

export function b64url(buf: Buffer | Uint8Array): string {
  return Buffer.from(buf).toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
export function fromB64url(s: string): Buffer {
  return Buffer.from(s.replace(/-/g, "+").replace(/_/g, "/"), "base64");
}

/** Only real browser push services: the server never calls an address a client made up. */
export function isPushEndpoint(endpoint: unknown): endpoint is string {
  if (typeof endpoint !== "string" || endpoint.length > 1000) return false;
  try {
    const u = new URL(endpoint);
    return u.protocol === "https:" && !u.port && PUSH_HOSTS.some((re) => re.test(u.hostname));
  } catch {
    return false;
  }
}

export function vapidKey(publicKey: string, privateKey: string): KeyObject {
  const pub = fromB64url(publicKey);
  if (pub.length !== 65 || pub[0] !== 4) throw new Error("VAPID public key must be an uncompressed P-256 point");
  return createPrivateKey({
    key: { kty: "EC", crv: "P-256", d: privateKey, x: b64url(pub.subarray(1, 33)), y: b64url(pub.subarray(33, 65)) },
    format: "jwk",
  });
}

export function vapidJwt(audience: string, subject: string, key: KeyObject, nowSec = Math.floor(Date.now() / 1000)): string {
  const header = b64url(Buffer.from(JSON.stringify({ typ: "JWT", alg: "ES256" })));
  const body = b64url(Buffer.from(JSON.stringify({ aud: audience, exp: nowSec + 12 * 3600, sub: subject })));
  const sig = sign("sha256", Buffer.from(`${header}.${body}`), { key, dsaEncoding: "ieee-p1363" });
  return `${header}.${body}.${b64url(sig)}`;
}

export interface VapidConfig {
  publicKey: string;
  privateKey: string;
  subject: string;
}

export function vapidFromEnv(): VapidConfig | null {
  const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const privateKey = process.env.VAPID_PRIVATE_KEY;
  const subject = process.env.VAPID_SUBJECT;
  if (!publicKey || !privateKey || !subject) return null;
  return { publicKey, privateKey, subject };
}

/** Sends an empty push. Returns "gone" when the subscription no longer exists. */
export async function sendWake(endpoint: string, cfg: VapidConfig, fetchImpl: typeof fetch = fetch): Promise<"ok" | "gone" | "error"> {
  if (!isPushEndpoint(endpoint)) return "gone";
  const key = vapidKey(cfg.publicKey, cfg.privateKey);
  const jwt = vapidJwt(new URL(endpoint).origin, cfg.subject, key);
  try {
    const res = await fetchImpl(endpoint, {
      method: "POST",
      headers: { TTL: "3600", Urgency: "normal", "Content-Length": "0", Authorization: `vapid t=${jwt}, k=${cfg.publicKey}` },
    });
    if (res.status === 404 || res.status === 410) return "gone";
    return res.ok ? "ok" : "error";
  } catch {
    return "error";
  }
}
