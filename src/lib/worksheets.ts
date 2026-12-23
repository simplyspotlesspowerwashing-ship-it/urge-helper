/**
 * Worksheets after the published online CBT program and standard CBT practice: an activity
 * planner (plan something good, then rate it after), thinking traps (name the trap, weigh it,
 * write a balanced thought), a review of the toughest moments, and a monthly review. Everything
 * here is computed from what the person logged; nothing is estimated or filled in.
 */
import { addDays, diffDays, type DayKey } from "./appday";
import { tally } from "./diary";
import type { EveningCheckin, MorningCheckin } from "./types";

export type Activity = {
  id: string;
  day: DayKey;
  when: string;
  what: string;
  kind: "enjoy" | "matters";
  /** How much they expect to enjoy it or feel good about it, 0–10. */
  expect: number;
  done?: boolean;
  /** How it actually felt, 0–10, once done. */
  actual?: number;
  at: string;
};

/** Planned activities split into ones still ahead and past ones waiting for a rating. */
export function activityBuckets(list: Activity[], today: DayKey) {
  const ahead = list.filter((a) => a.done === undefined && diffDays(today, a.day) >= 0).sort((a, b) => a.day.localeCompare(b.day));
  const toRate = list.filter((a) => a.done === undefined && diffDays(today, a.day) < 0).sort((a, b) => b.day.localeCompare(a.day));
  return { ahead, toRate };
}

/**
 * Expected against actual, over activities they did and rated. Needs 3 so one evening can't make
 * the point. `higher` counts how many felt better than expected.
 */
export function expectVsActual(list: Activity[]): { n: number; expect: number; actual: number; higher: number; planned: number; done: number } | null {
  const rated = list.filter((a) => a.done && typeof a.actual === "number");
  const answered = list.filter((a) => a.done !== undefined);
  if (rated.length < 3) return null;
  const avg = (xs: number[]) => Math.round((xs.reduce((s, x) => s + x, 0) / xs.length) * 10) / 10;
  return {
    n: rated.length,
    expect: avg(rated.map((a) => a.expect)),
    actual: avg(rated.map((a) => a.actual!)),
    higher: rated.filter((a) => a.actual! > a.expect).length,
    planned: answered.length,
    done: answered.filter((a) => a.done).length,
  };
}

/** Common thinking traps, with an example of how each sounds around this habit. */
export const TRAPS = [
  { id: "all", name: "All-or-nothing", eg: "I slipped, so the whole week is ruined." },
  { id: "permission", name: "Permission-giving", eg: "Just once won't matter. I deserve it." },
  { id: "fortune", name: "Fortune-telling", eg: "I'll never be able to stop." },
  { id: "label", name: "Labelling", eg: "I'm weak. I'm disgusting." },
  { id: "catastrophe", name: "Catastrophizing", eg: "If I don't, I'll never get to sleep." },
  { id: "should", name: "Should statements", eg: "I should be over this by now." },
  { id: "feeling", name: "Emotional reasoning", eg: "It feels unbearable, so it must be." },
  { id: "discount", name: "Discounting the good", eg: "The clear days don't count." },
] as const;

/** Thoughts they've already written down, newest first, to start a worksheet from. */
export function knownThoughts(evenings: EveningCheckin[], permission: { thought: string }[] = []): string[] {
  const fromEvenings = [...evenings].sort((a, b) => b.day.localeCompare(a.day)).map((e) => e.chain?.thought?.trim() ?? "");
  const all = [...fromEvenings, ...permission.map((p) => p.thought.trim())].filter(Boolean);
  return [...new Set(all)].slice(0, 5);
}

/** How hard a day was, for ranking: a slip counts above any urge strength. */
const weight = (e: EveningCheckin) => (e.lapse ? 11 : (e.strongest ?? 0));

/**
 * The toughest days in the last `within` days: slips, and urges of 6 or more. Hardest first, then
 * newest. Mirrors the program's closing review of the hardest moments.
 */
export function toughestDays(evenings: EveningCheckin[], today: DayKey, max = 5, within = 60): EveningCheckin[] {
  const from = addDays(today, -(within - 1));
  return evenings
    .filter((e) => e.day >= from && e.day <= today && (e.lapse || (e.strongest ?? 0) >= 6))
    .sort((a, b) => weight(b) - weight(a) || b.day.localeCompare(a.day))
    .slice(0, max);
}

/** What the toughest days had in common: triggers that came up on 2 or more of them. */
export function toughestShared(days: EveningCheckin[]): { label: string; n: number }[] {
  return tally(days.map((d) => d.triggers ?? []), 3).filter((t) => t.n >= 2);
}

export type Half = { logged: number; avgUrge: number | null; slips: number; avgMood: number | null };

/**
 * The last 30 days in two halves (days 1–15 and 16–30), so the review compares the person to
 * themselves. Averages count only logged days; days without a check-in are left out, not zero.
 */
export function monthStats(evenings: EveningCheckin[], mornings: MorningCheckin[], today: DayKey) {
  const start = addDays(today, -29);
  const inRange = (d: DayKey) => d >= start && d <= today;
  const ev = evenings.filter((e) => inRange(e.day));
  const half = (from: number, to: number): Half => {
    const lo = addDays(start, from);
    const hi = addDays(start, to);
    const xs = ev.filter((e) => e.day >= lo && e.day <= hi);
    const urges = xs.map((e) => (e.urges === "0" ? 0 : e.strongest)).filter((x): x is number => typeof x === "number");
    const moods = xs.map((e) => e.mood).filter((x): x is number => typeof x === "number");
    const avg = (a: number[]) => (a.length ? Math.round((a.reduce((s, x) => s + x, 0) / a.length) * 10) / 10 : null);
    return { logged: xs.length, avgUrge: avg(urges), slips: xs.filter((e) => e.lapse).length, avgMood: avg(moods) };
  };
  const plans = ev.filter((e) => e.planResult && e.planResult !== "none");
  return {
    logged: ev.length,
    first: half(0, 14),
    second: half(15, 29),
    slips: ev.filter((e) => e.lapse).length,
    clear: ev.filter((e) => !e.lapse).length,
    triggers: tally(ev.map((e) => e.triggers ?? []), 3),
    helped: tally(ev.map((e) => e.helped ?? []), 3),
    plansTried: plans.length,
    plansHeld: plans.filter((e) => e.planResult === "worked").length,
    morningPlans: mornings.filter((m) => inRange(m.day) && m.ifText?.trim()).length,
  };
}

/** A plain line comparing the two halves. Says nothing when either half has fewer than 4 logged days. */
export function halfLine(first: Half, second: Half): string | null {
  if (first.logged < 4 || second.logged < 4 || first.avgUrge === null || second.avgUrge === null) return null;
  const d = Math.round((second.avgUrge - first.avgUrge) * 10) / 10;
  if (Math.abs(d) < 0.5) return `Urge strength held about level: ${first.avgUrge} in the first half, ${second.avgUrge} in the second.`;
  return d < 0
    ? `Urges ran weaker in the second half: ${second.avgUrge} on average, down from ${first.avgUrge}.`
    : `Urges ran stronger in the second half: ${second.avgUrge} on average, up from ${first.avgUrge}. Worth looking at what changed.`;
}
