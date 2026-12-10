export type ModuleNumber = 1 | 2 | 3 | 4 | 5 | 6;

/** Every exercise in the course has its own interactive format. */
export type ExerciseKind =
  | "jobs"
  | "grid"
  | "valuesSort"
  | "gapSentence"
  | "letter"
  | "loop"
  | "triggers"
  | "chain"
  | "halt"
  | "topChains"
  | "deviceChecklist"
  | "roomRules"
  | "timeRules"
  | "feedAudit"
  | "ifThen"
  | "surfPractice"
  | "distraction"
  | "move"
  | "reachOut"
  | "practiceDay"
  | "permission"
  | "blewIt"
  | "compassion"
  | "replacements"
  | "thoughtRecord"
  | "reframe"
  | "warningSigns"
  | "balance"
  | "rpPlan"
  | "futurePlans"
  | "maintenanceSetup"
  /** Day 1: the first if-then plan, saved to the Urge tool. */
  | "firstPlan"
  // Generic formats used by program days.
  | "reflect"
  | "pick"
  | "ruler";

export interface SessionText {
  n: number;
  title: string;
  lesson: string;
  exercise: string;
  reflection: string;
  saved: string;
}

export interface ModuleText {
  n: ModuleNumber;
  title: string;
  method?: string;
  goal?: string;
  intro: string;
  sessions: SessionText[];
  extra?: { title: string; lesson: string; exercise: string };
  applyDay: string;
  faith: string;
  graduation?: string;
  sourceNotes?: string;
  safetyNote?: string;
}

export interface BoosterText {
  month: number;
  title: string;
  exercise: string;
}

export interface SkillText {
  name: string;
  what: string;
  length: string;
  unlocks: string;
  evidence: string;
}

export interface GeneratedCourse {
  source: string;
  modules: ModuleText[];
  boosters: BoosterText[];
  skills: SkillText[];
  weeklyReview: string;
  practiceWeeks: string;
}
