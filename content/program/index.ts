/** The daily program: units written at full depth, one session per day. */
import type { ModuleNumber } from "../types";
import type { LessonCard, ProgramDay } from "./types";
import { UNIT_1 } from "./unit1";

export type { ProgramDay, DayExercise, DayExerciseKind, LessonCard } from "./types";
export { LIGHT } from "./types";

const PROGRAM: Partial<Record<ModuleNumber, ProgramDay[]>> = { 1: UNIT_1 };

/** Units still on the original five short sessions until their full days are written. */
export function hasProgram(m: ModuleNumber): boolean {
  return !!PROGRAM[m]?.length;
}

export function programDay(m: ModuleNumber, n: number): ProgramDay | undefined {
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
  return day.n % 7 === 0;
}
