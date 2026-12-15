/**
 * A signed commitment to practice (SPEC.md "Commitment"). The promises are things the app can
 * see on this device (evening check-ins, lessons, opening the Urge tool), never clean days, so
 * keeping one never depends on hiding a slip. Pure: the page and Me read it the same way.
 */
import { addDays, diffDays, type DayKey } from "./appday";

export interface Commitment {
  id: string;
  /** When it was signed (ISO) and the app day it starts on. */
  signedAt: string;
  start: DayKey;
  weeks: 2 | 4 | 8;
  /** Evening check-in every day. */
  evenings: boolean;
  /** Lesson days a week (0 = not part of the promise). */
  lessonsPerWeek: 0 | 3 | 5 | 7;
  /** Open the Urge tool before acting on an urge (shown as a count; it can't be checked). */
  urgeFirst: boolean;
  why: string;
  /** What I'll do after a slip, decided now. */
  ifSlip: string;
  /** Typed name or initials. */
  signature: string;
  /** Set when ended early or finished and closed. */
  endedAt?: string;
}

export interface CommitmentWeek {
  n: number;
  start: DayKey;
  end: DayKey;
  /** Days of this week that have happened so far (1–7), 0 if it hasn't started. */
  daysSoFar: number;
  evenings: number;
  lessonDays: number;
  urgeUses: number;
  /** Promises fully kept for the days so far. */
  kept: boolean;
}

export interface CommitmentActivity {
  eveningDays: Iterable<DayKey>;
  lessonDays: Iterable<DayKey>;
  urgeDays: DayKey[];
}

export const COMMIT_WEEKS = [2, 4, 8] as const;
export const COMMIT_LESSONS = [0, 3, 5, 7] as const;

export function commitmentEnd(c: Commitment): DayKey {
  return addDays(c.start, c.weeks * 7 - 1);
}

/** 1-based day of the commitment for `today`, capped at its length; 0 before it starts. */
export function commitmentDay(c: Commitment, today: DayKey): number {
  const d = diffDays(c.start, today) + 1;
  return Math.max(0, Math.min(c.weeks * 7, d));
}

export function commitmentFinished(c: Commitment, today: DayKey): boolean {
  return diffDays(commitmentEnd(c), today) > 0;
}

export function commitmentWeeks(
  c: Commitment,
  a: CommitmentActivity,
  today: DayKey,
): CommitmentWeek[] {
  const evenings = new Set(a.eveningDays);
  const lessons = new Set(a.lessonDays);
  const out: CommitmentWeek[] = [];
  for (let n = 1; n <= c.weeks; n++) {
    const start = addDays(c.start, (n - 1) * 7);
    const end = addDays(start, 6);
    const daysSoFar = Math.max(0, Math.min(7, diffDays(start, today) + 1));
    let e = 0;
    let l = 0;
    for (let i = 0; i < daysSoFar; i++) {
      const day = addDays(start, i);
      if (evenings.has(day)) e++;
      if (lessons.has(day)) l++;
    }
    const urgeUses = a.urgeDays.filter(
      (d) => diffDays(start, d) >= 0 && diffDays(d, end) >= 0,
    ).length;
    // Lessons are judged on the whole week: short of target only once there aren't enough days left
    // (today still counts if it has no lesson yet).
    const over = diffDays(start, today) >= 7;
    const todayOpen = !over && daysSoFar > 0 && !lessons.has(today) ? 1 : 0;
    const left = over ? 0 : 7 - daysSoFar + todayOpen;
    const lessonsShort = c.lessonsPerWeek > 0 && l + left < c.lessonsPerWeek;
    // Today's evening check-in can still happen, so only past days count against it.
    const pastDays = over ? 7 : Math.max(0, daysSoFar - 1);
    let missedEvenings = 0;
    if (c.evenings)
      for (let i = 0; i < pastDays; i++)
        if (!evenings.has(addDays(start, i))) missedEvenings++;
    out.push({
      n,
      start,
      end,
      daysSoFar,
      evenings: e,
      lessonDays: l,
      urgeUses,
      kept: daysSoFar > 0 && missedEvenings === 0 && !lessonsShort,
    });
  }
  return out;
}

/** One line of what was promised, for the card and the signed page. */
export function promiseLines(
  c: Pick<Commitment, "evenings" | "lessonsPerWeek" | "urgeFirst">,
): string[] {
  const lines: string[] = [];
  if (c.evenings) lines.push("Check in every evening");
  if (c.lessonsPerWeek === 7) lines.push("Do a lesson every day");
  else if (c.lessonsPerWeek > 0)
    lines.push(`Do a lesson ${c.lessonsPerWeek} days a week`);
  if (c.urgeFirst) lines.push("Open the Urge tool before acting on an urge");
  return lines;
}
