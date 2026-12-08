/**
 * Anonymous, opt-in event counts. SPEC.md "Measurement plan".
 * The list below is the only thing ever sent. No user ID, no free text, no exact times,
 * values grouped into ranges. Nothing is sent until the user says yes.
 */
export type EventName =
  | "landing_view"
  | "intake_start"
  | "intake_done"
  | "installed"
  | "active_day"
  | "session_done"
  | "module_done"
  | "checkin_done"
  | "review_done"
  | "slip_protocol_done"
  | "outcome";

export interface EventProps {
  landing_view: Record<string, never>;
  intake_start: Record<string, never>;
  intake_done: { track: "light" | "standard" | "intensive"; goal: "quit" | "cutback" };
  installed: Record<string, never>;
  active_day: { day: 1 | 2 | 3 | 7 | 14 | 30 | 60 | 90 };
  session_done: { module: number; session: number; rating: "useful" | "somewhat" | "not" | "none" };
  module_done: { module: number };
  checkin_done: { kind: "morning" | "evening" };
  review_done: { outcome: "win" | "escalated" | "left"; skill: string; drop: DropRange };
  slip_protocol_done: Record<string, never>;
  outcome: { change: "improved" | "same" | "worse"; when: "graduation" | "month3" };
}

export type DropRange = "none" | "1-2" | "3-4" | "5+" | "unknown";

export const ACTIVE_DAYS = [1, 2, 3, 7, 14, 30, 60, 90] as const;

export function dropRange(r1: number | null, r2: number | null): DropRange {
  if (r1 == null || r2 == null) return "unknown";
  const d = r1 - r2;
  if (d <= 0) return "none";
  if (d <= 2) return "1-2";
  if (d <= 4) return "3-4";
  return "5+";
}

/** "Improved" = a drop of 3+ points. A rise of 3+ is "worse". */
export function outcomeChange(before: number, after: number): "improved" | "same" | "worse" {
  if (before - after >= 3) return "improved";
  if (after - before >= 3) return "worse";
  return "same";
}

const ALLOWED = new Set<EventName>([
  "landing_view",
  "intake_start",
  "intake_done",
  "installed",
  "active_day",
  "session_done",
  "module_done",
  "checkin_done",
  "review_done",
  "slip_protocol_done",
  "outcome",
]);

export interface Transport {
  (payload: { name: EventName; props: Record<string, string> }): Promise<void> | void;
}

/** Builds the exact payload. Throws on anything outside the fixed list. */
export function buildPayload<N extends EventName>(name: N, props: EventProps[N], variant: string | null): { name: EventName; props: Record<string, string> } {
  if (!ALLOWED.has(name)) throw new Error(`Event not on the list: ${name}`);
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(props as Record<string, unknown>)) {
    if (typeof v !== "string" && typeof v !== "number") throw new Error(`Event values must be simple: ${k}`);
    out[k] = String(v);
  }
  if (variant) out.variant = variant;
  return { name, props: out };
}

/** Sends only when the user opted in. Returns whether anything was sent. */
export async function track<N extends EventName>(
  name: N,
  props: EventProps[N],
  ctx: { optedIn: boolean | null; variant: string | null; transport: Transport },
): Promise<boolean> {
  if (ctx.optedIn !== true) return false;
  try {
    await ctx.transport(buildPayload(name, props, ctx.variant));
    return true;
  } catch {
    return false;
  }
}

/**
 * Default transport: a cookie-free analytics endpoint with custom events (Plausible-compatible).
 * Set NEXT_PUBLIC_ANALYTICS_ENDPOINT and NEXT_PUBLIC_ANALYTICS_DOMAIN to turn it on. The URL sent
 * is always the site root, so no page path or query ever leaves the device.
 */
export const plausibleTransport: Transport = async ({ name, props }) => {
  const endpoint = process.env.NEXT_PUBLIC_ANALYTICS_ENDPOINT;
  const domain = process.env.NEXT_PUBLIC_ANALYTICS_DOMAIN;
  if (!endpoint || !domain) return;
  await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "text/plain" },
    body: JSON.stringify({ name, url: `https://${domain}/`, domain, props }),
    keepalive: true,
    credentials: "omit",
    referrerPolicy: "no-referrer",
  });
};
