/**
 * Maintenance schedule. SPEC.md "Maintenance phase" and "Maintenance booster lessons".
 * - Morning check-in: daily for 30 days after graduation, then the user's choice.
 * - Weekly check-in: every 7 days. Monthly re-score: every 30 days.
 * - Booster: one a month, on the user's chosen weekday; after month 12 they repeat.
 */
import { addDays, diffDays, weekday, type DayKey } from "./appday";
import type { Settings } from "./types";

export function morningOn(day: DayKey, graduatedDay: DayKey | null, freq: Settings["maintenanceFrequency"]): boolean {
  if (!graduatedDay) return true;
  const since = diffDays(graduatedDay, day);
  if (since < 0) return true;
  if (freq === "daily") return true;
  if (freq === "default" && since < 30) return true;
  if (freq === "3x") return [1, 3, 5].includes(weekday(day));
  return weekday(day) === 1; // weekly (and default after 30 days): Mondays
}

export function weeklyDue(lastWeeklyDay: DayKey | null, graduatedDay: DayKey, today: DayKey): boolean {
  const from = lastWeeklyDay ?? graduatedDay;
  return diffDays(from, today) >= 7;
}

export function rescoreDue(lastScoreDay: DayKey | null, graduatedDay: DayKey, today: DayKey): DayKey | null {
  const from = lastScoreDay ?? graduatedDay;
  const due = addDays(from, 30);
  return diffDays(due, today) >= 0 ? due : null;
}

/** 1-based month number since graduation. */
export function maintenanceMonth(graduatedDay: DayKey, today: DayKey): number {
  return Math.floor(Math.max(0, diffDays(graduatedDay, today)) / 30) + 1;
}

/** Which of the 12 boosters a month uses. After month 12 they repeat. */
export function boosterIndex(month: number): number {
  return ((month - 1) % 12) + 1;
}

/** The booster for a month opens on the first chosen weekday on or after the month's start. */
export function boosterDue(graduatedDay: DayKey, today: DayKey, lastDoneMonth: number, boosterWeekday: number): number | null {
  const month = maintenanceMonth(graduatedDay, today);
  if (month <= lastDoneMonth) return null;
  const start = addDays(graduatedDay, (month - 1) * 30);
  const offset = (boosterWeekday - weekday(start) + 7) % 7;
  return diffDays(addDays(start, offset), today) >= 0 ? month : null;
}

export const MAINTENANCE_MILESTONES = [30, 90, 180, 365];
