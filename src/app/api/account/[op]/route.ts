import { MAX_BLOB, deleteAccount, getData, googleClientId, googleSignIn, kvFromEnv, logout, putData, sessionUser, type Result } from "@/server/accounts";

const MAX_BODY = MAX_BLOB + 1024;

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

const noStore = { "Cache-Control": "no-store" };

function reply<T>(r: Result<T>) {
  return r.ok ? Response.json({ ok: true, ...(typeof r.value === "object" ? r.value : {}) }, { headers: noStore }) : Response.json({ error: r.error }, { status: r.status, headers: noStore });
}

const bad = () => Response.json({ error: "bad request" }, { status: 400 });
const unauthorized = () => Response.json({ error: "Signed out. Sign in again." }, { status: 401 });

type Ctx = { params: Promise<{ op: string }> };

/** Account operations: Google sign-in, backup upload, sign-out, delete. */
export async function POST(req: Request, { params }: Ctx) {
  const { op } = await params;
  const kv = kvFromEnv();
  const auth = req.headers.get("authorization");
  if (op === "logout") {
    await logout(kv, auth);
    return Response.json({ ok: true });
  }
  const b = await body(req);
  if (!b) return bad();
  if (op === "google") return reply(await googleSignIn(kv, b));
  const user = await sessionUser(kv, auth);
  if (!user) return unauthorized();
  if (op === "data") return reply(await putData(kv, user, b));
  if (op === "delete") {
    await deleteAccount(kv, user, auth);
    return Response.json({ ok: true });
  }
  return Response.json({ error: "not found" }, { status: 404 });
}

export async function GET(req: Request, { params }: Ctx) {
  const { op } = await params;
  const kv = kvFromEnv();
  if (op === "health") return Response.json({ ok: true }, { headers: noStore });
  // The Google client ID is read at run time, so adding it on the host needs no rebuild.
  if (op === "config") return Response.json({ googleClientId: googleClientId() || null }, { headers: noStore });
  const user = await sessionUser(kv, req.headers.get("authorization"));
  if (!user) return unauthorized();
  if (op === "data") {
    const r = await getData(kv, user);
    if (!r.ok) return reply(r);
    return Response.json({ ok: true, data: r.value }, { headers: noStore });
  }
  return Response.json({ error: "not found" }, { status: 404 });
}
