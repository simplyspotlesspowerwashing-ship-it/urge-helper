"use client";
import { earn, type EarnKind } from "./light";
import { syncPartner } from "./partner-client";
import { withBase } from "@/lib/base";
/**
 * Every write the app makes. Each action keeps the adaptive rules and anonymous events in step.
 */
import type { ModuleNumber } from "@content/types";
import { PPCS6_CUTOFF } from "@content/ppcs6";
import { appDay, diffDays, nextMonday, type DayKey } from "./appday";
import {
  buildCalendar,
  completeUnit as completeUnitState,
  currentUnit,
  insertSlowdown,
  insertTargeted,
  isModuleComplete,
  isPausedOn,
  newCourseState,
  pause as pauseState,
  rebuildCalendar,
  resume as resumeState,
} from "./calendar";
import { confirmationMap } from "./counters";
import { relevantModule, shouldSlowDown, urgeCluster } from "./adaptive";
import { db, getMeta, getSettings, patchSettings, setMeta, updateMeta, requestPersistence } from "./db";
import { readSource, umamiTransport } from "./analytics";
import { ACTIVE_DAYS, dropRange, outcomeChange, track as trackEvent, type EventName, type EventProps } from "./events";
import { activeVariant, type Flags } from "./experiments";
import { generatePlan } from "./plan";
import { chestReward, shieldDaysToSpend, type ChestReward } from "./rewards";
import { hasProgram, LIGHT, sessionCount, sessionNumbers } from "@content/program";
import { isSuccess } from "./skills";
import type {
  AfternoonCheckin,
  EveningCheckin,
  IfThenPlan,
  Intake,
  MorningCheckin,
  Settings,
  SkillId,
  Slip,
  Track,
  UnitLog,
  UrgeReview,
  WeeklyCheckin,
} from "./types";

let flagsCache: Flags | null = null;
export async function loadFlags(): Promise<Flags | null> {
  if (flagsCache) return flagsCache;
  try {
    const res = await fetch(withBase("/flags.json"), { cache: "no-store" });
    if (res.ok) flagsCache = (await res.json()) as Flags;
  } catch {
    /* offline: no experiments */
  }
  return flagsCache;
}

export async function track<N extends EventName>(name: N, props: EventProps[N]): Promise<void> {
  const settings = await getSettings();
  if (settings.analytics !== true) return;
  const stored = (await getMeta("experiments")) ?? {};
  await trackEvent(name, props, { optedIn: true, variant: activeVariant(await loadFlags(), stored), transport: umamiTransport });
}

/* ---------------- Onboarding ---------------- */

export async function finishOnboarding(intake: Intake, opts: { dailyMinutes: 5 | 10 | 20; track: Track; escalation: Settings["escalation"]; discreet: boolean }): Promise<void> {
  const now = new Date();
  const plan = { ...generatePlan(intake, now, opts.dailyMinutes), track: opts.track };
  const today = appDay(now);
  const units = buildCalendar(plan.track, plan.moduleOrder, plan.weights);
  await db().transaction("rw", [db().meta, db().scores, db().plans], async () => {
    await setMeta("intake", intake);
    await setMeta("plan", plan);
    await setMeta("course", newCourseState(units, today));
    await setMeta("reasons", intake.reasons);
    await setMeta("valueCard", intake.valueCard);
    await db().scores.add({ kind: "intake", at: now.toISOString(), day: today, score: intake.ppcsScore, answers: intake.ppcs });
    await patchSettings({
      goal: intake.goal,
      limit: intake.limit ?? "",
      track: plan.track,
      dailyMinutes: opts.dailyMinutes,
      escalation: opts.escalation,
      discreet: opts.discreet,
      morningTime: plan.morningTime,
      eveningTime: plan.eveningTime,
      riskyReminder: !!plan.riskyWindow,
      riskyStart: plan.riskyWindow?.start ?? "22:00",
      riskyEnd: plan.riskyWindow?.end ?? "00:00",
    });
  });
  await requestPersistence();
  await track("intake_done", { track: plan.track, goal: intake.goal, source: readSource() });
}

