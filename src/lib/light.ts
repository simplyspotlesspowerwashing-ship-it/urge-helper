/**
 * Light for what's hard to fake. Each kind is worth a fixed amount and has a daily cap, so it
 * can't be farmed by opening the same thing again and again. None of it depends on whether the
 * day was clean: an honest slip report earns the same as a clean check-in, so hiding a slip
 * never pays.
 */
import type { DayKey } from "./appday";

export const EARN = {
  /** Morning, afternoon or evening check-in. */
  checkin: { light: 5, cap: 3, label: "Check-in" },
  /** The evening's look back written out (the hardest moment, or what kept the day clear). */
  reflect: { light: 10, cap: 1, label: "Looked back on the day" },
  /** A risk-time or after-session check-in answered. */
  pulse: { light: 5, cap: 3, label: "Answered a check-in" },
  /** An urge session finished, through the plan at the end. */
  urge: { light: 15, cap: 3, label: "Got through an urge" },
  /** The 10-minute "decide later" waited out. */
  decide: { light: 10, cap: 2, label: "Waited it out" },
  /** Stay with me kept open past the first goal. */
  stay: { light: 15, cap: 1, label: "Stayed with it" },
  /** The "I just slipped" reset finished: honesty earns the same as a clean night. */
  slipReset: { light: 10, cap: 1, label: "Came back after a slip" },
  /** An Explore lesson finished. Capped so going further is never about the points. */
  explore: { light: 5, cap: 3, label: "Finished an Explore lesson" },
} as const;

export type EarnKind = keyof typeof EARN;

export interface LightState {
  total: number;
  days: Record<DayKey, number>;
  /** Times each kind was earned per day, for the caps. */
  kinds?: Record<DayKey, Partial<Record<EarnKind, number>>>;
}

/** What one more of this kind earns today (0 once the cap is reached), and the new state. */
export function earn(state: LightState | null | undefined, kind: EarnKind, day: DayKey): { gained: number; next: LightState } {
  const cur: LightState = state ?? { total: 0, days: {} };
  const kinds = cur.kinds ?? {};
  const today = kinds[day] ?? {};
  const used = today[kind] ?? 0;
  if (used >= EARN[kind].cap) return { gained: 0, next: cur };
  const n = EARN[kind].light;
  // Only today's counts are kept for caps; older days are dropped so the record stays small.
  return {
    gained: n,
    next: { total: cur.total + n, days: { ...cur.days, [day]: (cur.days[day] ?? 0) + n }, kinds: { [day]: { ...today, [kind]: used + 1 } } },
  };
}

/**
 * A real reward the user picks for themselves, unlocked by light earned after it's set. This
 * borrows from contingency management, the approach with the strongest evidence for rewarding
 * change: the reward follows behavior the app can actually see (timed check-ins, finished
 * sessions, missions), never self-reported clean days.
 */
export interface RewardGoal {
  what: string;
  target: number;
  /** Light total when it was set; progress counts from here. */
  from: number;
  setAt: string;
  reachedAt?: string;
  /** Earlier goals reached, newest last. */
  past?: { what: string; target: number; reachedAt: string }[];
}

export const REWARD_TARGETS = [
  { light: 300, about: "about a week of steady practice" },
  { light: 700, about: "about two weeks" },
  { light: 1500, about: "about a month" },
] as const;

export const REWARD_IDEAS = [
  { kind: "For your body", eg: "Running shoes, a climbing day pass, a new ball" },
  { kind: "An experience", eg: "A concert, a day trip, a match" },
  { kind: "Time with someone", eg: "Dinner out with a friend or family" },
  { kind: "For a hobby", eg: "A book, guitar strings, a tool, a game" },
  { kind: "Toward something bigger", eg: "Money set aside for a trip or a course" },
] as const;

export function rewardProgress(goal: RewardGoal, total: number): { have: number; pct: number; reached: boolean } {
  const have = Math.max(0, Math.min(goal.target, total - goal.from));
  return { have, pct: Math.round((have / goal.target) * 100), reached: have >= goal.target };
}
