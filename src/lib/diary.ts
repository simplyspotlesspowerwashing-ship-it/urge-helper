/**
 * The daily diary, after the published online program: each day's mood next to its urges and
 * slips, shown as a personal graph, plus the patterns in what was logged. Built only from
 * check-ins the person entered; a day without a check-in stays empty, never zero.
 */
import { addDays, type DayKey } from "./appday";
import type { EveningCheckin, MorningCheckin } from "./types";

export type DiaryDay = { day: DayKey; mood: number | null; strongest: number | null; slip: boolean | null; uses: number | null };

/** The last `n` days, oldest first. Mood is the evening's, or the morning's if the evening has none. */
export function diaryDays(evenings: EveningCheckin[], mornings: MorningCheckin[], today: DayKey, n = 14): DiaryDay[] {
  const ev = new Map(evenings.map((e) => [e.day, e]));
  const mo = new Map(mornings.map((m) => [m.day, m]));
  return Array.from({ length: n }, (_, i) => {
    const day = addDays(today, i - (n - 1));
    const e = ev.get(day);
    return {
      day,
      mood: e?.mood ?? mo.get(day)?.mood ?? null,
      strongest: e ? (e.urges === "0" ? 0 : (e.strongest ?? null)) : null,
      slip: e ? e.lapse : null,
      uses: e ? (e.lapse ? (e.uses ?? null) : 0) : null,
    };
  });
}

/**
 * Urge strength on low-mood days (1–2) against good-mood days (4–5). Needs 3+ days in each group,
 * so one odd day can't make a pattern.
 */
export function moodVsUrges(days: Pick<DiaryDay, "mood" | "strongest">[]): { low: number; good: number; lowN: number; goodN: number } | null {
  const low = days.filter((d) => d.mood != null && d.mood <= 2 && d.strongest != null);
  const good = days.filter((d) => d.mood != null && d.mood >= 4 && d.strongest != null);
  if (low.length < 3 || good.length < 3) return null;
  const avg = (a: typeof low) => Math.round((a.reduce((s, d) => s + d.strongest!, 0) / a.length) * 10) / 10;
  return { low: avg(low), good: avg(good), lowN: low.length, goodN: good.length };
}

/** How often each answer came up, most first, top `max`. */
export function tally(lists: string[][], max = 5): { label: string; n: number }[] {
  const m = new Map<string, number>();
  for (const l of lists) for (const x of new Set(l)) if (x && x !== "Other") m.set(x, (m.get(x) ?? 0) + 1);
  return [...m].map(([label, n]) => ({ label, n })).sort((a, b) => b.n - a.n || a.label.localeCompare(b.label)).slice(0, max);
}
