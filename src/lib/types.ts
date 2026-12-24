import type { ModuleNumber } from "@content/types";
import type { EscalationId } from "@content/lists";
import type { DayKey } from "./appday";

export type Track = "light" | "standard" | "intensive";
export type Goal = "quit" | "cutback";
export type SkillId =
  | "move"
  | "boxBreathing"
  | "delay"
  | "valuesCard"
  | "ifThen"
  | "reachOut"
  | "changeScene"
  | "thoughtCheck"
  | "selfCompassion"
  | "bodyScan";

export interface RiskMap {
  times: string[];
  places: string[];
  moods: string[];
  devices: string[];
  situations: string[];
}

export interface Intake {
  completedAt: string;
  ppcs: number[];
  ppcsScore: number;
  frequency: string;
  duration: string;
  attempts: string;
  longestStreak: string;
  valuesConflict: number; // 1–5
  lossOfControl: number; // 1–5
  goal: Goal;
  limit?: string;
  risk: RiskMap;
  reasons: string[];
  valueCard: string;
}

export interface PlanWeights {
  valueConflict: boolean;
  lossOfControl: boolean;
  nightBedroom: boolean;
  stressMood: boolean;
}

export interface Plan {
  track: Track;
  dailyMinutes: 5 | 10 | 20;
  moduleOrder: ModuleNumber[];
  weights: PlanWeights;
  focusAreas: string[];
  atRisk: boolean;
  severeDistress: boolean;
  morningTime: string;
  eveningTime: string;
  riskyWindow: { start: string; end: string } | null;
  createdAt: string;
}

export type UnitKind = "session" | "apply" | "review" | "practice" | "targeted" | "graduation";

export interface Unit {
  id: string;
  kind: UnitKind;
  module: ModuleNumber | null;
  /** Session numbers shown in this unit; two when the Light track merges sessions. */
  sessions?: number[];
  /** Light track: the weekly review folds into this module's first session. */
  foldedReview?: boolean;
  /** Practice day number (1–5) in a practice week, or the extra-practice label. */
  practiceDay?: number;
  practiceLabel?: string;
  /** Why this unit was added after the plan was made. */
  reason?: "lapses" | "return" | "profile";
}

export interface CourseState {
  startedDay: DayKey;
  units: Unit[];
  position: number;
  completed: Record<string, { day: DayKey; at: string }>;
  /** Days on which units were completed, newest last. */
  unitDays: DayKey[];
  /** 5-minute plan: the first half of this unit is done. */
  halfDone?: string | null;
  pauses: { from: DayKey; to: DayKey | null }[];
  catchUpPending: boolean;
  lastSlowdownDay: DayKey | null;
  graduatedDay: DayKey | null;
  reentryShownDay: DayKey | null;
}

export interface Settings {
  goal: Goal;
  limit: string;
  track: Track;
  dailyMinutes: 5 | 10 | 20;
  paused: boolean;
  tone: "gentle" | "direct";
  faith: boolean;
  escalation: EscalationId;
  skillOrder: "auto" | "manual";
  manualOrder: SkillId[];
  moveLength: 20 | 60 | 0;
  morningTime: string;
  eveningTime: string;
  maintenanceFrequency: "default" | "daily" | "3x" | "weekly";
  riskyReminder: boolean;
  riskyStart: string;
  riskyEnd: string;
  riskyManual: boolean;
  wording: "neutral" | "personal";
  discreet: boolean;
  pin: { hash: string; salt: string } | null;
  quickHide: boolean;
  shakeToHide: boolean;
  partner: { name: string; shareLapses: boolean } | null;
  theme: "system" | "dark" | "light";
  textSize: "default" | "large" | "xl";
  reduceMotion: "device" | "on" | "off";
  analytics: boolean | null;
  backupReminder: "monthly" | "off";
  sounds: boolean;
  notifications: boolean;
  boosterDay: number;
  milestoneNotifications: boolean;
  keepPartnerInMaintenance: boolean;
}

export interface MorningCheckin {
  id?: number;
  kind: "morning";
  day: DayKey;
  at: string;
  mood: number; // 1–5
  sleep: "under6" | "6to8" | "over8";
  risk: "low" | "medium" | "high";
  planId: number | null;
  /** When and where the riskiest moment is likely, in their words ("Tonight, in bed with my phone"). */
  riskMoment?: string;
  /** Their own if-then for that moment, written or edited this morning. */
  ifText?: string;
  thenText?: string;
  /** How likely a slip feels today, 0 to 10. The evening comes back to it. */
  forecast?: number;
}

