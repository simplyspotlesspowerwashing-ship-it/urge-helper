/**
 * Rewards for showing up: light, weekly chests, streak shields.
 *
 * Guardrails (the other side of the coin):
 * - Rewards follow practice only: sessions, right answers, missions done, finished weeks.
 *   Nothing is earned for clean days, so a slip never costs points.
 * - Nothing is ever taken away. No loss streaks, no buying, no countdowns, no leaderboards.
 * - Shields forgive a missed day automatically; they're never needed after a slip.
 * - One session a day stays the limit: the spacing is part of the method.
 */
import { addDays, diffDays, type DayKey } from "./appday";

export const SHIELD_MAX = 2;

/**
 * Days a shield should cover now: the run of missed days just before today (or before
 * yesterday's practice gap), if there's a streak behind it worth saving and enough shields.
 * Returns [] when nothing needs covering or there aren't enough shields for the whole gap.
 */
export function shieldDaysToSpend(
  activeDays: Set<DayKey>,
  today: DayKey,
  covered: (d: DayKey) => boolean,
  start: DayKey,
  shields: number,
): DayKey[] {
  if (shields <= 0) return [];
  const gap: DayKey[] = [];
  let d = addDays(today, -1);
  for (; diffDays(start, d) >= 0; d = addDays(d, -1)) {
    if (activeDays.has(d)) break;
    if (covered(d)) continue;
    gap.push(d);
    if (gap.length > shields) return [];
  }
  // Only worth it if there's practice before the gap.
  if (!gap.length || diffDays(start, d) < 0 || !activeDays.has(d)) return [];
  return gap;
}

/** Small deterministic hash, so a chest shows the same reward if the screen reloads. */
function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

export interface ChestReward {
  light: number;
  shield: boolean;
}

/** The weekly chest: 20 light plus a variable 0 to 20 more, and a shield if there's room. */
export function chestReward(unitId: string, shields: number): ChestReward {
  return { light: 20 + (hash(unitId) % 21), shield: shields < SHIELD_MAX };
}
