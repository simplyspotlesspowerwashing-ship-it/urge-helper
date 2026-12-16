import { isPushEndpoint, sendWake, vapidFromEnv } from "@/server/webpush";
import { partnerStoreFromEnv } from "@/server/partner";

/**
 * "Send a test": one empty wake push to the caller's own subscription, the same path a real
 * reminder takes (server → push service → service worker). At most 3 an hour per subscription.
 */
export async function POST(req: Request) {
  const text = await req.text();
  if (text.length > 4096) return Response.json({ error: "bad request" }, { status: 400 });
  let endpoint: unknown;
  try {
    endpoint = (JSON.parse(text) as { endpoint?: unknown }).endpoint;
  } catch {
    return Response.json({ error: "bad request" }, { status: 400 });
  }
  if (!isPushEndpoint(endpoint)) return Response.json({ error: "unsupported push service" }, { status: 400 });
  const cfg = vapidFromEnv();
  if (!cfg) return Response.json({ error: "Reminders aren't set up on this server yet." }, { status: 503 });
  // Reuses the partner store's counter for the rate limit.
  if ((await partnerStoreFromEnv().hit(`pushtest:${endpoint.slice(-48)}`, 3600)) > 3) return Response.json({ error: "Three tests an hour is the limit. Try again later." }, { status: 429 });
  const r = await sendWake(endpoint, cfg);
  return r === "ok" ? Response.json({ ok: true }) : Response.json({ error: r === "gone" ? "This device's subscription expired. Turn notifications off and on again." : "The push service didn't accept it. Try again." }, { status: 502 });
}
