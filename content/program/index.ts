/** The daily program: units written at full depth, one session per day. */
import type { ModuleNumber } from "../types";
import type { LessonCard, ProgramDay, WatchStep } from "./types";
import VOICE from "./voice.json";
import { UNIT_1 } from "./unit1";
import { UNIT_2 } from "./unit2";
import { UNIT_3 } from "./unit3";
import { UNIT_4 } from "./unit4";
import { UNIT_5 } from "./unit5";
import { UNIT_6 } from "./unit6";
import { INTRO, INTRO_ID } from "./intro";

export type { ProgramDay, DayExercise, DayExerciseKind, LessonCard, YoursKey, WatchStep, WatchArt } from "./types";
export { yoursFor, type YoursSource } from "./yours";
export { LIGHT } from "./types";
export { PRACTICE, practiceFor, reviewDays, BLOCKS_FOR, TIME_CHOICES, timeWords } from "./practice";
export type { DailyMinutes, PracticeKind, PracticeDef } from "./practice";
export { INTRO, INTRO_ID };

/** A small stable hash, so a question's answer position is the same for everyone, every time. */
function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

/**
 * Moves the right answer to a position picked from the question text, keeping the other options
 * in their written order. Lessons are written with the answer wherever reads best (often the
 * middle), which would teach people to tap the middle instead of recalling. Options that read as
 * a scale (two or more contain numbers) and closing options like "Both the same" stay where they are.
 */
export function spreadAnswer<T extends { q: string; options: string[]; answer: number }>(x: T): T {
  if (x.options.filter((o) => /\d/.test(o)).length >= 2) return x;
  const last = x.options.length - 1;
  const pinned = /^(Both|None|Neither|Not sure|All of)/.test(x.options[last]) && x.answer !== last;
  const movable = pinned ? x.options.slice(0, last) : x.options.slice();
  const right = movable[x.answer];
  const others = movable.filter((_, i) => i !== x.answer);
  const at = hash(x.q) % movable.length;
  const options = [...others.slice(0, at), right, ...others.slice(at), ...(pinned ? [x.options[last]] : [])];
  return { ...x, options, answer: at };
}

function spreadDay(d: ProgramDay): ProgramDay {
  return {
    ...d,
    check: spreadAnswer(d.check),
    cards: d.cards.map((c) => (typeof c !== "string" && c.t === "predict" ? spreadAnswer(c) : c)),
  };
}

const PROGRAM: Partial<Record<ModuleNumber, ProgramDay[]>> = Object.fromEntries(
  ([[1, UNIT_1], [2, UNIT_2], [3, UNIT_3], [4, UNIT_4], [5, UNIT_5], [6, UNIT_6]] as const).map(([m, days]) => [m, days.map(spreadDay)]),
);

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
    case "scene":
      return `${c.setup} ${c.q} ${c.options.map((o) => `${o.text}. ${o.then}`).join(" ")}`;
    case "sort":
      return `${c.prompt} ${c.items.map((i) => `${i.s}: ${c.groups[i.g]}. ${i.why}`).join(" ")}`;
    case "try":
      return `${c.title} ${c.steps} ${c.after}`;
    case "yours":
      return `${c.lead} ${c.then}`;
    case "think":
      return `${c.q} ${c.compare}`;
    case "watch":
      return [c.title, ...c.steps.map(watchStepText)].join(" ");
    case "worksheet":
      return c.lead;
  }
}

function watchStepText(s: WatchStep): string {
  if ("say" in s) return s.say;
  if ("ask" in s) return `${s.ask} ${s.options[s.answer]}. ${s.why}`;
  return `${s.think.q} ${s.think.compare}`;
}

/** Every written answer a day asks for: its think cards, and the ones inside its videos. */
export function dayThinks(cards: LessonCard[]): { id?: string; q: string; compare: string }[] {
  return cards.flatMap((c): { id?: string; q: string; compare: string }[] => {
    if (typeof c === "string") return [];
    if (c.t === "think") return [c];
    if (c.t === "watch") return c.steps.flatMap((s) => ("think" in s ? [s.think] : []));
    return [];
  });
}

/**
 * How long a captioned scene stays up: long enough to read the caption at an easy pace (about
 * 2.6 words a second, slower than reading a page, because the picture is moving too), never under 4 seconds.
 */
export function sayMs(say: string): number {
  return Math.max(4000, Math.round((say.trim().split(/\s+/).length / 2.6) * 1000 + 1500));
}

/** The recorded line for a caption, made by scripts/gen-voice.py. Missing if the caption changed since. */
export function voiceFor(say: string): { f: string; ms: number } | undefined {
  return (VOICE as Record<string, { f: string; ms: number }>)[say];
}

/** How long a scene stays up: its spoken line and a short beat after it, never less than reading pace. */
export function sceneMs(say: string): number {
  const v = voiceFor(say);
  return Math.max(sayMs(say), v ? v.ms + 700 : 0);
}

/** Minutes a watch card takes: the scenes at caption pace, plus the questions and the written answer. */
export function watchMinutes(c: Extract<LessonCard, { t: "watch" }>): number {
  let m = 0;
  for (const s of c.steps) {
    if ("say" in s) m += sceneMs(s.say) / 60000;
    else if ("ask" in s) m += watchStepText(s).split(/\s+/).length / 200 + 0.5;
    else m += watchStepText(s).split(/\s+/).length / 200 + THINK_MINUTES;
  }
  return m;
}

