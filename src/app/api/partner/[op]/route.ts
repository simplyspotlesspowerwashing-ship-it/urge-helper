import { timingSafeEqual } from "node:crypto";
import { RESPOND_PAGES } from "@content/partner";
import { cancelPending, change, memoryMailer, checkKey, checkToken, end, mailerFromEnv, parseFacts, parseSetup, partnerStoreFromEnv, ping, publicView, resend, respond, setup, tick, type Share } from "@/server/partner";

const MAX_BODY = 16 * 1024;
const noStore = { "Cache-Control": "no-store" };
const json = (v: unknown, status = 200) => Response.json(v, { status, headers: noStore });

async function body(req: Request): Promise<Record<string, unknown> | null> {
  const text = await req.text();
  if (text.length > MAX_BODY) return null;
  try {
    const v = JSON.parse(text) as unknown;
    return v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

type Ctx = { params: Promise<{ op: string }> };

/** Device operations. Everything except setup needs the record's id and token. */
export async function POST(req: Request, { params }: Ctx) {
  const { op } = await params;
  if (op === "respond") return answer(req);
  const b = await body(req);
  if (!b) return json({ error: "bad request" }, 400);
  const deps = { store: partnerStoreFromEnv(), mailer: mailerFromEnv() };
  if (op === "setup") {
    const input = parseSetup(b);
    if (typeof input === "string") return json({ error: input }, 400);
    const ip = (req.headers.get("x-forwarded-for") ?? "local").split(",")[0].trim();
    const r = await setup(deps, input, ip);
    return "error" in r ? json({ error: r.error }, r.status) : json(r);
  }
  const r = typeof b.id === "string" && b.id.length < 40 ? await deps.store.get(b.id) : null;
  if (!r || !checkToken(r, b.token)) return json({ error: "not found" }, 404);
  switch (op) {
    case "status":
      return json(publicView(r));
    case "ping": {
      const kind = b.kind === "slip" || b.kind === "reward" ? b.kind : undefined;
      return json(publicView(await ping(deps, r, parseFacts(b), { kind, what: typeof b.what === "string" ? b.what : undefined })));
    }
    case "share": {
      const s = b.share as Partial<Share> | undefined;
      if (!s || typeof s !== "object") return json({ error: "bad share" }, 400);
      return json(publicView(await change(deps, r, { silence: s.silence === true, slip: s.slip === true, reward: s.reward === true })));
    }
    case "end":
      return json(publicView(await end(deps, r)));
    case "cancel":
      return json(publicView(await cancelPending(deps, r)));
    case "resend":
      return json({ ok: await resend(deps, r), ...publicView(r) });
  }
  return json({ error: "unknown" }, 404);
}

function authorized(req: Request): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const a = Buffer.from(req.headers.get("authorization") ?? "");
  const b = Buffer.from(`Bearer ${secret}`);
  return a.length === b.length && timingSafeEqual(a, b);
}

const page = (title: string, text: string, form?: { action: string; label: string }) =>
  new Response(
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${title}</title></head><body style="font-family:system-ui,-apple-system,Segoe UI,sans-serif;background:#f6f4ef;color:#1d2a33;margin:0;padding:48px 24px"><main style="max-width:460px;margin:0 auto"><h1 style="font-size:26px;margin:0 0 12px">${title}</h1><p style="font-size:17px;line-height:1.5">${text}</p>${
      form ? `<form method="post" action="${form.action}"><button type="submit" style="font:inherit;font-size:17px;font-weight:600;padding:14px 22px;border:0;border-radius:12px;background:#1f8a7a;color:#fff;cursor:pointer">${form.label}</button></form>` : ""
    }</main></body></html>`,
    { headers: { "Content-Type": "text/html; charset=utf-8", ...noStore } },
  );

const escape = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const CONFIRM = {
  accept: (u: string) => ({ title: `Be ${u}'s accountability partner?`, body: "You'll get a short note once a week, and a heads-up if they go quiet. You can stop any time.", label: "Yes, I'll do it" }),
  decline: (u: string) => ({ title: "Say no thanks?", body: `You won't get any notes about ${u}.`, label: "No thanks" }),
  stop: (u: string) => ({ title: "Stop these emails?", body: `You won't get any more notes about ${u}.`, label: "Stop the emails" }),
};

async function lookup(req: Request) {
  const u = new URL(req.url);
  const a = u.searchParams.get("a");
  const store = partnerStoreFromEnv();
  const r = await store.get(u.searchParams.get("id") ?? "");
  if (!r || !checkKey(r, u.searchParams.get("k")) || (a !== "accept" && a !== "decline" && a !== "stop")) return null;
  return { r, a, url: u, store } as const;
}

/** The partner's button press. Links in emails only show a confirm page (GET), because mail scanners open links on their own. */
async function answer(req: Request) {
  const bad = RESPOND_PAGES.invalid();
  const l = await lookup(req);
  if (!l) return page(bad.title, bad.body);
  const next = await respond({ store: l.store, mailer: mailerFromEnv() }, l.r, l.a);
  const v = { user: escape(next.user), partner: escape(next.partner), goal: escape(next.goal) };
  const shown = l.a === "accept" && next.state !== "active" ? bad : RESPOND_PAGES[l.a](v);
  return page(shown.title, shown.body);
}

/** Email links for the partner, and the scheduler's tick. */
export async function GET(req: Request, { params }: Ctx) {
  const { op } = await params;
  if (op === "tick") {
    if (!authorized(req)) return json({ error: "unauthorized" }, 401);
    return json(await tick({ store: partnerStoreFromEnv(), mailer: mailerFromEnv() }));
  }
  // Test only: the in-memory outbox, when the test runner turns it on and no real mailer is set.
  if (op === "outbox" && process.env.PARTNER_TEST_OUTBOX === "1" && !process.env.RESEND_API_KEY) return json(memoryMailer().sent.slice(-20));
  if (op === "respond") {
    const bad = RESPOND_PAGES.invalid();
    const l = await lookup(req);
    if (!l) return page(bad.title, bad.body);
    const c = CONFIRM[l.a](escape(l.r.user));
    return page(c.title, c.body, { action: escape(l.url.pathname + l.url.search), label: c.label });
  }
  return json({ error: "unknown" }, 404);
}