/* ---------------- Check-ins ---------------- */

export async function saveMorning(c: Omit<MorningCheckin, "kind" | "at" | "day" | "id">, now = new Date()): Promise<number> {
  const day = appDay(now);
  const existing = await db().checkins.where({ kind: "morning", day }).first();
  const row: MorningCheckin = { kind: "morning", day, at: now.toISOString(), ...c };
  if (existing?.id) await db().checkins.update(existing.id, row);
  else await db().checkins.add(row);
  await afterActivity(now);
  await track("checkin_done", { kind: "morning" });
  return existing ? 0 : earnLight("checkin", now);
}

export async function saveAfternoon(c: Omit<AfternoonCheckin, "kind" | "at" | "day" | "id">, now = new Date()): Promise<number> {
  const day = appDay(now);
  const existing = await db().checkins.where({ kind: "afternoon", day }).first();
  const row: AfternoonCheckin = { kind: "afternoon", day, at: now.toISOString(), ...c };
  if (existing?.id) await db().checkins.update(existing.id, row);
  else await db().checkins.add(row);
  await afterActivity(now);
  await track("checkin_done", { kind: "afternoon" });
  return existing ? 0 : earnLight("checkin", now);
}

/** True when the evening's look back was written out, not just tapped through. */
export function reflected(c: Pick<EveningCheckin, "chain" | "clearReason" | "reframe">): boolean {
  const chain = c.chain ? Object.values(c.chain).filter((v) => v.trim()).length : 0;
  return chain >= 3 || !!c.clearReason?.trim() || !!c.reframe?.trim();
}

export async function saveEvening(c: Omit<EveningCheckin, "kind" | "at" | "id">, now = new Date()): Promise<number> {
  const existing = await db().checkins.where({ kind: "evening", day: c.day }).first();
  const row: EveningCheckin = { kind: "evening", at: now.toISOString(), ...c, backfilled: c.day !== appDay(now) };
  if (existing?.id) await db().checkins.update(existing.id, row);
  else await db().checkins.add(row);
  await afterActivity(now);
  await runAdaptive(now);
  await track("checkin_done", { kind: "evening" });
  if (c.change?.saved && c.change.ifText.trim() && c.change.thenText.trim())
    await savePlan({ ifText: c.change.ifText.trim(), thenText: c.change.thenText.trim(), source: "user", tags: [] }, now);
  // A late (backfilled) check-in still counts as honest logging, but only one per day earns.
  if (existing) return 0;
  return (await earnLight("checkin", now)) + (reflected(c) ? await earnLight("reflect", now) : 0);
}

/** One tap, as an urge happens: its strength, for the day's count and the evening check-in. */
export async function logUrge(strength: number, now = new Date()): Promise<void> {
  await updateMeta("urgeLogs", (l) => [...(l ?? []), { at: now.toISOString(), day: appDay(now), strength }]);
  await afterActivity(now);
}

export async function saveWeekly(c: Omit<WeeklyCheckin, "kind" | "at" | "day" | "id">, now = new Date()): Promise<void> {
  await db().checkins.add({ kind: "weekly", day: appDay(now), at: now.toISOString(), ...c });
  await afterActivity(now);
}

/* ---------------- Course ---------------- */

export async function markHalfDone(unitId: string): Promise<void> {
  await updateMeta("course", (c) => (c ? { ...c, halfDone: unitId } : (c as never)));
}

