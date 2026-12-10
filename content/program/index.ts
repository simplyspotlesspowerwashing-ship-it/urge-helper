/** The daily program: units written at full depth, one session per day. */
import type { ModuleNumber } from "../types";
import type { LessonCard, ProgramDay } from "./types";
import { UNIT_1 } from "./unit1";
import { INTRO, INTRO_ID } from "./intro";

export type { ProgramDay, DayExercise, DayExerciseKind, LessonCard } from "./types";
export { LIGHT } from "./types";
export { PRACTICE, practiceFor, reviewDays, BLOCKS_FOR, TIME_CHOICES } from "./practice";
export type { DailyMinutes, PracticeKind, PracticeDef } from "./practice";
export { INTRO, INTRO_ID };

const PROGRAM: Partial<Record<ModuleNumber, ProgramDay[]>> = { 1: UNIT_1 };

/** Units still on the original five short sessions until their full days are written. */
export function hasProgram(m: ModuleNumber): boolean {
  return !!PROGRAM[m]?.length;
}

/** A program day; day 0 of Unit 1 is the introduction. */
export function programDay(m: ModuleNumber, n: number): ProgramDay | undefined {
  if (m === 1 && n === 0) return INTRO;
  return PROGRAM[m]?.find((d) => d.n === n);
}

/** Session count of a unit: 14 days when written, otherwise the original 5. */
export function sessionCount(m: ModuleNumber): number {
  return PROGRAM[m]?.length ?? 5;
}

export function sessionNumbers(m: ModuleNumber): number[] {
  return Array.from({ length: sessionCount(m) }, (_, i) => i + 1);
}

/** A card as plain text, for search and rereading. */
export function cardText(c: LessonCard): string {
  if (typeof c === "string") return c;
  switch (c.t) {
    case "predict":
      return `${c.q} ${c.reveal}`;
    case "truefalse":
      return c.items.map((i) => `${i.s} ${i.true ? "True" : "False"}. ${i.why}`).join(" ");
    case "flip":
      return c.items.map((i) => `${i.front}: ${i.back}`).join(" ");
    case "stat":
      return `${c.value}${c.suffix ?? ""} ${c.label}`;
  }
}

/** Days 7 and 14 close a week: a review, and the weekly chest. */
export function isWeekEnd(day: Pick<ProgramDay, "n">): boolean {
  return day.n > 0 && day.n % 7 === 0;
}

/** A recall question drawn from an earlier day: its check, its predict cards, its true-or-false items. */
export interface RecallQ {
  from: number;
  q: string;
  options: string[];
  answer: number;
  why: string;
}

/** A guess-first question, reworded for recall: "Guess: in studies of…" becomes "In studies of…". */
function recallWording(q: string): string {
  const t = q.replace(/^Guess( first)?:\s*/i, "");
  return t.charAt(0).toUpperCase() + t.slice(1);
}

/** Every recall question from Unit 1 days before day n, in day order. */
export function reviewPool(n: number): RecallQ[] {
  const out: RecallQ[] = [];
  for (let k = 1; k < n; k++) {
    const day = programDay(1, k);
    if (!day) continue;
    out.push({ from: k, q: day.check.q, options: day.check.options, answer: day.check.answer, why: day.check.why });
    for (const c of day.cards) {
      if (typeof c === "string") continue;
      if (c.t === "predict") out.push({ from: k, q: recallWording(c.q), options: c.options, answer: c.answer, why: c.reveal });
      if (c.t === "truefalse")
        for (const it of c.items) out.push({ from: k, q: `True or false: ${it.s}`, options: ["True", "False"], answer: it.true ? 0 : 1, why: it.why });
    }
  }
  return out;
}

/**
 * Three recall questions for day n: one from yesterday and the rest from older days, so older
 * ideas keep coming back (spacing). `seed` varies the pick between days and users.
 */
export function pickReview(n: number, seed: number, count = 3): RecallQ[] {
  const pool = reviewPool(n);
  if (pool.length <= count) return pool;
  const rnd = (i: number) => {
    const x = Math.sin(seed * 9301 + i * 49297) * 233280;
    return x - Math.floor(x);
  };
  const recent = pool.filter((q) => q.from === n - 1);
  const older = pool.filter((q) => q.from < n - 1);
  const picked: RecallQ[] = [];
  if (recent.length) picked.push(recent[Math.floor(rnd(0) * recent.length)]);
  const rest = older.length >= count - picked.length ? older : pool.filter((q) => !picked.includes(q));
  const shuffled = rest.map((q, i) => ({ q, r: rnd(i + 1) })).sort((a, b) => a.r - b.r).map((x) => x.q);
  for (const q of shuffled) {
    if (picked.length >= count) break;
    if (!picked.includes(q)) picked.push(q);
  }
  return picked;
}