/** Minutes of writing a "think it through" card is planned for. */
export const THINK_MINUTES = 1.5;

/**
 * An honest estimate of a day's length in minutes: reading at about 200 words a minute, writing
 * time for each "think it through" card, the live tries, about half a minute for each card that
 * asks for a choice, and about five minutes for the question, exercise, mission and reflection.
 */
export function dayMinutes(day: ProgramDay): number {
  return 5 + cardsMinutes(day.cards);
}

/** Reading at about 200 words a minute, plus time to think, try and choose. */
export function cardsMinutes(cards: ProgramDay["cards"]): number {
  let m = 0;
  for (const c of cards) {
    if (typeof c !== "string" && c.t === "watch") {
      m += watchMinutes(c);
      continue;
    }
    m += cardText(c).split(/\s+/).length / 200;
    if (typeof c === "string") continue;
    if (c.t === "think") m += THINK_MINUTES;
    if (c.t === "try") m += c.seconds / 60;
    if (c.t === "worksheet") m += 2;
    if (c.t === "scene" || c.t === "sort" || c.t === "predict" || c.t === "truefalse" || c.t === "flip") m += 0.5;
  }
  return m;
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
    if (c.t === "watch")
      for (const s of c.steps) if ("ask" in s) out.push({ unit: m, from: k, q: s.ask, options: s.options, answer: s.answer, why: s.why });
    if (c.t === "sort")
      for (const it of c.items) out.push({ unit: m, from: k, q: `${c.groups[0]} or ${c.groups[1].toLowerCase()}? ${it.s}`, options: [...c.groups], answer: it.g, why: it.why });
  }
  return out;
}

/**
 * Every recall question from days before day n of unit m, in day order: all earlier units (Unit 1
 * is the foundation every later unit builds on), then earlier days of this unit.
 */
export function reviewPool(n: number, m: ModuleNumber = 1): RecallQ[] {
  const out: RecallQ[] = [];
  for (let u = 1; u < m; u++) for (const d of PROGRAM[u as ModuleNumber] ?? []) out.push(...dayQuestions(u as ModuleNumber, d.n));
  for (let k = 1; k < n; k++) out.push(...dayQuestions(m, k));
  return out;
}

/**
 * Days after a lesson when its questions come back. Retrieval spaced over growing gaps holds
 * longer than the same practice massed together (spaced retrieval meta-analysis).
 */
export const REVIEW_GAPS = [1, 3, 7, 21, 60] as const;

/** A stable key for a recall question, used to bring back ones answered wrong. */
export function recallKey(q: Pick<RecallQ, "unit" | "from" | "q">): string {
  return `${q.unit}:${q.from}:${q.q}`;
}

/**
 * Recall questions for day n of unit m. The last question answered wrong comes back first, then
 * one from yesterday's lesson, then from lessons 3, 7, 21 or 60 days back, then the rest at random.
 * `seed` varies the pick between days and users.
 */
export function pickReview(n: number, seed: number, count = 3, m: ModuleNumber = 1, missed: string[] = []): RecallQ[] {
  const pool = reviewPool(n, m);
  if (pool.length <= count) return pool;
  const rnd = (i: number) => {
    const x = Math.sin(seed * 9301 + i * 49297) * 233280;
    return x - Math.floor(x);
  };
  const picked: RecallQ[] = [];
  const add = (q: RecallQ | undefined) => {
    if (q && picked.length < count && !picked.includes(q)) picked.push(q);
  };
  const byKey = new Map(pool.map((q) => [recallKey(q), q]));
  // The most recent miss comes back first: a wrong answer restarts that question's spacing.
  add(byKey.get(missed[missed.length - 1] ?? ""));
  const today = programDayNumber(m, n);
  const fromGap = (gap: number, i: number) => {
    const from = pool.filter((q) => programDayNumber(q.unit, q.from) === today - gap && !picked.includes(q));
    return from.length ? from[Math.floor(rnd(i) * from.length)] : undefined;
  };
  // Yesterday's lesson always comes back; the longer gaps share the remaining slots, in a
  // seed-shuffled order, so 21- and 60-day reviews aren't crowded out by the short ones.
  add(fromGap(1, 0));
  const longer = REVIEW_GAPS.slice(1)
    .map((gap, i) => ({ gap, r: rnd(i + 1) }))
    .sort((a, b) => a.r - b.r);
  longer.forEach(({ gap }, i) => add(fromGap(gap, i + 5)));
  const shuffled = pool.map((q, i) => ({ q, r: rnd(i + 10) })).sort((a, b) => a.r - b.r).map((x) => x.q);
  for (const q of shuffled) add(q);
  return picked;
}

/** Every "think it through" question in program order, with the key its answer is saved under. */
export function thinkQuestions(): { key: string; module: ModuleNumber; n: number; dayTitle: string; q: string }[] {
  const out: { key: string; module: ModuleNumber; n: number; dayTitle: string; q: string }[] = [];
  for (const m of [1, 2, 3, 4, 5, 6] as ModuleNumber[])
    for (const d of PROGRAM[m] ?? [])
      d.cards.forEach((c, k) => {
        if (typeof c === "string") return;
        if (c.t === "think") out.push({ key: c.id ?? `m${m}s${d.n}c${k}`, module: m, n: d.n, dayTitle: d.title, q: c.q });
        if (c.t === "watch") for (const st of c.steps) if ("think" in st) out.push({ key: st.think.id, module: m, n: d.n, dayTitle: d.title, q: st.think.q });
      });
  return out;
}