export async function completeUnit(unitId: string, log: Omit<UnitLog, "id" | "unitId" | "day" | "at">, now = new Date()): Promise<{ moduleDone: ModuleNumber | null; graduated: boolean }> {
  const day = appDay(now);
  let moduleDone: ModuleNumber | null = null;
  let graduated = false;
  let sessionInfo: { module: number; session: number } | null = null;
  await db().transaction("rw", [db().meta, db().unitLogs], async () => {
    const course = await getMeta("course");
    if (!course) return;
    const unit = currentUnit(course);
    if (!unit || unit.id !== unitId) return;
    const wasDone = unit.module ? isModuleComplete(course, unit.module) : true;
    const next = completeUnitState(course, unitId, day, now);
    await setMeta("course", next);
    await db().unitLogs.add({ unitId, day, at: now.toISOString(), ...log });
    if (unit.kind === "session" && unit.module) {
      sessionInfo = { module: unit.module, session: unit.sessions?.at(-1) ?? 1 };
      if (!wasDone && isModuleComplete(next, unit.module)) moduleDone = unit.module;
    }
    graduated = unit.kind === "graduation";
  });
  await afterActivity(now);
  if (sessionInfo) {
    const s = sessionInfo as { module: number; session: number };
    await track("session_done", { module: s.module, session: s.session, rating: log.rating ?? "none" });
  }
  if (moduleDone) await track("module_done", { module: moduleDone });
  return { moduleDone, graduated };
}

export async function setPaused(paused: boolean, now = new Date()): Promise<void> {
  const day = appDay(now);
  await updateMeta("course", (c) => (c ? (paused ? pauseState(c, day) : resumeState(c, day)) : (c as never)));
  await patchSettings({ paused });
}

export async function finishCatchUp(now = new Date()): Promise<void> {
  await updateMeta("course", (c) => (c ? { ...c, catchUpPending: false, reentryShownDay: appDay(now) } : (c as never)));
  await afterActivity(now);
}

export async function changePace(track: Track): Promise<void> {
  const plan = await getMeta("plan");
  const course = await getMeta("course");
  if (!plan || !course) return;
  const nextPlan = { ...plan, track };
  await setMeta("plan", nextPlan);
  await setMeta("course", rebuildCalendar(course, track, plan.moduleOrder, plan.weights));
  await patchSettings({ track });
}

export async function returnToModule(module: ModuleNumber, now = new Date()): Promise<void> {
  const day = appDay(now);
  await updateMeta("course", (c) => (c ? insertTargeted(c, module, day) : (c as never)));
  await updateMeta("maintenance", (m) => ({ offeredDay: day, lastBoosterMonth: m?.lastBoosterMonth ?? 0, returnModule: module }));
}

/** Runs after evening check-ins and slips: lapse-triggered review and slowdown, urge clustering. */
export async function runAdaptive(now = new Date()): Promise<{ slowed: boolean }> {
  const today = appDay(now);
  const course = await getMeta("course");
  if (!course || course.graduatedDay) return { slowed: false };
  const evenings = (await db().checkins.where("kind").equals("evening").toArray()) as EveningCheckin[];
  const slips = await db().slips.toArray();
  const map = confirmationMap({
    confirmations: evenings.map((e) => ({ day: e.day, lapse: e.lapse, enteredDay: appDay(new Date(e.at)) })),
    slipDays: slips.map((s) => s.day),
  });
  let slowed = false;
  if (shouldSlowDown(map, today, course.lastSlowdownDay)) {
    const recent = slips.filter((s) => diffDays(s.day, today) < 7);
    await setMeta("course", insertSlowdown(course, relevantModule(recent), today));
    slowed = true;
  }
  // Urges cluster at one time of day: that time becomes the default reminder.
  const settings = await getSettings();
  if (!settings.riskyManual) {
    const reviews = await db().reviews.toArray();
    const times = [...reviews.filter((r) => !r.practice).map((r) => new Date(r.at)), ...slips.map((s) => new Date(s.at))];
    const cluster = urgeCluster(times, now);
    if (cluster && (cluster.start !== settings.riskyStart || !settings.riskyReminder)) {
      await patchSettings({ riskyStart: cluster.start, riskyEnd: cluster.end, riskyReminder: true });
    }
  }
  return { slowed };
}

/* ---------------- Urge review, slips, skills ---------------- */

