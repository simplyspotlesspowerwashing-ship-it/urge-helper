import type { ExerciseKind, ModuleNumber } from "../types";

/**
 * One day of the daily program: about 3 minutes. Weeks are 7 days; day 7 of each week is a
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
  | { t: "stat"; value: number; suffix?: string; label: string; source: string };

/** Generic exercise formats for program days, alongside the existing course exercise kinds. */
export type DayExerciseKind = "reflect" | "pick" | "ruler";

export type DayExercise =
  | { kind: Exclude<ExerciseKind, DayExerciseKind>; prompt: string }
  | { kind: "reflect"; prompt: string; placeholder?: string }
  | { kind: "pick"; prompt: string; options: string[]; multi?: boolean; followUp?: string }
  | { kind: "ruler"; prompt: string; lowQ: string; upQ: string };

/** Light from the course: finishing a day, each right answer, the mission done in real life (worth the most), each practice block. Real-world actions earn through src/lib/light.ts. */
export const LIGHT = { session: 10, correct: 3, mission: 15, weekBonus: 20, practice: 5 } as const;
