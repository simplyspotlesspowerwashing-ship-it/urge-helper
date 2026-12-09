import { describe, expect, it } from "vitest";
import {
  buildCalendar,
  canStartNext,
  DAILY_LEVELS,
  completeUnit,
  currentUnit,
  insertSlowdown,
  isIntro,
  isModuleComplete,
  levelsDoneOn,
  projectedDays,
  isPausedOn,
  newCourseState,
  nextFinishLine,
  pause,
  rebuildCalendar,
  resume,
} from "../calendar";
import type { PlanWeights, Track } from "../types";

const none: PlanWeights = { valueConflict: false, lossOfControl: false, nightBedroom: false, stressMood: false };
const order = [1, 2, 3, 4, 5, 6] as const;
/** The calendar without the introduction, which shares its day with Day 1. */
const days = (track: Track, o: readonly (1 | 2 | 3 | 4 | 5 | 6)[], w: PlanWeights) => buildCalendar(track, [...o], w).filter((u) => !isIntro(u));

describe("introduction", () => {
  it("comes first on every track, as day 0 of Unit 1", () => {
    for (const track of ["light", "standard", "intensive"] as const) {
      const c = buildCalendar(track, [...order], none);
      expect(c[0]).toMatchObject({ id: "m1-s0", kind: "session", module: 1, sessions: [0] });
      expect(c.filter(isIntro)).toHaveLength(1);
    }
  });
  it("is done on the same day as Day 1 and doesn't count toward the daily limit", () => {
    let s = newCourseState(buildCalendar("standard", [...order], none), "2026-01-01");
    s = completeUnit(s, "m1-s0", "2026-01-01");
    expect(levelsDoneOn(s, "2026-01-01")).toBe(0);
    expect(canStartNext(s, "2026-01-01")).toBe(true);
    expect(currentUnit(s)?.id).toBe("m1-s1");
    s = completeUnit(s, "m1-s1", "2026-01-01");
    expect(canStartNext(s, "2026-01-01")).toBe(false);
    expect(canStartNext(s, "2026-01-02")).toBe(true);
  });
  it("projects Day 1 on the same date as the introduction", () => {
    const s = newCourseState(buildCalendar("standard", [...order], none), "2026-01-01");
    const p = projectedDays(s, "2026-01-01");
    expect(p[0]).toBe("2026-01-01");
    expect(p[1]).toBe("2026-01-01");
    expect(p[2]).toBe("2026-01-02");
    const after = completeUnit(s, "m1-s0", "2026-01-01");
    expect(projectedDays(after, "2026-01-01")[0]).toBe("2026-01-01");
  });
  it("isn't counted in the finish line", () => {
    const s = newCourseState(buildCalendar("standard", [...order], none), "2026-01-01");
    expect(nextFinishLine(s)?.count).toBe(14);
  });
  it("isn't inserted mid-course when the pace changes", () => {
    let s = newCourseState(days("standard", order, none), "2026-01-01");
    s = completeUnit(s, "m1-s1", "2026-01-01");
    const r = rebuildCalendar(s, "light", [...order], none);
    expect(r.units.some(isIntro)).toBe(false);
    expect(currentUnit(r)?.id).toBe("m1-s2");
  });
});

describe("calendar lengths", () => {
  it("Unit 1 is 14 one-a-day sessions (two 7-day weeks) with reviews built in, on every track", () => {
    for (const track of ["light", "standard", "intensive"] as const) {
      const c = days(track, order, none);
      const m1 = c.filter((u) => u.module === 1);
      expect(m1).toHaveLength(14);
      expect(m1.every((u) => u.kind === "session" && u.sessions?.length === 1)).toBe(true);
      expect(m1.map((u) => u.sessions![0])).toEqual(Array.from({ length: 14 }, (_, i) => i + 1));
      expect(c[14].module).toBe(2);
    }
  });
  it("Standard: Unit 1 then one module a week", () => {
    const c = days("standard", [...order], none);
    expect(c).toHaveLength(14 + 4 * 7 + 6 + 1);
    expect(c.slice(14, 21).map((u) => u.kind)).toEqual(["session", "session", "session", "session", "session", "apply", "review"]);
    expect(c.slice(-7).map((u) => u.kind)).toEqual(["session", "session", "session", "session", "session", "apply", "graduation"]);
  });
  it("Light: Unit 1 in full, later units merged with no apply days", () => {
    const c = days("light", [...order], none);
    expect(c).toHaveLength(14 + 5 + 5 + 5 + 4 + 4 + 1);
    expect(c.filter((u) => u.kind === "apply" || u.kind === "review")).toHaveLength(0);
    expect(c[0].sessions).toEqual([1]);
    expect(c[14].module).toBe(2);
    expect(c[14].foldedReview).toBe(true);
    const m5 = c.findIndex((u) => u.module === 5);
    expect(c[m5].sessions).toEqual([1, 2]);
    expect(c.at(-1)!.kind).toBe("graduation");
  });
  it("Intensive adds practice weeks after modules 2-5", () => {
    const c = days("intensive", [...order], none);
    expect(c).toHaveLength(14 + 4 * 14 + 6 + 1);
    const after2 = c.slice(21, 28);
    expect(after2.every((u) => u.module === 2 && (u.kind === "practice" || u.kind === "apply" || u.kind === "review"))).toBe(true);
    expect(c.at(-1)!.kind).toBe("graduation");
  });
  it("reorders modules 2 and 3 for night and bedroom risks", () => {
    const c = days("standard", [1, 3, 2, 4, 5, 6], { ...none, nightBedroom: true });
    expect(c[14].module).toBe(3);
    expect(c[21].module).toBe(2);
  });
  it("adds the value-conflict sixth session to Module 5", () => {
    const c = days("standard", [...order], { ...none, valueConflict: true });
    expect(c.find((u) => u.id === "m5-s6")).toBeTruthy();
    expect(c).toHaveLength(14 + 4 * 7 + 6 + 1 + 1);
  });
  it("adds coping sessions in week 4 for stress triggers", () => {
    const c = days("standard", [...order], { ...none, stressMood: true });
    const m4 = c.filter((u) => u.module === 4);
    expect(m4.filter((u) => u.practiceLabel === "Coping practice")).toHaveLength(2);
  });
});