export async function saveReview(r: Omit<UrgeReview, "id" | "day" | "at">, now = new Date()): Promise<number> {
  const day = appDay(now);
  let id = 0;
  await db().transaction("rw", [db().reviews, db().skillUses], async () => {
    id = (await db().reviews.add({ ...r, day, at: now.toISOString() })) as number;
    if (!r.practice) {
      if (r.skill && r.rating2 != null) {
        await db().skillUses.add({ skill: r.skill, at: now.toISOString(), day, context: "review", success: isSuccess(r.rating1, r.rating2) });
      }
      if (r.skill2 && r.rating3 != null) {
        await db().skillUses.add({ skill: r.skill2, at: now.toISOString(), day, context: "review", success: isSuccess(r.rating2, r.rating3) });
      }
    } else if (r.skill) {
      await db().skillUses.add({ skill: r.skill, at: now.toISOString(), day, context: "practice", success: null });
    }
  });
  await afterActivity(now);
  if (!r.practice) {
    await track("review_done", {
      outcome: r.outcome === "help" ? "escalated" : r.outcome,
      skill: r.skill ?? "none",
      drop: dropRange(r.rating1, r.rating3 ?? r.rating2),
    });
    await runAdaptive(now);
  }
  return id;
}

/** Adds what set the urge off to a saved review (tapped on the win screen). */
export async function tagReview(id: number, trigger: string): Promise<void> {
  await db().reviews.update(id, { trigger });
}

export async function logPractice(skill: SkillId, context: "practice" | "session" = "practice", now = new Date()): Promise<void> {
  await db().skillUses.add({ skill, at: now.toISOString(), day: appDay(now), context, success: null });
  await afterActivity(now);
}

export async function saveSlip(s: Omit<Slip, "id" | "at" | "day">, now = new Date(), forDay?: DayKey): Promise<number> {
  // A slip logged from a backfilled evening belongs to that day, not today.
  const day = forDay && forDay <= appDay(now) ? forDay : appDay(now);
  const id = await db().slips.add({ ...s, day, at: now.toISOString() });
  // A slip also confirms the day's status as a lapse in the evening record.
  const ev = await db().checkins.where({ kind: "evening", day }).first();
  if (ev?.id) await db().checkins.update(ev.id, { lapse: true } as Partial<EveningCheckin>);
  await afterActivity(now);
  await runAdaptive(now);
  await track("slip_protocol_done", {});
  return id;
}

export async function savePlan(p: Omit<IfThenPlan, "id" | "createdAt">, now = new Date()): Promise<number> {
  return db().plans.add({ ...p, createdAt: now.toISOString() });
}

export async function updatePlan(id: number, patch: Partial<IfThenPlan>): Promise<void> {
  await db().plans.update(id, patch);
}

export async function deletePlan(id: number): Promise<void> {
  await db().plans.update(id, { archived: true });
}

/* ---------------- Scores ---------------- */

export async function saveScore(kind: "graduation" | "monthly", answers: number[], score: number, now = new Date()): Promise<void> {
  await db().scores.add({ kind, at: now.toISOString(), day: appDay(now), score, answers });
  const intake = await db().scores.where("kind").equals("intake").first();
  if (intake && kind === "graduation") await track("outcome", { change: outcomeChange(intake.score, score), when: "graduation" });
  if (intake && kind === "monthly") {
    const sent = await getMeta("eventsSent");
    const course = await getMeta("course");
    if (course?.graduatedDay && !sent?.month3) {
      const months = (now.getTime() - new Date(course.graduatedDay).getTime()) / (30 * 86400000);
      if (months >= 2.5) {
        await track("outcome", { change: outcomeChange(intake.score, score), when: "month3" });
        await setMeta("eventsSent", { activeDays: sent?.activeDays ?? [], installed: sent?.installed ?? false, month3: true });
      }
    }
  }
}

export function scoreBand(score: number): "below" | "at" {
  return score >= PPCS6_CUTOFF ? "at" : "below";
}

/* ---------------- Activity bookkeeping ---------------- */

