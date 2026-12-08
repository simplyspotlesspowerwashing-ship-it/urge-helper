/**
 * The only server-side data: a push address, upcoming reminder times, and a time zone.
 * Upstash Redis over REST when configured; an in-memory map otherwise (development only).
 */
export interface PushRecord {
  endpoint: string;
  subscription: { endpoint: string; keys?: { p256dh?: string; auth?: string } };
  times: number[];
  tz: string;
  updatedAt: number;
}

export interface PushStore {
  put(r: PushRecord): Promise<void>;
  remove(endpoint: string): Promise<void>;
  all(): Promise<PushRecord[]>;
}

const KEY = "uh:push";

export function memoryStore(): PushStore {
  const g = globalThis as unknown as { __uhPush?: Map<string, PushRecord> };
  const m = (g.__uhPush ??= new Map());
  return {
    async put(r) {
      m.set(r.endpoint, r);
    },
    async remove(e) {
      m.delete(e);
    },
    async all() {
      return [...m.values()];
    },
  };
}

export function upstashStore(url: string, token: string, fetchImpl: typeof fetch = fetch): PushStore {
  const call = async (cmd: (string | number)[]) => {
    const res = await fetchImpl(url, { method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" }, body: JSON.stringify(cmd) });
    if (!res.ok) throw new Error(`Store error ${res.status}`);
    return ((await res.json()) as { result: unknown }).result;
  };
  return {
    async put(r) {
      await call(["HSET", KEY, r.endpoint, JSON.stringify(r)]);
    },
    async remove(e) {
      await call(["HDEL", KEY, e]);
    },
    async all() {
      const flat = ((await call(["HGETALL", KEY])) as string[] | null) ?? [];
      const out: PushRecord[] = [];
      for (let i = 1; i < flat.length; i += 2) {
        try {
          out.push(JSON.parse(flat[i]) as PushRecord);
        } catch {
          /* skip a damaged entry */
        }
      }
      return out;
    },
  };
}

export function storeFromEnv(): PushStore {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  return url && token ? upstashStore(url, token) : memoryStore();
}

export const MAX_TIMES = 20;
const HORIZON_MS = 6 * 86400000;

/** Validates a subscribe body. Returns the record or an error message. */
export function parseSubscribe(body: unknown, now = Date.now()): PushRecord | string {
  const b = body as { subscription?: { endpoint?: unknown; keys?: unknown }; times?: unknown; tz?: unknown };
  const endpoint = b?.subscription?.endpoint;
  if (typeof endpoint !== "string") return "missing subscription";
  if (!Array.isArray(b.times) || b.times.length > MAX_TIMES) return "bad times";
  const times = (b.times as unknown[])
    .filter((t): t is number => typeof t === "number" && Number.isFinite(t))
    .filter((t) => t > now - 60_000 && t < now + HORIZON_MS)
    .sort((a, c) => a - c);
  const tz = typeof b.tz === "string" && b.tz.length < 64 && /^[A-Za-z_+\-/0-9]+$/.test(b.tz) ? b.tz : "UTC";
  const keys = b.subscription?.keys as { p256dh?: unknown; auth?: unknown } | undefined;
  return {
    endpoint,
    subscription: { endpoint, keys: keys && typeof keys.p256dh === "string" && typeof keys.auth === "string" ? { p256dh: keys.p256dh, auth: keys.auth } : undefined },
    times,
    tz,
    updatedAt: now,
  };
}

/** Which records have a reminder due in (since, now], and what remains after sending. */
export function dueRecords(records: PushRecord[], since: number, now: number): { due: PushRecord[]; next: PushRecord[]; stale: PushRecord[] } {
  const due: PushRecord[] = [];
  const next: PushRecord[] = [];
  const stale: PushRecord[] = [];
  for (const r of records) {
    const hit = r.times.some((t) => t > since && t <= now);
    const remaining = r.times.filter((t) => t > now);
    if (hit) due.push(r);
    // No upcoming times and no update in 10 days: the device stopped using the app.
    if (!remaining.length && now - r.updatedAt > 10 * 86400000) stale.push(r);
    else if (remaining.length !== r.times.length) next.push({ ...r, times: remaining });
  }
  return { due, next, stale };
}
