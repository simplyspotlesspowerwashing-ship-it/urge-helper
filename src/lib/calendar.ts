/**
 * Course calendar by track. SPEC.md "Course calendar by track" and "Adaptive rules".
 * The calendar is an ordered list of units. One unit is done per app day; missed days
 * never mark anything missed: the course waits (SPEC.md re-entry and pause rules).
 */
import type { ModuleNumber } from "@content/types";
import { PLACES } from "@content/course";
import { INTRO_ID, hasProgram, sessionNumbers as programSessions } from "@content/program";
import { addDays, diffDays, type DayKey } from "./appday";
import type { CourseState, PlanWeights, Track, Unit } from "./types";

const PRACTICE_WEEK_AFTER: ModuleNumber[] = [2, 3, 4, 5];
const LIGHT_MERGED: ModuleNumber[] = [1, 5, 6];

function moduleUnits(m: ModuleNumber, track: Track, w: PlanWeights, isFirst: boolean): Unit[] {
  const units: Unit[] = [];
  // Units written as full daily sessions: one session a day, reviews built in (days 7 and 15).
  if (hasProgram(m)) {
    // The introduction comes first, done on the same day as Day 1.
    if (m === 1) units.push({ id: INTRO_ID, kind: "session", module: 1, sessions: [0] });
    for (const n of programSessions(m)) units.push({ id: `m${m}-s${n}`, kind: "session", module: m, sessions: [n] });
    // Profile additions still apply. Guilt and shame are a full day of Unit 5 now, so the old
    // extra session for value conflict isn't added; the weekly review day replaces apply/review.
    if (m === 4 && w.stressMood) {
      units.push({ id: "m4-x1", kind: "practice", module: 4, practiceDay: 1, practiceLabel: "Coping practice", reason: "profile" });
      units.push({ id: "m4-x2", kind: "practice", module: 4, practiceDay: 2, practiceLabel: "Coping practice", reason: "profile" });
    }
    if ((m === 3 || m === 4) && w.lossOfControl) {
      units.push({ id: `m${m}-x3`, kind: "practice", module: m, practiceDay: 3, practiceLabel: "Extra practice", reason: "profile" });
    }
    return units;
  }
  const merged = track === "light" && LIGHT_MERGED.includes(m);
  const sessionNumbers: number[][] = merged ? [[1, 2], [3], [4], [5]] : [[1], [2], [3], [4], [5]];
  sessionNumbers.forEach((sessions, i) => {
    units.push({
      id: `m${m}-s${sessions.join("+")}`,
      kind: "session",
      module: m,
      sessions,
      foldedReview: track === "light" && i === 0 && !isFirst ? true : undefined,
    });
  });
  // Profile additions (SPEC.md "How the plan is built" and Module 5 extra session).
  if (m === 5 && w.valueConflict) {
    units.push({ id: "m5-s6", kind: "session", module: 5, sessions: [6], reason: "profile" });
  }
  if (m === 4 && w.stressMood) {
    units.push({ id: "m4-x1", kind: "practice", module: 4, practiceDay: 1, practiceLabel: "Coping practice", reason: "profile" });
    units.push({ id: "m4-x2", kind: "practice", module: 4, practiceDay: 2, practiceLabel: "Coping practice", reason: "profile" });
  }
  if ((m === 3 || m === 4) && w.lossOfControl) {
    units.push({ id: `m${m}-x3`, kind: "practice", module: m, practiceDay: 3, practiceLabel: "Extra practice", reason: "profile" });
  }
  if (track !== "light") {
    units.push({ id: `m${m}-apply`, kind: "apply", module: m });
    if (m !== 6) units.push({ id: `m${m}-review`, kind: "review", module: m });
  }
  return units;
}

function practiceWeek(m: ModuleNumber, prefix: string, reason?: Unit["reason"]): Unit[] {
  const units: Unit[] = [];
  for (let d = 1; d <= 5; d++) units.push({ id: `${prefix}-pw${d}`, kind: "practice", module: m, practiceDay: d, reason });
  units.push({ id: `${prefix}-pw-apply`, kind: "apply", module: m, reason });
  units.push({ id: `${prefix}-pw-review`, kind: "review", module: m, reason });
  return units;
}

export function buildCalendar(track: Track, order: ModuleNumber[], w: PlanWeights): Unit[] {
  const units: Unit[] = [];
  order.forEach((m, i) => {
    units.push(...moduleUnits(m, track, w, i === 0));
    if (track === "intensive" && PRACTICE_WEEK_AFTER.includes(m)) units.push(...practiceWeek(m, `m${m}`));
  });
  units.push({ id: "graduation", kind: "graduation", module: 6 });
  return units;
}