async function afterActivity(now: Date): Promise<void> {
  void syncPartner();
  const intake = await getMeta("intake");
  if (!intake) return;
  const start = appDay(new Date(intake.completedAt));
  const sent = (await getMeta("eventsSent")) ?? { activeDays: [], installed: false, month3: false };
  const day = appDay(now);
  // App day number N (start = day 1). Activity on N−1..N+1 counts as active on day N.
  const n = diffDays(start, day) + 1;
  const due = ACTIVE_DAYS.filter((d) => !sent.activeDays.includes(d) && Math.abs(n - d) <= 1);
  if (due.length) {
    await setMeta("eventsSent", { ...sent, activeDays: [...sent.activeDays, ...due] });
    for (const d of due) await track("active_day", { day: d });
  }
}

export async function markInstalled(): Promise<void> {
  const sent = (await getMeta("eventsSent")) ?? { activeDays: [], installed: false, month3: false };
  if (sent.installed) return;
  await setMeta("eventsSent", { ...sent, installed: true });
  await track("installed", {});
}

export async function saveWeeklyAnswers(a: { helped: string; inTheWay: string; change: string }, now = new Date()): Promise<void> {
  const day = appDay(now);
  await updateMeta("weeklyAnswers", (prev) => [...(prev ?? []), { day, ...a, showOn: nextMonday(day) }]);
}

export async function deleteEverything(): Promise<void> {
  await db().delete();
  await db().open();
  try {
    localStorage.clear();
    sessionStorage.clear();
    if ("caches" in window) for (const k of await caches.keys()) await caches.delete(k);
  } catch {
    /* ignore */
  }
}

export type { DayKey };

/* ---------------- Rewards and program upkeep ---------------- */

/** Adds light for practice. Never subtracted. */
export async function awardLight(n: number, now = new Date()): Promise<number> {
  const day = appDay(now);
  let total = 0;
  await updateMeta("light", (l) => {
    const cur = l ?? { total: 0, days: {} };
    total = cur.total + n;
    return { ...cur, total, days: { ...cur.days, [day]: (cur.days[day] ?? 0) + n } };
  });
  return total;
}

/** Light for a real-world action, within its daily cap. Returns what was added (0 at the cap). */
export async function earnLight(kind: EarnKind, now = new Date()): Promise<number> {
  const day = appDay(now);
  let gained = 0;
  await updateMeta("light", (l) => {
    const r = earn(l, kind, day);
    gained = r.gained;
    return r.next;
  });
  return gained;
}

/** Marks the current mission done or not; the first time it's done earns light once. */
export async function setMissionDone(done: boolean, now = new Date()): Promise<boolean> {
  const m = await getMeta("mission");
  if (!m) return false;
  const reward = done && !m.rewarded;
  await setMeta("mission", { ...m, done, followedUp: true, rewarded: m.rewarded || reward });
  if (reward) await awardLight(LIGHT.mission, now);
  return reward;
}

/** "Not yet" on yesterday's mission: no penalty, just stop asking. */
export async function skipMissionFollowUp(): Promise<void> {
  await updateMeta("mission", (m) => (m ? { ...m, followedUp: true } : (m as never)));
}

/** Opens a weekly chest once: light, and a shield if there's room. */
export async function openChest(unitId: string, now = new Date()): Promise<ChestReward | null> {
  const opened = (await getMeta("chests")) ?? [];
  if (opened.includes(unitId)) return null;
  const shields = await getMeta("shields");
  const reward = chestReward(unitId, shields?.count ?? 0);
  await setMeta("chests", [...opened, unitId]);
  await awardLight(reward.light, now);
  if (reward.shield) await setMeta("shields", { count: (shields?.count ?? 0) + 1, used: shields?.used ?? [] });
  return reward;
}

/**
 * Runs when the app opens: refits a calendar saved under an older program layout, and lets
 * streak shields cover missed days.
 */
/** Raise to send every device back to Day 1 once on next open (used for the preview). */
export const PROGRAM_RESET = 2;

