import type { ExerciseKind, ModuleNumber } from "../types";

/**
 * One day of the daily program: about 10 to 15 minutes, with your place saved on every card. Weeks are 7 days; day 7 of each week is a
 * review. A day is a lesson made of mixed cards (reading, predicting, true-or-false, flip cards,
 * a number from the research), one recall question, an exercise, one real-world mission, and a
 * reflection. Predicting before learning (the pretesting effect) and answering from memory (the
 * testing effect) are among the best-replicated findings in learning research, so the
 * interactive cards are part of the method, not decoration.
 */
export interface ProgramDay {
  module: ModuleNumber;
  /** Day within the unit, 1 to 14 (0 is the introduction). Days 7 and 14 close a week. */
  n: number;
  title: string;
  /** One line shown the day before as tomorrow's teaser. */
  hook: string;
  cards: LessonCard[];
  /** The line set apart. Must appear word for word in one text card. */
  keyLine: string;
  check: { q: string; options: string[]; answer: number; why: string };
  exercise: DayExercise;
  mission: { title: string; detail: string };
  reflection: string;
  /** Short source labels shown under the lesson. Every label must match a Sources entry. */
  sources: string[];
}

export type LessonCard =
  /** A short reading card. */
  | string
  /** Guess first, then see the answer and why. */
  | { t: "predict"; q: string; options: string[]; answer: number; reveal: string }
  /** Two or three statements to call true or false. */
  | { t: "truefalse"; items: { s: string; true: boolean; why: string }[] }
  /** Cards to flip: tap the front to see the back. */
  | { t: "flip"; prompt: string; items: { front: string; back: string }[] }
  /** A number from the research, counted up, with what it means and where it's from. */
  | { t: "stat"; value: number; suffix?: string; label: string; source: string }
  /**
   * A moment to step into, in the second person: pick what you'd do, and see what tends to happen
   * next. Nothing is scored; every path can be opened, so the lesson is in the comparison.
   */
  | { t: "scene"; setup: string; q: string; options: { text: string; then: string }[] }
  /** Put each example in one of two groups. Teaches a distinction by using it. */
  | { t: "sort"; prompt: string; groups: [string, string]; items: { s: string; g: 0 | 1; why: string }[] }
  /**
   * A short experiment done right now, with a timer. With `counter`, a big button counts taps
   * (each time a thought comes back, say); `after` can show the count as {n}.
   */
  | { t: "try"; title: string; steps: string; seconds: number; counter?: string; after: string }
  /**
   * The person's own earlier answers brought back into a later lesson. `from` names which answers;
   * `fallback` stands in when they skipped that exercise. "think:<id>" brings back a written answer
   * from a "think it through" card with that id.
   */
  | { t: "yours"; from: YoursKey; lead: string; then: string; fallback: string }
  /**
   * Think it through: a written answer about the person's own life, then another way to look at
   * it to compare with. Not scored. `id` names the answer for good: answers are kept by id, so later
   * lessons can bring them back and the plan can grow more specific to the person. Writing it out is the point: applying an idea to your own
   * situation is what makes it stick and change the next decision.
   */
  | { t: "think"; id?: string; q: string; hint?: string; compare: string };

/** Answers saved by earlier exercises that a later lesson can bring back. */
export type YoursKey = "reason" | "value" | "gap" | "jobs" | "roomRules" | "triggers" | "chain" | "curfew" | "replacements" | "distractions" | "warningSigns" | `think:${string}`;

/** Generic exercise formats for program days, alongside the existing course exercise kinds. */
export type DayExerciseKind = "reflect" | "pick" | "ruler";

export type DayExercise =
  | { kind: Exclude<ExerciseKind, DayExerciseKind>; prompt: string }
  | { kind: "reflect"; prompt: string; placeholder?: string }
  | { kind: "pick"; prompt: string; options: string[]; multi?: boolean; followUp?: string }
  | { kind: "ruler"; prompt: string; lowQ: string; upQ: string };

/** Light from the course: finishing a day, each right answer, the mission done in real life (worth the most), each practice block. Real-world actions earn through src/lib/light.ts. */
export const LIGHT = { session: 10, correct: 3, mission: 15, weekBonus: 20, practice: 5 } as const;