export function newCourseState(units: Unit[], startedDay: DayKey): CourseState {
  return {
    startedDay,
    units,
    position: 0,
    completed: {},
    unitDays: [],
    halfDone: null,
    pauses: [],
    catchUpPending: false,
    lastSlowdownDay: null,
    graduatedDay: null,
    reentryShownDay: null,
  };
}

/** Rebuild the calendar after a pace change, keeping everything already done. */
export function rebuildCalendar(state: CourseState, track: Track, order: ModuleNumber[], w: PlanWeights): CourseState {
  const fresh = buildCalendar(track, order, w);
  const doneIds = new Set(Object.keys(state.completed));
  const doneUnits = state.units.filter((u) => doneIds.has(u.id));
  const doneSessions = new Set(doneUnits.flatMap((u) => (u.kind === "session" ? (u.sessions ?? []).map((s) => `${u.module}.${s}`) : [])));
  const remaining = fresh.filter((u) => {
    if (doneIds.has(u.id)) return false;
    // Someone already past the start doesn't get the introduction inserted mid-course.
    if (isIntro(u) && doneUnits.length) return false;
    if (u.kind === "session") return !(u.sessions ?? []).every((s) => doneSessions.has(`${u.module}.${s}`));
    return true;
  });
  // A merged Light unit can be partly done after switching tracks; split out what's left.
  const fixed = remaining.map((u) =>
    u.kind === "session" && u.sessions && u.sessions.length > 1
      ? { ...u, sessions: u.sessions.filter((s) => !doneSessions.has(`${u.module}.${s}`)) }
      : u,
  );
  // Apply days and reviews of modules already finished stay behind.
  const finishedModules = new Set<number>();
  for (const m of [1, 2, 3, 4, 5, 6] as ModuleNumber[]) {
    if (programSessions(m).every((s) => doneSessions.has(`${m}.${s}`))) finishedModules.add(m);
  }
  const lastDoneModule = doneUnits.length ? doneUnits[doneUnits.length - 1].module : null;
  const kept = fixed.filter(
    (u) => !(u.module && finishedModules.has(u.module) && u.module !== lastDoneModule && (u.kind === "apply" || u.kind === "review" || u.kind === "practice")),
  );
  return { ...state, units: [...doneUnits, ...kept], position: doneUnits.length };
}

export function currentUnit(state: CourseState): Unit | null {
  return state.units[state.position] ?? null;
}

export function isPausedOn(state: CourseState, day: DayKey): boolean {
  return state.pauses.some((p) => diffDays(p.from, day) >= 0 && (p.to === null || diffDays(day, p.to) > 0));
}

export function isPaused(state: CourseState): boolean {
  return state.pauses.some((p) => p.to === null);
}

export function pause(state: CourseState, day: DayKey): CourseState {
  if (isPaused(state)) return state;
  return { ...state, pauses: [...state.pauses, { from: day, to: null }] };
}

/** Resuming starts with a 2-minute catch-up, not the missed sessions. */
export function resume(state: CourseState, day: DayKey): CourseState {
  if (!isPaused(state)) return state;
  return {
    ...state,
    pauses: state.pauses.map((p) => (p.to === null ? { ...p, to: day } : p)),
    catchUpPending: true,
  };
}

export function lastUnitDay(state: CourseState): DayKey | null {
  return state.unitDays.length ? state.unitDays[state.unitDays.length - 1] : null;
}

/**
 * One full session a day. Spacing practice over days is what the daily-program trials used
 * (Hands-off over six weeks; Smoke Free's daily missions), and it keeps the program from
 * being finished in a few sittings.
 */
export const DAILY_LEVELS = 1;

/** The introduction is done on the same day as Day 1, so it doesn't count toward the limit. */
export function isIntro(u: Pick<Unit, "id">): boolean {
  return u.id === INTRO_ID;
}

export function levelsDoneOn(state: CourseState, day: DayKey): number {
  const intro = state.completed[INTRO_ID]?.day === day ? 1 : 0;
  return state.unitDays.filter((d) => d === day).length - intro;
}

/**
 * Whether the next unit can be started today: up to DAILY_LEVELS a day, so practice still spreads
 * over several days. An earned early finish lifts the limit inside the same module.
 */
export function canStartNext(state: CourseState, today: DayKey, earlyFinish = false): boolean {
  const unit = currentUnit(state);
  if (!unit || isPaused(state)) return false;
  // After graduation, only a return-offer review can be in the queue.
  if (state.graduatedDay && unit.kind !== "targeted") return false;
  if (state.halfDone === unit.id) return true;
  if (levelsDoneOn(state, today) < DAILY_LEVELS) return true;
  if (!earlyFinish) return false;
  // Daily-program days stay one a day: the spacing is part of the method.
  if (unit.module && hasProgram(unit.module)) return false;
  const prev = state.units[state.position - 1];
  return !!prev && prev.module === unit.module && unit.kind !== "graduation";
}

