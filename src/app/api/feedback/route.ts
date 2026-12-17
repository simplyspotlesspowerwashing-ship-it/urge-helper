import { timingSafeEqual } from "node:crypto";
import { feedbackStoreFromEnv, parseFeedback, submitFeedback } from "@/server/feedback";
import { mailerFromEnv } from "@/server/partner";

const MAX_BODY = 8 * 1024;
const noStore = { "Cache-Control": "no-store" };
const json = (v: unknown, status = 200) => Response.json(v, { status, headers: noStore });

/** A beta user's note. */
export async function POST(req: Request) {
  const text = await req.text();
  if (text.length > MAX_BODY) return json({ error: "Too long." }, 413);
  let b: unknown;
  try {
    b = JSON.parse(text);
  } catch {
    return json({ error: "bad request" }, 400);
  }
  if (!b || typeof b !== "object" || Array.isArray(b)) return json({ error: "bad request" }, 400);
  const input = parseFeedback(b as Record<string, unknown>);
  // Bots get a quiet yes, so they don't learn to fill the form differently.
  if (input === "spam") return json({ ok: true });
  if (typeof input === "string") return json({ error: input }, 400);
  const ip = (req.headers.get("x-forwarded-for") ?? "local").split(",")[0].trim();
  const r = await submitFeedback({ store: feedbackStoreFromEnv(), mailer: mailerFromEnv(), to: process.env.FEEDBACK_TO }, input, ip);
  return "error" in r ? json({ error: r.error }, r.status) : json(r);
}

/** The newest notes, for the owner: Authorization: Bearer $CRON_SECRET. ?n= up to 500. */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  const a = Buffer.from(req.headers.get("authorization") ?? "");
  const want = Buffer.from(`Bearer ${secret ?? ""}`);
  if (!secret || a.length !== want.length || !timingSafeEqual(a, want)) return json({ error: "not found" }, 404);
  const n = Math.min(500, Math.max(1, Number(new URL(req.url).searchParams.get("n")) || 100));
  return json({ feedback: await feedbackStoreFromEnv().latest(n) });
}
