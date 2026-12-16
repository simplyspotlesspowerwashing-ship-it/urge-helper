import { timingSafeEqual } from "node:crypto";
import { dueRecords, storeFromEnv } from "@/server/push-store";
import { sendWake, vapidFromEnv } from "@/server/webpush";
import { mailerFromEnv, partnerStoreFromEnv, tick as partnerTick } from "@/server/partner";

/** Window each tick covers. Run the cron at least this often (every 5 minutes by default). */
const WINDOW_MS = Number(process.env.PUSH_TICK_WINDOW_MS ?? 5 * 60_000);

function authorized(req: Request): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const got = req.headers.get("authorization") ?? "";
  const want = `Bearer ${secret}`;
  const a = Buffer.from(got);
  const b = Buffer.from(want);
  return a.length === b.length && timingSafeEqual(a, b);
}

/** Called by a scheduler: sends an empty wake push to every device with a reminder due. */
export async function GET(req: Request) {
  if (!authorized(req)) return Response.json({ error: "unauthorized" }, { status: 401 });
  // Partner notes ride on the same scheduler (idempotent: each note is sent once).
  const partners = await partnerTick({ store: partnerStoreFromEnv(), mailer: mailerFromEnv() }).catch(() => ({ records: 0, sent: 0, error: true }));
  const cfg = vapidFromEnv();
  if (!cfg) return Response.json({ error: "VAPID keys not configured", partners }, { status: 503 });
  const store = storeFromEnv();
  const now = Date.now();
  const { due, next, stale } = dueRecords(await store.all(), now - WINDOW_MS, now);
  let sent = 0;
  let gone = 0;
  const goneSet = new Set<string>();
  await Promise.all(
    due.map(async (r) => {
      const res = await sendWake(r.endpoint, cfg);
      if (res === "ok") sent++;
      if (res === "gone") {
        gone++;
        goneSet.add(r.endpoint);
      }
    }),
  );
  for (const r of next) if (!goneSet.has(r.endpoint)) await store.put(r);
  for (const e of goneSet) await store.remove(e);
  for (const r of stale) await store.remove(r.endpoint);
  return Response.json({ due: due.length, sent, gone, stale: stale.length, partners });
}
