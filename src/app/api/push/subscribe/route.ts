import { isPushEndpoint } from "@/server/webpush";
import { parseSubscribe, storeFromEnv } from "@/server/push-store";

const MAX_BODY = 8 * 1024;

async function readJson(req: Request): Promise<unknown> {
  const text = await req.text();
  if (text.length > MAX_BODY) throw new Error("too large");
  return JSON.parse(text);
}

/** Saves a push address, the upcoming reminder times, and a time zone. Nothing else. */
export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await readJson(req);
  } catch {
    return Response.json({ error: "bad request" }, { status: 400 });
  }
  const rec = parseSubscribe(body);
  if (typeof rec === "string") return Response.json({ error: rec }, { status: 400 });
  if (!isPushEndpoint(rec.endpoint)) return Response.json({ error: "unsupported push service" }, { status: 400 });
  await storeFromEnv().put(rec);
  return Response.json({ ok: true, times: rec.times.length });
}

export async function DELETE(req: Request) {
  let body: { endpoint?: unknown };
  try {
    body = (await readJson(req)) as { endpoint?: unknown };
  } catch {
    return Response.json({ error: "bad request" }, { status: 400 });
  }
  if (typeof body.endpoint !== "string") return Response.json({ error: "missing endpoint" }, { status: 400 });
  await storeFromEnv().remove(body.endpoint);
  return Response.json({ ok: true });
}