/** The quick midday pulse: how strong the pull is, and whether tonight's plan still stands. */
export interface AfternoonCheckin {
  id?: number;
  kind: "afternoon";
  day: DayKey;
  at: string;
  pull: "calm" | "some" | "strong";
  /** Kept the morning's plan, changed it, or had none. */
  plan: "keep" | "changed" | "none";
  /** The new "then", when they changed it. */
  thenText?: string;
}

export interface EveningCheckin {
  id?: number;
  kind: "evening";
  day: DayKey;
  at: string;
  lapse: boolean;
  urges: "0" | "1-2" | "3+";
  strongest: number | null; // 1–10
  triggers: string[];
  halt: string[];
  win: string;
  applyDone?: boolean;
  applyNote?: string;
  backfilled?: boolean;
  /** Overall mood that day, 1 to 5 (the daily diary's mood line). */
  mood?: number;
  /** On a slip day: how many times. With the goal, this is the diary's "actual" against the target. */
  uses?: number;
  /** How the morning's if-then went. */
  planResult?: "worked" | "partly" | "no" | "none";
  /** The day's hardest moment, step by step (a CBT chain): what happened, thought, feeling, what they did, what followed. */
  chain?: { situation: string; thought: string; feeling: string; action: string; after: string };
  /** What they'd tell a friend who had that thought. */
  reframe?: string;
  /** On a day without urges: what kept it clear. */
  clearReason?: string;
  /** Skills or moves that helped today. */
  helped?: string[];
  /** Saved from the one-minute check-in (a minimum day). */
  minimum?: boolean;
  /** The minimum day's one thing for tomorrow. */
  tomorrow?: string;
  /** One change for tomorrow, as an if-then. */
  change?: { ifText: string; thenText: string; saved: boolean };
}

export interface WeeklyCheckin {
  id?: number;
  kind: "weekly";
  day: DayKey;
  at: string;
  lapses: number;
  strongest: number | null;
  stress: number; // 1–5
  sleep: "under6" | "6to8" | "over8";
  mood: number; // 1–5
  win: string;
}

export type Checkin = MorningCheckin | AfternoonCheckin | EveningCheckin | WeeklyCheckin;

export interface UrgeReview {
  id?: number;
  day: DayKey;
  at: string;
  practice: boolean;
  rating1: number | null;
  rating2: number | null;
  rating3: number | null;
  skill: SkillId | null;
  skill2: SkillId | null;
  outcome: "win" | "escalated" | "help" | "left";
  exitTap?: "passed" | "notnow" | "didnthelp" | null;
  /** Which main step: getting up and moving, or the memory grid. */
  path?: "move" | "game";
  /** The extra step picked when the urge was still strong. */
  extra?: "move" | "game" | "future" | "place" | "wait" | "reach";
  /** What set it off, tapped at the end (optional). */
  trigger?: string;
}

export interface SkillUse {
  id?: number;
  skill: SkillId;
  at: string;
  day: DayKey;
  context: "review" | "practice" | "session";
  success: boolean | null;
}

export interface Slip {
  id?: number;
  day: DayKey;
  at: string;
  time: string;
  place: string;
  mood: string;
  halt: string[];
  device: string;
  before: string;
  missing: string;
  planId: number | null;
  /** What happened, in their own words. */
  story?: string;
  /** "I chose to do it": the thought that tipped it, and what they hoped it would give them. */
  thought?: string;
  wanted?: string;
  /** What was missing, in their own words. */
  missingNote?: string;
}

export interface IfThenPlan {
  id?: number;
  ifText: string;
  thenText: string;
  source: "course" | "slip" | "future" | "extra" | "user";
  tags: string[];
  createdAt: string;
  archived?: boolean;
}

export interface ScoreRecord {
  id?: number;
  kind: "intake" | "graduation" | "monthly";
  at: string;
  day: DayKey;
  score: number;
  answers: number[];
}

export interface UnitLog {
  id?: number;
  unitId: string;
  day: DayKey;
  at: string;
  rating: "useful" | "somewhat" | "not" | null;
  reflection: string;
  faith: string;
}

export interface Chain {
  name: string;
  steps: { trigger: string; thought: string; feeling: string; choices: string; act: string; after: string };
  weakLink: keyof Chain["steps"] | "";
}
