/**
 * Counters and day status. SPEC.md "Daily loop: Counters" and "Exact data rules".
 * - Clean day: "No lapse" confirmed in the evening check-in, or backfilled within 3 days.
 * - Unknown day: no confirmation after 3 days. Never clean, never a lapse.
 * - Total clean days never resets. Current run is paused (not reset) by unknown days.
 * - Practice streak: any check-in, session, or skill practice. Slips don't break it; pause days don't either.
 */
import { addDays, diffDays, type DayKey } from "./appday";

export const BACKFILL_DAYS = 3;

export type DayStatus = "clean" | "lapse" | "pending" | "unknown";

export interface DayFacts {
  /** Evening confirmations: day -> lapse yes/no, with the day it was entered. */
  confirmations: { day: DayKey; lapse: boolean; enteredDay: DayKey }[];
  /** Days with a slip logged through the slip protocol. */
  slipDays: DayKey[];
}

export function confirmationMap(facts: DayFacts): Map<DayKey, boolean> {
  const map = new Map<DayKey, boolean>();
  for (const c of facts.confirmations) {
    // Only within the backfill window counts.
    if (diffDays(c.day, c.enteredDay) > BACKFILL_DAYS) continue;
    // A lapse on any confirmation for that day wins.
    map.set(c.day, (map.get(c.day) ?? false) || c.lapse);
  }
  for (const d of facts.slipDays) map.set(d, true);
  return map;
}

export function dayStatus(day: DayKey, today: DayKey, map: Map<DayKey, boolean>): DayStatus {
  const v = map.get(day);
  if (v === true) return "lapse";
  if (v === false) return "clean";
  return diffDays(day, today) > BACKFILL_DAYS ? "unknown" : "pending";
}

export function totalCleanDays(map: Map<DayKey, boolean>): number {
  let n = 0;
  for (const v of map.values()) if (v === false) n++;
  return n;
}

/** Consecutive clean days since the last lapse. Unknown and pending days pause it. */
export function currentRun(start: DayKey, today: DayKey, map: Map<DayKey, boolean>): number {
  let run = 0;
  for (let d = today; diffDays(start, d) >= 0; d = addDays(d, -1)) {
    const v = map.get(d);
    if (v === true) break;
    if (v === false) run++;
  }
  return run;
}

/** The run of clean days that ended right before a given lapse day. */
export function runBefore(day: DayKey, start: DayKey, map: Map<DayKey, boolean>): number {
  return currentRun(start, addDays(day, -1), map);
}

/**
 * Practice streak. Today without activity yet doesn't break it: the streak runs up to yesterday.
 * Paused days are skipped (neither add nor break).
 */
export function practiceStreak(activeDays: Set<DayKey>, today: DayKey, isPaused: (d: DayKey) => boolean, start: DayKey): number {
  let streak = 0;
  let d = today;
  if (!activeDays.has(today)) d = addDays(today, -1);
  for (; diffDays(start, d) >= 0; d = addDays(d, -1)) {
    if (activeDays.has(d)) {
      streak++;
      continue;
    }
    if (isPaused(d)) continue;
    break;
  }
  return streak;
}

export const STREAK_MILESTONES = [3, 7, 14, 30, 60, 100];
export const CLEAN_MILESTONES = [7, 30, 90, 180, 365];

/** Milestones reached but not yet celebrated. */
export function newMilestones(value: number, list: number[], celebrated: number[]): number[] {
  return list.filter((m) => value >= m && !celebrated.includes(m));
}

/** The next practice mark to show as a finish line: "3 days to your 14-day practice mark". */
export function nextStreakMark(streak: number): { mark: number; daysLeft: number } | null {
  const mark = STREAK_MILESTONES.find((m) => m > streak);
  return mark ? { mark, daysLeft: mark - streak } : null;
}

/** Active on day N: any check-in, session, or review on app days N−1 to N+1. */
export function activeOnDay(n: number, start: DayKey, activeDays: Set<DayKey>): boolean {
  for (const k of [n - 1, n, n + 1]) {
    if (k < 1) continue;
    if (activeDays.has(addDays(start, k - 1))) return true;
  }
  return false;
}
