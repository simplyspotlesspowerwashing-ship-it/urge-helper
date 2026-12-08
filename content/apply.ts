import type { ModuleNumber } from "./types";

/** What each module's apply-day confirmation asks for (SPEC.md apply days). */
export const APPLY_INPUT: Record<ModuleNumber, "tap" | "note" | "skill"> = { 1: "tap", 2: "note", 3: "tap", 4: "skill", 5: "note", 6: "tap" };
export const APPLY_NOTE_LABEL: Partial<Record<ModuleNumber, string>> = {
  2: "The earliest link you noticed",
  5: "The permission thought you caught, and your answer",
};
