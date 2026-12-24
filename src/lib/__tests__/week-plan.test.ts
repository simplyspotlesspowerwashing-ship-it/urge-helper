import { describe, expect, it } from "vitest";
import type { EveningCheckin } from "../types";
import { planFor, sayLine, slipRun, toReview, weekFacts, weekStart, type WeekPlan } from "../week-plan";

const ev = (day: string, lapse = false): EveningCheckin => ({ kind: "evening", day, at: "", lapse, urges: "1-2", strongest: 4, triggers: [], halt: [], win: "" });
const plan = (week: string, o: Partial<WeekPlan> = {}): WeekPlan => ({ week, commit: "Keeping my phone out of the bedroom", evenings: 6, at: "", ...o });

describe("week plan", () => {
  it("weeks start on Monday (2026-12-21 is a Monday)", () => {
    expect(weekStart("2026-12-21")).toBe("2026-12-21");
    expect(weekStart("2026-12-27")).toBe("2026-12-21");
    expect(weekStart("2026-12-28")).toBe("2026-12-28");
  });
  it("finds this week's plan, and last week's only while it hasn't been looked back on", () => {
    const ps = [plan("2026-12-14"), plan("2026-12-21")];
    expect(planFor(ps, "2026-12-23")?.week).toBe("2026-12-21");
    expect(toReview(ps, "2026-12-23")?.week).toBe("2026-12-14");
    expect(toReview([plan("2026-12-14", { review: { kept: "yes", blockers: [], at: "" } })], "2026-12-23")).toBeNull();
  });
  it("counts the week's evenings up to today only", () => {
    const f = weekFacts([ev("2026-12-20"), ev("2026-12-21"), ev("2026-12-22", true), ev("2026-12-24")], "2026-12-21", "2026-12-23");
    expect(f).toEqual({ days: 3, evenings: 2, slips: 1, clear: 1 });
  });
  it("says the sentence in one breath", () => {
    expect(sayLine({ commit: "Keeping my phone out of the bedroom.", evenings: 7 })).toBe("This week I'm committing to keeping my phone out of the bedroom, and to checking in on 7 evenings.");
  });
  it("a run is 2 slip days within the last 3", () => {
    expect(slipRun([ev("2026-12-21", true), ev("2026-12-23", true)], "2026-12-23")).toBe(true);
    expect(slipRun([ev("2026-12-20", true), ev("2026-12-23", true)], "2026-12-23")).toBe(false);
    expect(slipRun([ev("2026-12-23", true)], "2026-12-23")).toBe(false);
  });
});
