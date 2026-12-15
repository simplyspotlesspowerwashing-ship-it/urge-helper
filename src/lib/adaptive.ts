/**
 * Adaptive rules. SPEC.md "The course: Adaptive rules" and "Maintenance phase".
 */
import type { ModuleNumber } from "@content/types";
import { SLIP_CHOSE } from "@content/lists";
import { PPCS6_CUTOFF } from "@content/ppcs6";
import { addDays, diffDays, type DayKey } from "./appday";
import { runBefore } from "./counters";
import type { Trend } from "./trends";
import type { Slip } from "./types";

/** Lapses in the 7 app days ending today. */
export function lapsesInWindow(map: Map<DayKey, boolean>, today: DayKey, days = 7): number {
  let n = 0;
  for (let i = 0; i < days; i++) if (map.get(addDays(today, -i)) === true) n++;
  return n;
}

/**
 * Which module a review should cover, from what the slips said was missing. Usually 2, 3, or 4;
 * "I chose to do it" points to Module 5, the thoughts that give permission.
 */
export function relevantModule(slips: Pick<Slip, "missing">[]): ModuleNumber {
  const votes: Record<number, number> = { 2: 0, 3: 0, 4: 0, 5: 0 };
  for (const s of slips) {
    if (s.missing === SLIP_CHOSE) votes[5]++;
    else if (s.missing === "No plan for this situation" || s.missing === "The plan didn't work") votes[3]++;
    else if (s.missing === "Didn't use the tools") votes[4]++;
    else votes[2]++;
  }
  const best = (Object.entries(votes) as [string, number][]).sort((a, b) => b[1] - a[1] || Number(a[0]) - Number(b[0]))[0];
  return (best[1] > 0 ? Number(best[0]) : 2) as ModuleNumber;
}

/** Two or more lapses in one week: targeted review next, pace slows by a week. At most once a week. */
export function shouldSlowDown(map: Map<DayKey, boolean>, today: DayKey, lastSlowdown: DayKey | null): boolean {
  if (lastSlowdown && diffDays(lastSlowdown, today) < 7) return false;
  return lapsesInWindow(map, today) >= 2;
}

/** Seven days without a lapse (all confirmed clean) and urge strength trending down. */
export function earlyFinishEligible(map: Map<DayKey, boolean>, today: DayKey, trend: Trend): boolean {
  if (trend !== "down") return false;
  for (let i = 1; i <= 7; i++) if (map.get(addDays(today, -i)) !== false) return false;
  return true;
}

/** Days since any activity. 3 or more triggers the re-entry screen. */
export function daysAway(activeDays: Set<DayKey>, today: DayKey, start: DayKey): number {
  let d = addDays(today, -1);
  let n = 0;
  while (diffDays(start, d) >= 0 && !activeDays.has(d)) {
    n++;
    d = addDays(d, -1);
  }
  return n;
}

export const REENTRY_AFTER = 3;

/**
 * Urges cluster at one time of day: 4+ logged urges in the last 14 days with at least half
 * inside one 3-hour window. Returns that window's start and end ("HH:MM").
 */
export function urgeCluster(times: Date[], now: Date = new Date()): { start: string; end: string } | null {
  const cutoff = now.getTime() - 14 * 86400000;
  const recent = times.filter((t) => t.getTime() >= cutoff);
  if (recent.length < 4) return null;
  let best = { start: 0, count: 0 };
  for (let h = 0; h < 24; h++) {
    const count = recent.filter((t) => {
      const x = (t.getHours() - h + 24) % 24;
      return x < 3;
    }).length;
    if (count > best.count) best = { start: h, count };
  }
  if (best.count / recent.length < 0.5) return null;
  const hh = (n: number) => `${String(n % 24).padStart(2, "0")}:00`;
  return { start: hh(best.start), end: hh(best.start + 3) };
}

/** Three or more slips in a week adds a gentle note about Help and therapy options. */
export function manySlips(map: Map<DayKey, boolean>, today: DayKey): boolean {
  return lapsesInWindow(map, today) >= 3;
}

export type WarningSign = "lapseAfterRun" | "twoLapsesMonth" | "missedCheckins" | "urgesRising" | "scoreRising";

export const WARNING_TEXT: Record<WarningSign, string> = {
  lapseAfterRun: "A slip after a run of 14 or more clean days",
  twoLapsesMonth: "Two or more slips in the last month",
  missedCheckins: "No check-ins for 10 or more days",
  urgesRising: "Urge strength rising two weeks in a row",
  scoreRising: "Your monthly score is moving back toward the at-risk line",
};

/**
 * Maintenance warning signs. "Score rising toward the cut-off" is defined as: the latest monthly
 * score is higher than the one before and within 3 points of the cut-off (or above it).
 */
export function warningSigns(input: {
  map: Map<DayKey, boolean>;
  today: DayKey;
  since: DayKey;
  start: DayKey;
  lastCheckinDay: DayKey | null;
  weeklyUrgeAverages: (number | null)[]; // oldest first, last = this week
  monthlyScores: number[]; // oldest first
}): WarningSign[] {
  const out: WarningSign[] = [];
  const lapseDays = [...input.map.entries()].filter(([d, v]) => v && diffDays(input.since, d) >= 0).map(([d]) => d);
  if (lapseDays.some((d) => diffDays(d, input.today) <= 7 && runBefore(d, input.start, input.map) >= 14)) out.push("lapseAfterRun");
  if (lapseDays.filter((d) => diffDays(d, input.today) < 30).length >= 2) out.push("twoLapsesMonth");
  if (input.lastCheckinDay && diffDays(input.lastCheckinDay, input.today) >= 10) out.push("missedCheckins");
  const w = input.weeklyUrgeAverages.slice(-3);
  if (w.length === 3 && w.every((x) => x != null) && (w[0] as number) < (w[1] as number) && (w[1] as number) < (w[2] as number)) {
    out.push("urgesRising");
  }
  const s = input.monthlyScores;
  if (s.length >= 2 && s[s.length - 1] > s[s.length - 2] && s[s.length - 1] >= PPCS6_CUTOFF - 3) out.push("scoreRising");
  return out;
}

/** The return offer is a single targeted module, usually environment or skills. */
export function returnModule(signs: WarningSign[], slips: Pick<Slip, "missing">[]): ModuleNumber {
  if (signs.includes("urgesRising")) return 4;
  if (signs.includes("lapseAfterRun") || signs.includes("twoLapsesMonth")) {
    const m = relevantModule(slips);
    return m === 2 ? 3 : m;
  }
  return 3;
}
