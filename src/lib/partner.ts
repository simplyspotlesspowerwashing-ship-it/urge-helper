/**
 * Partner summary. SPEC.md fix: shared as an image, or as a link with the counts inside the
 * link itself (after the #), which never reaches any server. Counts only; lapses only if the
 * user turns that on. Never triggers or text.
 */
export interface PartnerSummary {
  v: 1;
  /** Week start day key. */
  w: string;
  /** Practice days this week (0–7). */
  p: number;
  /** Check-ins done this week. */
  c: number;
  /** Sessions done this week. */
  s: number;
  /** Slips this week, only when shared. */
  l?: number;
}

function b64url(s: string): string {
  const bytes = new TextEncoder().encode(s);
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromB64url(s: string): string {
  const b = s.replace(/-/g, "+").replace(/_/g, "/");
  const bin = atob(b + "=".repeat((4 - (b.length % 4)) % 4));
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
}

export function encodeSummary(s: PartnerSummary): string {
  const clean: PartnerSummary = { v: 1, w: s.w, p: s.p, c: s.c, s: s.s };
  if (typeof s.l === "number") clean.l = s.l;
  return b64url(JSON.stringify(clean));
}

const isCount = (n: unknown, max: number) => typeof n === "number" && Number.isInteger(n) && n >= 0 && n <= max;

export function decodeSummary(hash: string): PartnerSummary | null {
  try {
    const raw = JSON.parse(fromB64url(hash.replace(/^#/, ""))) as Record<string, unknown>;
    if (raw.v !== 1 || typeof raw.w !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(raw.w)) return null;
    if (!isCount(raw.p, 7) || !isCount(raw.c, 21) || !isCount(raw.s, 14)) return null;
    if (raw.l !== undefined && !isCount(raw.l, 7)) return null;
    return { v: 1, w: raw.w, p: raw.p as number, c: raw.c as number, s: raw.s as number, ...(raw.l !== undefined ? { l: raw.l as number } : {}) };
  } catch {
    return null;
  }
}

/** This week's counts (Monday to today) for the partner link. */
export function weekSummary(
  input: { activeDays: Set<string>; checkinDays: string[]; unitDays: string[]; slipDays: string[]; shareLapses: boolean },
  today: string,
): PartnerSummary {
  const t = new Date(`${today}T00:00:00Z`);
  const back = (t.getUTCDay() + 6) % 7;
  const start = new Date(t.getTime() - back * 86400000).toISOString().slice(0, 10);
  const inWeek = (d: string) => d >= start && d <= today;
  const clamp = (n: number, max: number) => Math.min(max, Math.max(0, n));
  const s: PartnerSummary = {
    v: 1,
    w: start,
    p: clamp([...input.activeDays].filter(inWeek).length, 7),
    c: clamp(input.checkinDays.filter(inWeek).length, 21),
    s: clamp(input.unitDays.filter(inWeek).length, 14),
  };
  if (input.shareLapses) s.l = clamp(new Set(input.slipDays.filter(inWeek)).size, 7);
  return s;
}
