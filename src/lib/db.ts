/**
 * On-device storage (IndexedDB via Dexie). Nothing here ever leaves the device, except
 * through the user's own export.
 */
import Dexie, { type Table } from "dexie";
import type { SkillId } from "./types";
import type {
  Chain,
  Checkin,
  CourseState,
  IfThenPlan,
  Intake,
  Plan,
  ScoreRecord,
  Settings,
  SkillUse,
  Slip,
  UnitLog,
  UrgeReview,
} from "./types";
import type { DayKey } from "./appday";

export interface ThoughtRecord {
  at: string;
  situation: string;
  thought: string;
  before: number;
  answer: string;
  after: number;
  /** From the thinking-traps worksheet: which traps it fell into, and the evidence each way. */
  traps?: string[];
  evidenceFor?: string;
  evidenceAgainst?: string;
}

/** The user's own material, built across the course. */
export interface MetaShape {
  settings: Settings;
  intake: Intake;
  plan: Plan;
  course: CourseState;
  ageOk: { at: string };
  jobs: { all: string[]; top: string[] };
  grid: { keepGood: string[]; keepBad: string[]; changeGood: string[]; changeHard: string[] };
  values: { picked: string[]; ranked: string[] };
  valuesHistory: { at: string; ranked: string[] }[];
  gap: string;
  letter: { text: string; at: string; openedAt?: string };
  /** What the user does instead when they're bored (Day 2, the Plan page, or typed in "Stay with me"). */
  boredPicks: string[];
  lettersPast: { text: string; at: string }[];
  confidence: { score: number; whyNotLower: string; upOne: string; at: string }[];
  loops: { cue: string; routine: string; reward: string; at: string }[];
  triggers: string[];
  chains: (Chain & { at: string })[];
  topChains: Chain[];
  haltOn: boolean;
  checklist: Record<string, "done" | "skipped">;
  checklistReminded: boolean;
  roomRules: string[];
  curfew: string;
  appActions: { app: string; action: string }[];
  distractions: string[];
  energy: { before: number; after: number; at: string }[];
  contact: { name: string; phone: string; template: string };
  permission: { thought: string; answer: string }[];
  blewIt: string;
  /** Recall questions last answered wrong (keys from recallKey), so they come back at the next review. */
  reviewMissed: string[];
  compassion: string[];
  replacements: Record<string, string>;
  dailyReward: string;
  thoughtRecords: ThoughtRecord[];
  reframe: { harsh: string; rewrite: string };
  warningSigns: string[];
  balance: { ratings: Record<string, number>; area: string; action: string; at: string }[];
  rpNotes: Record<string, string>;
  /** Answers to program-day exercises, by session id (m1s3). */
  /** Written answers to "think it through" cards, by day and card ("m1s4c3"). Private, like the journal. */
  thinkNotes: Record<string, { text: string; at: string }>;
  /** Which made-up companion's answers to show first after a think card (content/companions.ts). */
  companion: string;
  /** Activity planner: things planned for a day, rated before and after. */
  activities: import("./worksheets").Activity[];
  /** Toughest-moments review: what they'd do differently, by day. */
  toughestNotes: Record<string, { text: string; at: string }>;
  /** The week planned out loud, one per week, with its look-back. */
  weekPlans: import("./week-plan").WeekPlan[];
  /** Urges logged in one tap as they happen. */
  urgeLogs: import("./urge-log").UrgeLog[];
  /** A letter written on a calm day, shown in the urge helper when an urge is 8 or more. */
  hardLetter: { parts: string[]; text: string; at: string };
  /** Each welcome-back catch-up: how things went and what got in the way. */
  reentries: { at: string; how: string; blockers: string[] }[];
  /** What the evening check-in is tied to ("When I plug my phone in at night"). */
  checkinCue: { cue: string; at: string };
  /** Monthly reviews. */
  monthReviews: { at: string; well: string; change: string; plan?: { ifText: string; thenText: string } }[];
  dayNotes: Record<string, { text?: string; picked?: string[]; score?: number; low?: string; up?: string; at: string }>;
  /** Notes from practice blocks after a program day (values in action, planned activities). */
  practiceNotes: { kind: string; text: string; detail?: string; at: string }[];
  /** The NFC coin paired with this device, and how often it has been tapped. */
  token: import("./token").TokenState;
  /** Today's real-world mission from the last session done. */
  mission: { id: string; day: DayKey; title: string; detail: string; done: boolean; rewarded?: boolean; followedUp?: boolean; outcome?: string };
  /** Light: points earned only by practicing (sessions, right answers, missions, weekly chests). Never taken away. */
  light: import("./light").LightState;
  /** Accountability partner link (partner-client.ts): the server id and this device's token. */
  partner: import("./partner-client").PartnerMeta;
  /** When the user last asked for a test notification (the service worker shows test text).*/
  pushTestAt: number;
  /** Risk-time check-ins answered, as app days (the last 60). They count as showing up. */
  pulses: DayKey[];
  /** A real reward the user chose, unlocked by light (light.ts). */
  reward: import("./light").RewardGoal;
  /** Streak shields: one earned per completed program week, at most 2; each covers one missed day. */
  shields: { count: number; used: DayKey[] };
  /** Weekly chests already opened, by unit id. */
  chests: string[];
  /** Tester mode: lifts the one-session-a-day lock. Turned on with /app/me?tester=1 on a local build only (src/lib/tester-url.ts); off unless turned on. The switch only shows in Settings while it's on. */
  tester: boolean;
  /** The last one-time program reset applied on this device (see PROGRAM_RESET in actions). */
  programReset: number;
  reasons: string[];
  valueCard: string;
  hiddenSkills: SkillId[];
  favoriteSkills: SkillId[];
  startingSkillOrder: SkillId[];
  weeklyAnswers: { day: DayKey; helped: string; inTheWay: string; change: string; showOn: DayKey }[];
  celebrated: { streak: number[]; clean: number[] };
  lastInsight: { day: DayKey; id: string } | null;
  maintenance: { offeredDay: DayKey | null; lastBoosterMonth: number; returnModule: number | null };
  experiments: Record<string, string>;
  eventsSent: { activeDays: number[]; installed: boolean; month3: boolean };
  reminderSync: { hash: string; at: string } | null;
  reminders: { list: { at: number; kind: string; day: DayKey; value?: number }[]; wording: string; valueWord: string; appName: string; sessionMinutes: number; urls: Record<string, string> };
  lastBackupPrompt: string | null;
  installDismissed: string | null;
  applyLog: { unitId: string; day: DayKey; note: string }[];
  boosterNotes: { month: number; text: string; at: string }[];
  /** The signed commitment (SPEC.md "Commitment"), and past ones. */
  commitment: import("./commitment").Commitment | null;
  pastCommitments: import("./commitment").Commitment[];
  /** The Day 7 and Day 30 "Is this helping?" question on Me: answered (sent) or dismissed. */
  checkpoints: Partial<Record<"7" | "30", { at: string; answer: "yes" | "somewhat" | "notyet" | null }>>;
  /** Journal entries, newest last. */
  journal: { id: string; at: string; day: DayKey; text: string; mood?: number }[];
}

