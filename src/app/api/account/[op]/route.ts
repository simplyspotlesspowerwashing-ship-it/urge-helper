import { MAX_BLOB, changePassword, deleteAccount, getData, kvFromEnv, login, logout, putData, recover, register, sessionUser, type Result } from "@/server/accounts";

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

function reply<T>(r: Result<T>) {
  return r.ok ? Response.json({ ok: true, ...(typeof r.value === "object" ? r.value : {}) }, { headers: { "Cache-Control": "no-store" } }) : Response.json({ error: r.error }, { status: r.status });
}

const bad = () => Response.json({ error: "bad request" }, { status: 400 });
const unauthorized = () => Response.json({ error: "Signed out. Sign in again." }, { status: 401 });

type Ctx = { params: Promise<{ op: string }> };

/** Account operations. Everything a user wrote arrives already encrypted. */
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
  if (op === "register") return reply(await register(kv, b));
  if (op === "login") return reply(await login(kv, b));
  if (op === "recover") return reply(await recover(kv, b));
  const user = await sessionUser(kv, auth);
  if (!user) return unauthorized();
  if (op === "password") return reply(await changePassword(kv, user, b));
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
  if (op === "health") return Response.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  const user = await sessionUser(kv, req.headers.get("authorization"));
  if (!user) return unauthorized();
  if (op === "data") {
    const r = await getData(kv, user);
    if (!r.ok) return reply(r);
    return Response.json({ ok: true, username: user, data: r.value }, { headers: { "Cache-Control": "no-store" } });
  }
  return Response.json({ error: "not found" }, { status: 404 });
}