export function completeUnit(state: CourseState, unitId: string, day: DayKey, now: Date = new Date()): CourseState {
  const unit = currentUnit(state);
  if (!unit || unit.id !== unitId) return state;
  return {
    ...state,
    completed: { ...state.completed, [unitId]: { day, at: now.toISOString() } },
    unitDays: [...state.unitDays, day],
    position: state.position + 1,
    halfDone: null,
    graduatedDay: unit.kind === "graduation" ? day : state.graduatedDay,
  };
}

/** Lapse-triggered slowdown: a targeted review now, and one more week on that module. */
export function insertSlowdown(state: CourseState, module: ModuleNumber, day: DayKey, reason: "lapses" | "return" = "lapses"): CourseState {
  const prefix = `t${day.replace(/-/g, "")}m${module}`;
  if (state.units.some((u) => u.id.startsWith(prefix))) return state;
  const block: Unit[] = [{ id: `${prefix}-review`, kind: "targeted", module, reason }, ...practiceWeek(module, prefix, reason).slice(1)];
  const units = [...state.units.slice(0, state.position), ...block, ...state.units.slice(state.position)];
  return { ...state, units, lastSlowdownDay: day };
}

/** A single targeted module review (maintenance return offer). */
export function insertTargeted(state: CourseState, module: ModuleNumber, day: DayKey): CourseState {
  const id = `r${day.replace(/-/g, "")}m${module}`;
  if (state.units.some((u) => u.id === id)) return state;
  const unit: Unit = { id, kind: "targeted", module, reason: "return" };
  const units = [...state.units.slice(0, state.position), unit, ...state.units.slice(state.position)];
  return { ...state, units };
}

export function moduleSessionUnits(state: CourseState, m: ModuleNumber): Unit[] {
  return state.units.filter((u) => u.module === m && u.kind === "session" && u.reason !== "profile");
}

/** Module completion: all of its sessions done (apply day and weekly review optional). */
export function isModuleComplete(state: CourseState, m: ModuleNumber): boolean {
  const s = moduleSessionUnits(state, m);
  return s.length > 0 && s.every((u) => !!state.completed[u.id]);
}

export function moduleOrderOf(state: CourseState): ModuleNumber[] {
  const seen: ModuleNumber[] = [];
  for (const u of state.units) if (u.kind === "session" && u.module && !seen.includes(u.module)) seen.push(u.module);
  return seen;
}

export function currentModule(state: CourseState): ModuleNumber | null {
  const u = currentUnit(state);
  if (u?.module) return u.module;
  return state.graduatedDay ? 6 : null;
}

/** "2 sessions to the Harbor": the next close finish line. */
export function nextFinishLine(state: CourseState): { count: number; label: string } | null {
  if (state.graduatedDay) return null;
  const order = moduleOrderOf(state);
  const m = currentModule(state);
  if (!m) return null;
  const remaining = state.units.slice(state.position).filter((u) => u.module === m && u.kind === "session" && !isIntro(u)).length;
  const idx = order.indexOf(m);
  if (remaining === 0) {
    const left = state.units.length - state.position;
    return { count: left, label: left === 1 ? "graduation" : "the next place" };
  }
  const next = order[idx + 1];
  const label = next ? PLACES[next].place.replace(/^The /, "the ") : "graduation";
  return { count: remaining, label };
}

export function unitTitle(u: Unit, getTitle: (m: ModuleNumber, n: number) => string): string {
  switch (u.kind) {
    case "session":
      return (u.sessions ?? []).map((s) => getTitle(u.module as ModuleNumber, s)).join(" · ");
    case "apply":
      return "Apply day";
    case "review":
      return "Weekly review";
    case "practice":
      return u.practiceLabel ?? `Practice day ${u.practiceDay}`;
    case "targeted":
      return "Unit review";
    case "graduation":
      return "Graduation";
  }
}

/** Planned calendar date of each remaining unit, starting from today (for the course map). */
export function projectedDays(state: CourseState, today: DayKey): DayKey[] {
  const out: DayKey[] = [];
  // At one level a day (the slowest pace), counting what's already done today.
  const startOffset = levelsDoneOn(state, today) >= DAILY_LEVELS ? 1 : 0;
  let k = startOffset;
  for (let i = state.position; i < state.units.length; i++) {
    out.push(addDays(today, k));
    // The introduction shares its day with Day 1.
    if (!isIntro(state.units[i])) k++;
  }
  return out;
}
