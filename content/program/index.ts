/** The daily program: units written at full depth, one session per day. */
import type { ModuleNumber } from "../types";
import type { LessonCard, ProgramDay } from "./types";
import { UNIT_1 } from "./unit1";
import { UNIT_2 } from "./unit2";
import { UNIT_3 } from "./unit3";
import { UNIT_4 } from "./unit4";
import { UNIT_5 } from "./unit5";
import { UNIT_6 } from "./unit6";
import { INTRO, INTRO_ID } from "./intro";

export type { ProgramDay, DayExercise, DayExerciseKind, LessonCard } from "./types";
export { LIGHT } from "./types";
export { PRACTICE, practiceFor, reviewDays, BLOCKS_FOR, TIME_CHOICES } from "./practice";
export type { DailyMinutes, PracticeKind, PracticeDef } from "./practice";
export { INTRO, INTRO_ID };

const PROGRAM: Partial<Record<ModuleNumber, ProgramDay[]>> = { 1: UNIT_1, 2: UNIT_2, 3: UNIT_3, 4: UNIT_4, 5: UNIT_5, 6: UNIT_6 };

/** Units still on the original five short sessions until their full days are written. */
export function hasProgram(m: ModuleNumber): boolean {
  return !!PROGRAM[m]?.length;
}

/** A program day; day 0 of Unit 1 is the introduction. */
export function programDay(m: ModuleNumber, n: number): ProgramDay | undefined {
  if (m === 1 && n === 0) return INTRO;
  return PROGRAM[m]?.find((d) => d.n === n);
}

/** Session count of a unit: 14 days for Unit 1, 7 for the others. */
export function sessionCount(m: ModuleNumber): number {
  return PROGRAM[m]?.length ?? 5;
}

/** Day number across the whole program: Unit 1 is days 1 to 14, Unit 2 starts at day 15. */
export function programDayNumber(m: ModuleNumber, n: number): number {
  let total = 0;
  for (let k = 1; k < m; k++) total += sessionCount(k as ModuleNumber);
  return total + n;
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
  /** The unit the question comes from. */
  unit: ModuleNumber;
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

/** Recall questions from one program day. */
function dayQuestions(m: ModuleNumber, k: number): RecallQ[] {
  const day = programDay(m, k);
  if (!day) return [];
  const out: RecallQ[] = [{ unit: m, from: k, q: day.check.q, options: day.check.options, answer: day.check.answer, why: day.check.why }];
  for (const c of day.cards) {
    if (typeof c === "string") continue;
    if (c.t === "predict") out.push({ unit: m, from: k, q: recallWording(c.q), options: c.options, answer: c.answer, why: c.reveal });
    if (c.t === "truefalse")
      for (const it of c.items) out.push({ unit: m, from: k, q: `True or false: ${it.s}`, options: ["True", "False"], answer: it.true ? 0 : 1, why: it.why });
  }
  return out;
}

/**
 * Every recall question from days before day n of unit m, in day order. Units after the first
 * also draw on all of Unit 1, the foundation every later unit builds on.
 */
export function reviewPool(n: number, m: ModuleNumber = 1): RecallQ[] {
  const out: RecallQ[] = [];
  if (m !== 1) for (const d of UNIT_1) out.push(...dayQuestions(1, d.n));
  for (let k = 1; k < n; k++) out.push(...dayQuestions(m, k));
  return out;
}

/**
 * Three recall questions for day n of unit m: one from yesterday and the rest from older days, so older
 * ideas keep coming back (spacing). `seed` varies the pick between days and users.
 */
export function pickReview(n: number, seed: number, count = 3, m: ModuleNumber = 1): RecallQ[] {
  const pool = reviewPool(n, m);
  if (pool.length <= count) return pool;
  const rnd = (i: number) => {
    const x = Math.sin(seed * 9301 + i * 49297) * 233280;
    return x - Math.floor(x);
  };
  const recent = pool.filter((q) => q.unit === m && q.from === n - 1);
  const older = pool.filter((q) => !recent.includes(q));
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
