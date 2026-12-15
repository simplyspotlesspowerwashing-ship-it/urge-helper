import { describe, expect, it } from "vitest";
import { commitmentDay, commitmentEnd, commitmentFinished, commitmentWeeks, promiseLines, type Commitment } from "../commitment";

const base: Commitment = {
  id: "c1",
  signedAt: "2026-12-01T20:00:00.000Z",
  start: "2026-12-01",
  weeks: 2,
  evenings: true,
  lessonsPerWeek: 3,
  urgeFirst: true,
  why: "Sleep",
  ifSlip: "Log it and do a lesson",
  signature: "J",
};

describe("commitment", () => {
  it("knows its length and today's day", () => {
    expect(commitmentEnd(base)).toBe("2026-12-14");
    expect(commitmentDay(base, "2026-12-01")).toBe(1);
    expect(commitmentDay(base, "2026-12-14")).toBe(14);
    expect(commitmentDay(base, "2026-12-30")).toBe(14);
    expect(commitmentFinished(base, "2026-12-14")).toBe(false);
    expect(commitmentFinished(base, "2026-12-15")).toBe(true);
  });

  it("counts evenings, lesson days and urge uses per week, inside the week only", () => {
    const w = commitmentWeeks(
      base,
      {
        eveningDays: ["2026-12-01", "2026-12-02", "2026-12-03", "2026-12-08", "2026-11-30"],
        lessonDays: ["2026-12-01", "2026-12-03", "2026-12-09"],
        urgeDays: ["2026-12-02", "2026-12-02", "2026-12-10", "2026-12-20"],
      },
      "2026-12-09",
    );
    expect(w).toHaveLength(2);
    expect(w[0]).toMatchObject({ n: 1, start: "2026-12-01", end: "2026-12-07", daysSoFar: 7, evenings: 3, lessonDays: 2, urgeUses: 2, kept: false });
    expect(w[1]).toMatchObject({ n: 2, daysSoFar: 2, evenings: 1, lessonDays: 1, urgeUses: 1 });
  });

  it("does not count today's evening as missed before it happens, and lessons only once they can't be reached", () => {
    const c = { ...base, lessonsPerWeek: 5 as const };
    // Day 3 of week 1: evenings done on days 1–2, no lessons yet; 5 still reachable in 5 days left.
    const w = commitmentWeeks(c, { eveningDays: ["2026-12-01", "2026-12-02"], lessonDays: [], urgeDays: [] }, "2026-12-03");
    expect(w[0].kept).toBe(true);
    // Day 4 with no lessons: 4 days left, 5 needed.
    const w2 = commitmentWeeks(c, { eveningDays: ["2026-12-01", "2026-12-02", "2026-12-03"], lessonDays: [], urgeDays: [] }, "2026-12-04");
    expect(w2[0].kept).toBe(false);
    // A missed past evening breaks it.
    const w3 = commitmentWeeks(c, { eveningDays: ["2026-12-01"], lessonDays: ["2026-12-01"], urgeDays: [] }, "2026-12-03");
    expect(w3[0].kept).toBe(false);
  });

  it("a week that hasn't started is not kept and has nothing counted", () => {
    const w = commitmentWeeks(base, { eveningDays: [], lessonDays: [], urgeDays: [] }, "2026-12-01");
    expect(w[1]).toMatchObject({ daysSoFar: 0, evenings: 0, kept: false });
  });

  it("writes the promises in plain words, never about clean days", () => {
    expect(promiseLines(base)).toEqual(["Check in every evening", "Do a lesson 3 days a week", "Open the Urge tool before acting on an urge"]);
    expect(promiseLines({ evenings: false, lessonsPerWeek: 7, urgeFirst: false })).toEqual(["Do a lesson every day"]);
    expect(promiseLines(base).join(" ")).not.toMatch(/clean|porn|abstain/i);
  });
});