export async function maintainProgram(now = new Date()): Promise<void> {
  const today = appDay(now);
  const plan = await getMeta("plan");
  if (!plan) return;
  if (((await getMeta("programReset")) ?? 0) < PROGRAM_RESET) {
    await restartProgram(now);
    await setMeta("programReset", PROGRAM_RESET);
  }
  const course = await getMeta("course");
  if (!course) return;
  // Rebuild when the calendar no longer matches the written program: a session past the end
  // of a unit, or a unit whose written days aren't all on the calendar (Units 2 to 6 grew from
  // 5 short sessions to 7 full days).
  const onCalendar = new Set(course.units.flatMap((u) => (u.kind === "session" && u.module ? (u.sessions ?? []).map((s) => `${u.module}.${s}`) : [])));
  const stale =
    course.units.some(
      (u, i) => i >= course.position && u.kind === "session" && u.module && hasProgram(u.module) && (u.sessions ?? []).some((s) => s > sessionCount(u.module!)),
    ) ||
    plan.moduleOrder.some((m) => hasProgram(m) && sessionNumbers(m).some((n) => !onCalendar.has(`${m}.${n}`)));
  if (stale) await setMeta("course", rebuildCalendar(course, plan.track, plan.moduleOrder, plan.weights));

  const shields = await getMeta("shields");
  if (!shields?.count) return;
  const intake = await getMeta("intake");
  const start = intake ? appDay(new Date(intake.completedAt)) : today;
  const active = new Set<DayKey>();
  for (const c of await db().checkins.toArray()) active.add(appDay(new Date(c.at)));
  for (const l of await db().unitLogs.toArray()) active.add(l.day);
  for (const u of await db().skillUses.toArray()) active.add(u.day);
  for (const r of await db().reviews.toArray()) active.add(r.day);
  const used = new Set(shields.used);
  const c = (await getMeta("course"))!;
  const spend = shieldDaysToSpend(active, today, (d) => used.has(d) || isPausedOn(c, d), start, shields.count);
  if (spend.length) await setMeta("shields", { count: shields.count - spend.length, used: [...shields.used, ...spend] });
}

/** Starts the daily program over from Day 1. Check-ins, notes, light and logs are kept. */
export async function restartProgram(now = new Date()): Promise<void> {
  const plan = await getMeta("plan");
  if (!plan) return;
  await setMeta("course", newCourseState(buildCalendar(plan.track, plan.moduleOrder, plan.weights), appDay(now)));
  await db().meta.delete("mission");
  await setMeta("chests", []);
}

export async function setTester(on: boolean): Promise<void> {
  await setMeta("tester", on);
}

/** Journal: free-text entries kept with the rest of the device's data. */
export async function addJournal(text: string, mood: number | null, now = new Date()): Promise<void> {
  const t = text.trim();
  if (!t) return;
  const id = `${now.getTime().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
  await updateMeta("journal", (prev) => [...(prev ?? []), { id, at: now.toISOString(), day: appDay(now), text: t.slice(0, 5000), ...(mood ? { mood } : {}) }]);
  await afterActivity(now);
}

export async function deleteJournal(id: string): Promise<void> {
  await updateMeta("journal", (prev) => (prev ?? []).filter((e) => e.id !== id));
}

/** Signs a new commitment, starting today. Any active one moves to the past list. */
export async function signCommitment(c: Omit<import("./commitment").Commitment, "id" | "signedAt" | "start">, now = new Date()): Promise<void> {
  const prev = await getMeta("commitment");
  if (prev) await updateMeta("pastCommitments", (list) => [...(list ?? []), { ...prev, endedAt: prev.endedAt ?? now.toISOString() }]);
  await setMeta("commitment", {
    ...c,
    why: c.why.trim().slice(0, 300),
    ifSlip: c.ifSlip.trim().slice(0, 300),
    signature: c.signature.trim().slice(0, 60),
    id: `${now.getTime().toString(36)}`,
    signedAt: now.toISOString(),
    start: appDay(now),
  });
  await afterActivity(now);
}

/** Ends the commitment (early, or closing a finished one). */
export async function endCommitment(now = new Date()): Promise<void> {
  const prev = await getMeta("commitment");
  if (!prev) return;
  await updateMeta("pastCommitments", (list) => [...(list ?? []), { ...prev, endedAt: now.toISOString() }]);
  await setMeta("commitment", null);
}