describe("course progress", () => {
  const units = days("standard", [...order], none);
  it("allows up to DAILY_LEVELS units per app day", () => {
    let s = newCourseState(units, "2026-01-01");
    for (let i = 0; i < DAILY_LEVELS; i++) {
      expect(canStartNext(s, "2026-01-01")).toBe(true);
      s = completeUnit(s, currentUnit(s)!.id, "2026-01-01");
    }
    expect(canStartNext(s, "2026-01-01")).toBe(false);
    expect(canStartNext(s, "2026-01-02")).toBe(true);
  });
  it("early finish never skips the one-a-day spacing of program days", () => {
    let s = newCourseState(units, "2026-01-01");
    s = completeUnit(s, "m1-s1", "2026-01-01");
    expect(canStartNext(s, "2026-01-01", true)).toBe(false);
  });
  it("early finish still allows another short unit in a legacy module", () => {
    let s = newCourseState(units, "2026-01-01");
    for (let i = 1; i <= 14; i++) s = completeUnit(s, `m1-s${i}`, `2026-01-${String(i).padStart(2, "0")}`);
    s = completeUnit(s, "m2-s1", "2026-01-20");
    expect(canStartNext(s, "2026-01-20", true)).toBe(true);
  });
  it("missing days marks nothing missed", () => {
    let s = newCourseState(units, "2026-01-01");
    s = completeUnit(s, "m1-s1", "2026-01-01");
    expect(currentUnit(s)?.id).toBe("m1-s2");
    expect(canStartNext(s, "2026-01-09")).toBe(true);
    expect(currentUnit(s)?.id).toBe("m1-s2");
  });
  it("ignores completing a unit that is not current", () => {
    const s = newCourseState(units, "2026-01-01");
    expect(completeUnit(s, "m1-s3", "2026-01-01")).toBe(s);
  });
  it("pause freezes and resume asks for a catch-up", () => {
    let s = newCourseState(units, "2026-01-01");
    s = pause(s, "2026-01-03");
    expect(canStartNext(s, "2026-01-04")).toBe(false);
    expect(isPausedOn(s, "2026-01-10")).toBe(true);
    s = resume(s, "2026-01-12");
    expect(s.catchUpPending).toBe(true);
    expect(isPausedOn(s, "2026-01-11")).toBe(true);
    expect(isPausedOn(s, "2026-01-12")).toBe(false);
    expect(canStartNext(s, "2026-01-12")).toBe(true);
  });
  it("module completion needs all sessions, not apply or review", () => {
    let s = newCourseState(units, "2026-01-01");
    for (let i = 1; i <= 13; i++) s = completeUnit(s, `m1-s${i}`, `2026-01-${String(i).padStart(2, "0")}`);
    expect(isModuleComplete(s, 1)).toBe(false);
    s = completeUnit(s, "m1-s14", "2026-01-14");
    expect(isModuleComplete(s, 1)).toBe(true);
  });
  it("shows the next finish line", () => {
    let s = newCourseState(units, "2026-01-01");
    s = completeUnit(s, "m1-s1", "2026-01-01");
    s = completeUnit(s, "m1-s2", "2026-01-02");
    s = completeUnit(s, "m1-s3", "2026-01-03");
    expect(nextFinishLine(s)).toEqual({ count: 11, label: "the Chart Room" });
  });
  it("slowdown inserts a targeted review and one extra week", () => {
    let s = newCourseState(units, "2026-01-01");
    s = completeUnit(s, "m1-s1", "2026-01-01");
    const slowed = insertSlowdown(s, 3, "2026-01-02");
    expect(slowed.units).toHaveLength(units.length + 7);
    expect(currentUnit(slowed)).toMatchObject({ kind: "targeted", module: 3 });
    expect(slowed.lastSlowdownDay).toBe("2026-01-02");
    expect(insertSlowdown(slowed, 3, "2026-01-02")).toBe(slowed);
  });
  it("rebuilds for a new pace without losing progress", () => {
    let s = newCourseState(units, "2026-01-01");
    s = completeUnit(s, "m1-s1", "2026-01-01");
    s = completeUnit(s, "m1-s2", "2026-01-02");
    const light = rebuildCalendar(s, "light", [...order], none);
    expect(light.position).toBe(2);
    expect(currentUnit(light)?.id).toBe("m1-s3");
    expect(light.units.filter((u) => u.kind === "apply")).toHaveLength(0);
    expect(light.units.at(-1)?.kind).toBe("graduation");
  });
});

describe("maintenance return offer", () => {
  it("queues one targeted review after graduation", async () => {
    const { insertTargeted } = await import("../calendar");
    const units = days("light", [...order], none);
    let s = newCourseState(units, "2026-01-01");
    units.forEach((u, i) => (s = completeUnit(s, u.id, `2026-02-${String(i + 1).padStart(2, "0")}`)));
    expect(s.graduatedDay).toBe(`2026-02-${String(units.length).padStart(2, "0")}`);
    expect(canStartNext(s, "2026-03-05")).toBe(false);
    s = insertTargeted(s, 3, "2026-03-05");
    expect(currentUnit(s)).toMatchObject({ kind: "targeted", module: 3 });
    expect(canStartNext(s, "2026-03-05")).toBe(true);
  });
});
