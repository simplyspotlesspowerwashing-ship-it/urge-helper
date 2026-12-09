/** The daily program: units written at full depth, one session per day. */
import type { ModuleNumber } from "../types";
import type { ProgramDay } from "./types";
import { UNIT_1 } from "./unit1";

export type { ProgramDay, DayExercise, DayExerciseKind } from "./types";

const PROGRAM: Partial<Record<ModuleNumber, ProgramDay[]>> = { 1: UNIT_1 };

/** Units still on the original five short sessions until their full days are written. */
export function hasProgram(m: ModuleNumber): boolean {
  return !!PROGRAM[m]?.length;
}

export function programDay(m: ModuleNumber, n: number): ProgramDay | undefined {
  return PROGRAM[m]?.find((d) => d.n === n);
}

/** Session count of a unit: 15 days when written, otherwise the original 5. */
export function sessionCount(m: ModuleNumber): number {
  return PROGRAM[m]?.length ?? 5;
}

export function sessionNumbers(m: ModuleNumber): number[] {
  return Array.from({ length: sessionCount(m) }, (_, i) => i + 1);
}
