import { describe, expect, it } from "vitest";
import {
  buildCalendar,
  canStartNext,
  DAILY_LEVELS,
  completeUnit,
  currentUnit,
  insertSlowdown,
  isModuleComplete,
  isPausedOn,
  newCourseState,
  nextFinishLine,
  pause,
  rebuildCalendar,
  resume,
} from "../calendar";
import type { PlanWeights } from "../types";

const none: PlanWeights = { valueConflict: false, lossOfControl: false, nightBedroom: false, stressMood: false };
const order = [1, 2, 3, 4, 5, 6] as const;

describe("calendar lengths", () => {
  it("Standard is 42 days, one module a week", () => {
    const c = buildCalendar("standard", [...order], none);
    expect(c).toHaveLength(42);
    expect(c.slice(0, 7).map((u) => u.kind)).toEqual(["session", "session", "session", "session", "session", "apply", "review"]);
    expect(c.slice(35).map((u) => u.kind)).toEqual(["session", "session", "session", "session", "session", "apply", "graduation"]);
  });
  it("Light is 28 days with merged sessions and no apply days", () => {
    const c = buildCalendar("light", [...order], none);
    expect(c).toHaveLength(28);
    expect(c.filter((u) => u.kind === "apply" || u.kind === "review")).toHaveLength(0);
    expect(c[0].sessions).toEqual([1, 2]);
    expect(c[4].module).toBe(2);
    expect(c[4].foldedReview).toBe(true);
    expect(c[0].foldedReview).toBeUndefined();
    expect(c[19].sessions).toEqual([1, 2]);
    expect(c[19].module).toBe(5);
    expect(c[27].kind).toBe("graduation");
  });
  it("Intensive is 70 days with practice weeks after modules 2-5", () => {
    const c = buildCalendar("intensive", [...order], none);
    expect(c).toHaveLength(70);
    const weekKinds = (w: number) => c.slice(w * 7, w * 7 + 7);
    expect(weekKinds(2).every((u) => u.module === 2 && (u.kind === "practice" || u.kind === "apply" || u.kind === "review"))).toBe(true);
    expect(weekKinds(4)[0]).toMatchObject({ kind: "practice", module: 3, practiceDay: 1 });
    expect(weekKinds(9).map((u) => u.kind).at(-1)).toBe("graduation");
  });
  it("reorders modules 2 and 3 for night and bedroom risks", () => {
    const c = buildCalendar("standard", [1, 3, 2, 4, 5, 6], { ...none, nightBedroom: true });
    expect(c[7].module).toBe(3);
    expect(c[14].module).toBe(2);
  });
  it("adds the value-conflict sixth session to Module 5", () => {
    const c = buildCalendar("standard", [...order], { ...none, valueConflict: true });
    expect(c.find((u) => u.id === "m5-s6")).toBeTruthy();
    expect(c).toHaveLength(43);
  });
  it("adds coping sessions in week 4 for stress triggers", () => {
    const c = buildCalendar("standard", [...order], { ...none, stressMood: true });
    const m4 = c.filter((u) => u.module === 4);
    expect(m4.filter((u) => u.practiceLabel === "Coping practice")).toHaveLength(2);
  });
});

describe("course progress", () => {
  const units = buildCalendar("standard", [...order], none);
  it("allows up to DAILY_LEVELS units per app day", () => {
    let s = newCourseState(units, "2026-01-01");
    for (let i = 0; i < DAILY_LEVELS; i++) {
      expect(canStartNext(s, "2026-01-01")).toBe(true);
      s = completeUnit(s, currentUnit(s)!.id, "2026-01-01");
    }
    expect(canStartNext(s, "2026-01-01")).toBe(false);
    expect(canStartNext(s, "2026-01-02")).toBe(true);
  });
  it("early finish allows another unit in the same module today", () => {
    let s = newCourseState(units, "2026-01-01");
    s = completeUnit(s, "m1-s1", "2026-01-01");
    expect(canStartNext(s, "2026-01-01", true)).toBe(true);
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
    ["m1-s1", "m1-s2", "m1-s3", "m1-s4"].forEach((id, i) => (s = completeUnit(s, id, `2026-01-0${i + 1}`)));
    expect(isModuleComplete(s, 1)).toBe(false);
    s = completeUnit(s, "m1-s5", "2026-01-05");
    expect(isModuleComplete(s, 1)).toBe(true);
  });
  it("shows the next finish line", () => {
    let s = newCourseState(units, "2026-01-01");
    s = completeUnit(s, "m1-s1", "2026-01-01");
    s = completeUnit(s, "m1-s2", "2026-01-02");
    s = completeUnit(s, "m1-s3", "2026-01-03");
    expect(nextFinishLine(s)).toEqual({ count: 2, label: "the Chart Room" });
  });
  it("slowdown inserts a targeted review and one extra week", () => {
    let s = newCourseState(units, "2026-01-01");
    s = completeUnit(s, "m1-s1", "2026-01-01");
    const slowed = insertSlowdown(s, 3, "2026-01-02");
    expect(slowed.units).toHaveLength(49);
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
    const units = buildCalendar("light", [...order], none);
    let s = newCourseState(units, "2026-01-01");
    units.forEach((u, i) => (s = completeUnit(s, u.id, `2026-02-${String(i + 1).padStart(2, "0")}`)));
    expect(s.graduatedDay).toBe("2026-02-28");
    expect(canStartNext(s, "2026-03-05")).toBe(false);
    s = insertTargeted(s, 3, "2026-03-05");
    expect(currentUnit(s)).toMatchObject({ kind: "targeted", module: 3 });
    expect(canStartNext(s, "2026-03-05")).toBe(true);
  });
});
