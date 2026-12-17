/**
 * Beta feedback. The user writes a note and picks what kind it is; an email address is optional,
 * only if they want a reply. Nothing else from the device is attached: no progress, no journal,
 * no check-ins. The page they came from (a path like "/app/session") is kept so a bug can be found.
 *
 * Storage: Upstash Redis over REST when configured (a capped list), memory otherwise.
 * Email: when FEEDBACK_TO is set and Resend is configured, each note is also emailed there.
 * Reading: GET /api/feedback with Authorization: Bearer $CRON_SECRET returns the newest notes.
 */
import { randomBytes } from "node:crypto";
import type { Mailer } from "./partner";
import { KIND_LABEL, type FeedbackInput } from "@/lib/feedback-form";

export { KINDS, MAX_TEXT, parseFeedback, type FeedbackInput, type FeedbackKind } from "@/lib/feedback-form";

const KEEP = 2000;
const KEY = "uh:feedback";
/** Per address, per hour. */
export const RATE = 8;

export interface FeedbackRecord extends FeedbackInput {
  id: string;
  at: string;
}

export interface FeedbackStore {
  add(r: FeedbackRecord): Promise<void>;
  latest(n: number): Promise<FeedbackRecord[]>;
  hit(key: string, ttlSec: number): Promise<number>;
}

export function memoryFeedbackStore(): FeedbackStore {
  const g = globalThis as unknown as { __uhFeedback?: FeedbackRecord[]; __uhFeedbackHits?: Map<string, { n: number; exp: number }> };
  const list = (g.__uhFeedback ??= []);
  const hits = (g.__uhFeedbackHits ??= new Map());
  return {
    async add(r) {
      list.unshift(structuredClone(r));
      list.length = Math.min(list.length, KEEP);
    },
    async latest(n) {
      return list.slice(0, n).map((r) => structuredClone(r));
    },
    async hit(k, ttl) {
      const e = hits.get(k);
      const live = e && e.exp > Date.now() ? e : { n: 0, exp: Date.now() + ttl * 1000 };
      live.n++;
      hits.set(k, live);
      return live.n;
    },
  };
}

export function upstashFeedbackStore(url: string, token: string, fetchImpl: typeof fetch = fetch): FeedbackStore {
  const call = async (cmd: (string | number)[]) => {
    const res = await fetchImpl(url, { method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" }, body: JSON.stringify(cmd) });
    if (!res.ok) throw new Error(`Store error ${res.status}`);
    return ((await res.json()) as { result: unknown }).result;
  };
  return {
    async add(r) {
      await call(["LPUSH", KEY, JSON.stringify(r)]);
      await call(["LTRIM", KEY, 0, KEEP - 1]);
    },
    async latest(n) {
      const raw = ((await call(["LRANGE", KEY, 0, n - 1])) as string[] | null) ?? [];
      const out: FeedbackRecord[] = [];
      for (const s of raw) {
        try {
          out.push(JSON.parse(s) as FeedbackRecord);
        } catch {
          /* skip a damaged entry */
        }
      }
      return out;
    },
    async hit(k, ttl) {
      const n = Number(await call(["INCR", `uh:rl:fb:${k}`]));
      if (n === 1) await call(["EXPIRE", `uh:rl:fb:${k}`, ttl]);
      return n;
    },
  };
}

export function feedbackStoreFromEnv(): FeedbackStore {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  return url && token ? upstashFeedbackStore(url, token) : memoryFeedbackStore();
}


export async function submitFeedback(
  deps: { store: FeedbackStore; mailer?: Mailer; to?: string },
  input: FeedbackInput,
  ip: string,
): Promise<{ ok: true; id: string } | { error: string; status: number }> {
  if ((await deps.store.hit(ip, 3600)) > RATE) return { error: "That's a lot of notes in an hour. Try again later.", status: 429 };
  const rec: FeedbackRecord = { id: randomBytes(6).toString("hex"), at: new Date().toISOString(), ...input };
  await deps.store.add(rec);
  if (deps.mailer && deps.to) {
    const lines = [`${KIND_LABEL[rec.kind]}${rec.from ? ` · from ${rec.from}` : ""}`, "", rec.text, "", rec.email ? `Reply to: ${rec.email}` : "No reply address given."];
    const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    // A failed email doesn't lose the note: it's already stored.
    await deps.mailer
      .send({ to: deps.to, subject: `Beta feedback: ${KIND_LABEL[rec.kind]}`, text: lines.join("\n"), html: `<pre style="font:15px/1.5 system-ui,sans-serif;white-space:pre-wrap">${esc(lines.join("\n"))}</pre>` })
      .catch(() => false);
  }
  return { ok: true, id: rec.id };
}
