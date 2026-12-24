/**
 * The week, planned out loud: each week starts with one commitment written and said out loud,
 * and ends with an honest look at whether it held. Stating a goal and reviewing progress against
 * it makes it more likely to hold (Harkin et al. 2016). Built only from what was logged.
 */
import { addDays, diffDays, weekday, type DayKey } from "./appday";
import type { EveningCheckin } from "./types";

export type WeekPlan = {
  /** The Monday the week starts on. */
  week: DayKey;
  commit: string;
  /** Evening check-ins aimed for this week. */
  evenings: 5 | 6 | 7;
  at: string;
  review?: { kept: "yes" | "partly" | "no"; blockers: string[]; at: string };
};

/** The Monday on or before this day. */
export function weekStart(day: DayKey): DayKey {
  return addDays(day, -((weekday(day) + 6) % 7));
}

export const planFor = (plans: WeekPlan[], day: DayKey) => plans.find((p) => p.week === weekStart(day)) ?? null;

/** Last week's plan, if it hasn't been looked back on yet. */
export function toReview(plans: WeekPlan[], today: DayKey): WeekPlan | null {
  const last = plans.find((p) => p.week === addDays(weekStart(today), -7));
  return last && !last.review ? last : null;
}

/** Facts for a plan's week, up to today: evening check-ins logged and slip days. */
export function weekFacts(evenings: EveningCheckin[], week: DayKey, today: DayKey) {
  const end = diffDays(addDays(week, 6), today) > 0 ? addDays(week, 6) : today;
  const xs = evenings.filter((e) => e.day >= week && e.day <= end);
  const days = diffDays(week, end) + 1;
  return { days: Math.max(0, Math.min(7, days)), evenings: xs.length, slips: xs.filter((e) => e.lapse).length, clear: xs.filter((e) => !e.lapse).length };
}

/** The sentence said out loud. */
export function sayLine(p: Pick<WeekPlan, "commit" | "evenings">): string {
  const c = p.commit.trim().replace(/[.!]+$/, "");
  return `This week I'm committing to ${c.charAt(0).toLowerCase()}${c.slice(1)}, and to checking in on ${p.evenings} evenings.`;
}

/**
 * A run of slips: 2 or more slip days in the last 3. The days after the first slip are when a
 * run tends to build, so this is the moment to step in, not the end of the week.
 */
export function slipRun(evenings: EveningCheckin[], today: DayKey): boolean {
  const from = addDays(today, -2);
  return new Set(evenings.filter((e) => e.lapse && e.day >= from && e.day <= today).map((e) => e.day)).size >= 2;
}
