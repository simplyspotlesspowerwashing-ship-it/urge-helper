/**
 * Derived state: everything screens show is computed here from the raw tables, the same
 * way every time.
 */
import type { ModuleNumber } from "@content/types";
import { addDays, appDay, diffDays, nextMonday, type DayKey } from "./appday";
import { currentUnit, canStartNext, isPaused, isPausedOn, isModuleComplete, moduleOrderOf } from "./calendar";
import { confirmationMap, currentRun, practiceStreak, totalCleanDays } from "./counters";
import { daysAway, earlyFinishEligible, REENTRY_AFTER } from "./adaptive";
import { urgeTrend, type Trend } from "./trends";
import { completedSessionKeys, isUnlocked, rankSkills, skillStats, type SkillStats } from "./skills";
import type { MetaShape } from "./db";
import { yesterdayOpen } from "./checkin-window";
import type {
  Checkin,
  CourseState,
  AfternoonCheckin,
  EveningCheckin,
  IfThenPlan,
  MorningCheckin,
  ScoreRecord,
  Settings,
  SkillId,
  SkillUse,
  Slip,
  Unit,
  UnitLog,
  UrgeReview,
  WeeklyCheckin,
} from "./types";

export interface Raw {
  meta: Partial<MetaShape>;
  settings: Settings;
  checkins: Checkin[];
  reviews: UrgeReview[];
  skillUses: SkillUse[];
  slips: Slip[];
  plans: IfThenPlan[];
  scores: ScoreRecord[];
  unitLogs: UnitLog[];
}

export type Phase = "new" | "course" | "maintenance";

export interface Derived {
  today: DayKey;
  start: DayKey;
  phase: Phase;
  map: Map<DayKey, boolean>;
  activeDays: Set<DayKey>;
  totalClean: number;
  run: number;
  streak: number;
  trend: Trend;
  mornings: MorningCheckin[];
  afternoons: AfternoonCheckin[];
  evenings: EveningCheckin[];
  weeklies: WeeklyCheckin[];
  morningToday: MorningCheckin | null;
  afternoonToday: AfternoonCheckin | null;
  eveningToday: EveningCheckin | null;
  course: CourseState | null;
  unit: Unit | null;
  canStart: boolean;
  /** Tester mode lifts the one-a-day lock. */
  tester: boolean;
  light: number;
  shields: number;
  earlyFinish: boolean;
  paused: boolean;
  away: number;
  needsReentry: boolean;
  doneSessions: Set<string>;
  stats: Record<SkillId, SkillStats>;
  unlocked: (id: SkillId) => boolean;
  ranked: SkillId[];
  practiceDays: number;
  urgesRidden: number;
  completedModules: ModuleNumber[];
  backfillDays: DayKey[];
  mondayNote: string | null;
}

export function timeBucket(d: Date): "Morning" | "Afternoon" | "Evening" | "Late night" {
  const h = d.getHours();
  if (h >= 4 && h < 12) return "Morning";
  if (h >= 12 && h < 17) return "Afternoon";
  if (h >= 17 && h < 22) return "Evening";
  return "Late night";
}

/** The if-then plan that best matches a time and situation. */
export function matchPlan(plans: IfThenPlan[], when: Date, extraTags: string[] = []): IfThenPlan | null {
  const live = plans.filter((p) => !p.archived);
  if (!live.length) return null;
  const tags = new Set([timeBucket(when), ...extraTags].map((t) => t.toLowerCase()));
  let best: IfThenPlan | null = null;
  let bestScore = -1;
  for (const p of live) {
    const score = p.tags.filter((t) => tags.has(t.toLowerCase())).length * 10 + new Date(p.createdAt).getTime() / 1e13;
    if (score > bestScore) {
      best = p;
      bestScore = score;
    }
  }
  return best;
}

