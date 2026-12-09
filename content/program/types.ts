import type { ExerciseKind, ModuleNumber } from "../types";

/**
 * One day of the daily program: about 5 to 8 minutes. A lesson in short cards, one recall
 * question (retrieval practice), an exercise, one real-world mission for today, and a reflection.
 */
export interface ProgramDay {
  module: ModuleNumber;
  /** Day within the unit, 1 to 15. */
  n: number;
  title: string;
  /** Lesson cards, read one at a time. Each is a few sentences. */
  cards: string[];
  /** The line set apart on its own card. Must appear word for word in one of the cards. */
  keyLine: string;
  check: { q: string; options: string[]; answer: number; why: string };
  exercise: DayExercise;
  mission: { title: string; detail: string };
  reflection: string;
  /** Short source labels shown under the lesson. Every label must match a Sources entry. */
  sources: string[];
}

/** Generic exercise formats for program days, alongside the existing course exercise kinds. */
export type DayExerciseKind = "reflect" | "pick" | "ruler";

export type DayExercise =
  | { kind: Exclude<ExerciseKind, DayExerciseKind>; prompt: string }
  | { kind: "reflect"; prompt: string; placeholder?: string }
  | { kind: "pick"; prompt: string; options: string[]; multi?: boolean; followUp?: string }
  | { kind: "ruler"; prompt: string; lowQ: string; upQ: string };