export type MetaKey = keyof MetaShape;

interface MetaRow<K extends MetaKey = MetaKey> {
  key: K;
  value: MetaShape[K];
}

export class UrgeDB extends Dexie {
  meta!: Table<MetaRow, MetaKey>;
  checkins!: Table<Checkin, number>;
  reviews!: Table<UrgeReview, number>;
  skillUses!: Table<SkillUse, number>;
  slips!: Table<Slip, number>;
  plans!: Table<IfThenPlan, number>;
  scores!: Table<ScoreRecord, number>;
  unitLogs!: Table<UnitLog, number>;

  constructor(name = "helper") {
    super(name);
    this.version(1).stores({
      meta: "key",
      checkins: "++id, kind, day, [kind+day]",
      reviews: "++id, day, at",
      skillUses: "++id, skill, day",
      slips: "++id, day",
      plans: "++id, source, createdAt",
      scores: "++id, kind, day",
      unitLogs: "++id, unitId, day",
    });
  }
}

let _db: UrgeDB | null = null;
export function db(): UrgeDB {
  if (!_db) _db = new UrgeDB();
  return _db;
}
/** Tests swap in a fresh database. */
export function setDb(next: UrgeDB): void {
  _db = next;
}

export async function getMeta<K extends MetaKey>(key: K): Promise<MetaShape[K] | undefined> {
  const row = await db().meta.get(key);
  return row?.value as MetaShape[K] | undefined;
}

export async function setMeta<K extends MetaKey>(key: K, value: MetaShape[K]): Promise<void> {
  await db().meta.put({ key, value } as MetaRow);
}

export async function updateMeta<K extends MetaKey>(key: K, fn: (prev: MetaShape[K] | undefined) => MetaShape[K]): Promise<MetaShape[K]> {
  return db().transaction("rw", db().meta, async () => {
    const prev = await getMeta(key);
    const next = fn(prev);
    await setMeta(key, next);
    return next;
  });
}

export const TABLES = ["meta", "checkins", "reviews", "skillUses", "slips", "plans", "scores", "unitLogs"] as const;

export const DEFAULT_SETTINGS: Settings = {
  goal: "quit",
  limit: "",
  track: "standard",
  dailyMinutes: 10,
  paused: false,
  tone: "gentle",
  faith: false,
  escalation: "outside",
  skillOrder: "auto",
  manualOrder: [],
  moveLength: 20,
  morningTime: "08:00",
  eveningTime: "21:30",
  maintenanceFrequency: "default",
  riskyReminder: true,
  riskyStart: "22:00",
  riskyEnd: "00:00",
  riskyManual: false,
  wording: "neutral",
  discreet: true,
  pin: null,
  quickHide: false,
  shakeToHide: false,
  partner: null,
  theme: "system",
  textSize: "default",
  reduceMotion: "device",
  analytics: null,
  backupReminder: "monthly",
  sounds: false,
  notifications: false,
  boosterDay: 1,
  milestoneNotifications: true,
  keepPartnerInMaintenance: true,
};

export async function getSettings(): Promise<Settings> {
  const s = await getMeta("settings");
  return { ...DEFAULT_SETTINGS, ...(s ?? {}) };
}

export async function patchSettings(patch: Partial<Settings>): Promise<Settings> {
  return updateMeta("settings", (prev) => ({ ...DEFAULT_SETTINGS, ...(prev ?? {}), ...patch }));
}

/** Ask the browser not to evict our data (SPEC.md fix for Safari's 7-day erase). */
export async function requestPersistence(): Promise<boolean> {
  try {
    if (typeof navigator !== "undefined" && navigator.storage?.persist) {
      if (await navigator.storage.persisted()) return true;
      return await navigator.storage.persist();
    }
  } catch {
    /* not supported */
  }
  return false;
}