export function derive(raw: Raw, now: Date = new Date()): Derived {
  const today = appDay(now);
  // The static preview opens every day by default so the whole course can be skimmed; the switch in Settings still turns it off.
  const tester = raw.meta.tester ?? process.env.NEXT_PUBLIC_PREVIEW_TESTER === "1";
  const intake = raw.meta.intake;
  const start = intake ? appDay(new Date(intake.completedAt)) : today;
  const course = raw.meta.course ?? null;

  const mornings = raw.checkins.filter((c): c is MorningCheckin => c.kind === "morning");
  const evenings = raw.checkins.filter((c): c is EveningCheckin => c.kind === "evening");
  const afternoons = raw.checkins.filter((c): c is AfternoonCheckin => c.kind === "afternoon");
  const weeklies = raw.checkins.filter((c): c is WeeklyCheckin => c.kind === "weekly");

  const map = confirmationMap({
    confirmations: evenings.map((e) => ({ day: e.day, lapse: e.lapse, enteredDay: appDay(new Date(e.at)) })),
    slipDays: raw.slips.map((s) => s.day),
  });

  const activeDays = new Set<DayKey>();
  for (const c of raw.checkins) activeDays.add(appDay(new Date(c.at)));
  for (const l of raw.unitLogs) activeDays.add(l.day);
  for (const u of raw.skillUses) activeDays.add(u.day);
  for (const r of raw.reviews) activeDays.add(r.day);

  const paused = course ? isPaused(course) : false;
  // Days covered by a streak shield count like paused days: they neither add to nor break the streak.
  const shielded = new Set(raw.meta.shields?.used ?? []);
  const pausedOn = (d: DayKey) => shielded.has(d) || (course ? isPausedOn(course, d) : false);
  const trend = urgeTrend(evenings, today);
  const doneSessions = completedSessionKeys(course);
  const stats = skillStats(raw.skillUses);
  const unlocked = (id: SkillId) => isUnlocked(id, course, doneSessions);
  const hidden = raw.meta.hiddenSkills ?? [];
  const ranked = rankSkills({
    stats,
    unlocked,
    startingOrder: raw.meta.startingSkillOrder ?? [],
    manual: raw.settings.skillOrder === "manual" ? raw.settings.manualOrder : null,
    hidden,
  });

  const earlyFinish = earlyFinishEligible(map, today, trend);
  const away = intake ? daysAway(activeDays, today, start) : 0;
  const phase: Phase = !intake || !course ? "new" : course.graduatedDay ? "maintenance" : "course";

  const backfillDays: DayKey[] = [];
  // Last night's evening check-in stays open until noon (src/lib/checkin-window.ts).
  const yesterday = addDays(today, -1);
  if (yesterdayOpen(now) && diffDays(start, yesterday) >= 0 && !map.has(yesterday)) backfillDays.push(yesterday);

  const lastWeekly = [...(raw.meta.weeklyAnswers ?? [])].reverse().find((w) => w.showOn === today);

  return {
    today,
    start,
    phase,
    map,
    activeDays,
    totalClean: totalCleanDays(map),
    run: currentRun(start, today, map),
    streak: practiceStreak(activeDays, today, pausedOn, start),
    trend,
    mornings,
    afternoons,
    evenings,
    weeklies,
    morningToday: mornings.find((m) => m.day === today) ?? null,
    afternoonToday: afternoons.find((a) => a.day === today) ?? null,
    eveningToday: evenings.find((e) => e.day === today) ?? null,
    course,
    unit: course ? currentUnit(course) : null,
    canStart: course ? canStartNext(course, today, earlyFinish) || (tester && !!currentUnit(course) && !paused && !course.graduatedDay) : false,
    tester,
    light: raw.meta.light?.total ?? 0,
    shields: raw.meta.shields?.count ?? 0,
    earlyFinish,
    paused,
    away,
    needsReentry: phase !== "new" && !paused && away >= REENTRY_AFTER && course?.reentryShownDay !== today,
    doneSessions,
    stats,
    unlocked,
    ranked,
    practiceDays: activeDays.size,
    urgesRidden: raw.reviews.filter((r) => !r.practice && r.outcome === "win").length,
    completedModules: course ? moduleOrderOf(course).filter((m) => isModuleComplete(course, m)) : [],
    backfillDays,
    mondayNote: lastWeekly?.change || null,
  };
}

export { nextMonday };
