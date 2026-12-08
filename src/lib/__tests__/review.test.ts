import { describe, expect, it } from "vitest";
import { weekNumbers } from "../review";
import type { Checkin, SkillUse, UrgeReview } from "../types";

const ev = (day: string, lapse: boolean, urges: "0" | "1-2" | "3+", strongest: number | null): Checkin =>
  ({ kind: "evening", day, at: day, lapse, urges, strongest, triggers: [], halt: [], win: "" }) as Checkin;
const rv = (day: string, r1: number, practice = false): UrgeReview => ({ day, at: day, practice, rating1: r1, rating2: 2, rating3: null, skill: "urgeSurfing", skill2: null, outcome: "win" });
const su = (day: string, success: boolean, skill: SkillUse["skill"] = "urgeSurfing"): SkillUse => ({ day, at: day, skill, context: "review", success });

describe("weekNumbers", () => {
  it("counts only the 7 days ending today", () => {
    const n = weekNumbers({ checkins: [ev("2026-12-08", false, "1-2", 6), ev("2026-12-01", true, "3+", 9)], reviews: [], skillUses: [] }, "2026-12-08");
    expect(n.checkins).toBe(1);
    expect(n.lapses).toBe(0);
    expect(n.avgStrength).toBe(6);
  });
  it("uses the larger of evening estimates and logged reviews, ignoring practice", () => {
    const n = weekNumbers(
      { checkins: [ev("2026-12-07", true, "1-2", 8)], reviews: [rv("2026-12-07", 7), rv("2026-12-07", 5), rv("2026-12-06", 6), rv("2026-12-06", 9, true)], skillUses: [] },
      "2026-12-08",
    );
    expect(n.urges).toBe(3);
    expect(n.lapses).toBe(1);
    expect(n.avgStrength).toBe(6.5);
  });
  it("names the skill with the most wins", () => {
    const n = weekNumbers({ checkins: [], reviews: [], skillUses: [su("2026-12-08", true, "delay"), su("2026-12-08", true, "delay"), su("2026-12-07", true), su("2026-12-07", false)] }, "2026-12-08");
    expect(n.bestSkill).toBe("Delay");
  });
  it("handles an empty week", () => {
    expect(weekNumbers({ checkins: [], reviews: [], skillUses: [] }, "2026-12-08")).toEqual({ checkins: 0, urges: 0, avgStrength: null, lapses: 0, bestSkill: null });
  });
});
