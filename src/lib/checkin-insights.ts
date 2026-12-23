/**
 * What a check-in gives back: the morning forecast set against how the day went, a week tally,
 * and, once there are enough evenings, patterns drawn only from what the person logged.
 */
import { addDays, type DayKey } from "./appday";
import type { AfternoonCheckin, EveningCheckin, MorningCheckin } from "./types";

/** The forecast sets the low/medium/high risk that the rest of the app reads. */
export const riskOf = (f: number): MorningCheckin["risk"] => (f <= 3 ? "low" : f <= 6 ? "medium" : "high");

type Ev = Pick<EveningCheckin, "day" | "lapse" | "urges" | "triggers" | "helped" | "planResult">;

/** The morning forecast against the evening's answer. Null when there was no forecast. */
export function forecastLine(m: Pick<MorningCheckin, "forecast"> | null | undefined, lapse: boolean): string | null {
  const f = m?.forecast;
  if (f == null) return null;
  if (!lapse) return f >= 5 ? `This morning you put the risk of a slip at ${f}/10, and you held. The day went better than you expected.` : `This morning you put the risk at ${f}/10, and the day went to plan.`;
  return f >= 5 ? `You saw today coming (${f}/10). Tomorrow's plan is where that pays off.` : `Today was harder than you expected (${f}/10). Whatever surprised you is worth a plan.`;
}

/** Days in the last 7 (today included) where the forecast was 5+ and the day stayed clean. */
export function betterThanExpected(mornings: Pick<MorningCheckin, "day" | "forecast">[], evenings: Pick<EveningCheckin, "day" | "lapse">[], today: DayKey): number {
  const week = new Set(Array.from({ length: 7 }, (_, i) => addDays(today, -i)));
  const ev = new Map(evenings.map((e) => [e.day, e]));
  return mornings.filter((m) => week.has(m.day) && (m.forecast ?? 0) >= 5 && ev.get(m.day)?.lapse === false).length;
}

/** Check-ins done in the last 7 days (today included), by kind. */
export function weekTally(all: { kind: string; day: DayKey }[], today: DayKey): { morning: number; afternoon: number; evening: number } {
  const week = new Set(Array.from({ length: 7 }, (_, i) => addDays(today, -i)));
  const out = { morning: 0, afternoon: 0, evening: 0 };
  const seen = new Set<string>();
  for (const c of all) {
    if (!week.has(c.day) || !(c.kind in out) || seen.has(c.kind + c.day)) continue;
    seen.add(c.kind + c.day);
    out[c.kind as keyof typeof out]++;
  }
  return out;
}

function top(counts: Map<string, number>): [string, number] | null {
  let best: [string, number] | null = null;
  for (const [k, n] of counts) if (!best || n > best[1]) best = [k, n];
  return best;
}

/**
 * Up to three patterns from the last 14 evenings, once there are 5 or more. Each needs at least
 * 3 matching days, so one bad night never becomes a "pattern".
 */
export function patterns(evenings: Ev[]): string[] {
  const recent = [...evenings].sort((a, b) => (a.day < b.day ? 1 : -1)).slice(0, 14);
  if (recent.length < 5) return [];
  const out: string[] = [];

  const withUrges = recent.filter((e) => e.urges !== "0");
  const trig = new Map<string, number>();
  for (const e of withUrges) for (const t of new Set(e.triggers)) if (t !== "Other") trig.set(t, (trig.get(t) ?? 0) + 1);
  const t = top(trig);
  if (t && t[1] >= 3) out.push(`“${t[0]}” came up on ${t[1]} of your ${withUrges.length} days with urges.`);

  const help = new Map<string, number>();
  for (const e of recent) for (const h of new Set(e.helped ?? [])) help.set(h, (help.get(h) ?? 0) + 1);
  const h = top(help);
  if (h && h[1] >= 3) out.push(`${h[0]} helped on ${h[1]} days. It's working for you.`);

  const tried = recent.filter((e) => e.planResult && e.planResult !== "none");
  if (tried.length >= 4) {
    const ok = tried.filter((e) => e.planResult === "worked" || e.planResult === "partly").length;
    out.push(`When the risky moment came, your morning plan worked or partly worked ${ok} of ${tried.length} times.`);
  }
  return out;
}

/** The plan to carry into the afternoon and evening: today's morning one, with the afternoon's change. */
export function todaysPlan(m: MorningCheckin | null, a: AfternoonCheckin | null): { ifText: string; thenText: string } | null {
  if (!m?.ifText?.trim() || !m.thenText?.trim()) return null;
  const thenText = a?.plan === "changed" && a.thenText?.trim() ? a.thenText.trim() : m.thenText.trim();
  return { ifText: m.ifText.trim(), thenText };
}
