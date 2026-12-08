import { describe, expect, it } from "vitest";
import { chooseTrack, generatePlan, isNightBedroom, isStressMood, isSevereDistress, riskyWindowFor } from "../plan";
import type { Intake } from "../types";

const base: Intake = {
  completedAt: "2026-01-01T10:00:00.000Z",
  ppcs: [3, 3, 3, 3, 3, 3],
  ppcsScore: 18,
  frequency: "1–2 times a week",
  duration: "6 months to 2 years",
  attempts: "1–2",
  longestStreak: "1–4 weeks",
  valuesConflict: 2,
  lossOfControl: 2,
  goal: "quit",
  risk: { times: [], places: [], moods: [], devices: [], situations: [] },
  reasons: ["Sleep better"],
  valueCard: "Health",
};

describe("track rules", () => {
  it("below the cut-off is Light", () => expect(chooseTrack({ ...base, ppcsScore: 19 })).toBe("light"));
  it("at the cut-off is Standard", () => expect(chooseTrack({ ...base, ppcsScore: 20 })).toBe("standard"));
  it("above the cut-off with 3+ attempts is Intensive", () => expect(chooseTrack({ ...base, ppcsScore: 25, attempts: "3+" })).toBe("intensive"));
  it("above the cut-off with a pattern over 2 years is Intensive", () =>
    expect(chooseTrack({ ...base, ppcsScore: 21, duration: "Over 2 years" })).toBe("intensive"));
  it("3+ attempts below the cut-off stays Light", () => expect(chooseTrack({ ...base, ppcsScore: 10, attempts: "3+" })).toBe("light"));
  it("both values items high runs at Intensive pace", () =>
    expect(chooseTrack({ ...base, ppcsScore: 10, valuesConflict: 4, lossOfControl: 5 })).toBe("intensive"));
});

describe("weights and reordering", () => {
  it("value conflict only", () => {
    const p = generatePlan({ ...base, valuesConflict: 5, lossOfControl: 2 });
    expect(p.weights.valueConflict).toBe(true);
    expect(p.weights.lossOfControl).toBe(false);
    expect(p.focusAreas).toContain("Values, shame, and self-compassion");
  });
  it("loss of control only", () => {
    const p = generatePlan({ ...base, valuesConflict: 1, lossOfControl: 4 });
    expect(p.focusAreas).toContain("Your environment and urge skills");
  });
  it("night and bedroom swaps modules 2 and 3", () => {
    const risk = { ...base.risk, times: ["Late night"], places: ["Bedroom"] };
    expect(isNightBedroom(risk)).toBe(true);
    expect(generatePlan({ ...base, risk }).moduleOrder).toEqual([1, 3, 2, 4, 5, 6]);
  });
  it("bedroom without night keeps the order", () => {
    const risk = { ...base.risk, times: ["Morning"], places: ["Bedroom"] };
    expect(isNightBedroom(risk)).toBe(false);
    expect(generatePlan({ ...base, risk }).moduleOrder).toEqual([1, 2, 3, 4, 5, 6]);
  });
  it("night mostly elsewhere keeps the order", () => {
    const risk = { ...base.risk, times: ["Late night"], places: ["Bedroom", "Bathroom", "Alone at home"] };
    expect(isNightBedroom(risk)).toBe(false);
  });
  it("mostly mood triggers", () => {
    expect(isStressMood({ ...base.risk, moods: ["Stressed", "Tired"], places: ["Bedroom"] })).toBe(true);
    expect(isStressMood({ ...base.risk, moods: ["Stressed"] })).toBe(false);
    expect(isStressMood({ ...base.risk, moods: ["Stressed", "Tired"], places: ["Bedroom", "Bathroom", "Alone at home"] })).toBe(false);
  });
  it("picks the riskiest window", () => {
    expect(riskyWindowFor({ ...base.risk, times: ["Morning", "Late night"] })).toEqual({ start: "23:00", end: "01:00" });
    expect(riskyWindowFor(base.risk)).toBeNull();
  });
  it("flags severe distress", () => {
    expect(isSevereDistress({ ppcsScore: 36, valuesConflict: 1, lossOfControl: 1 })).toBe(true);
    expect(isSevereDistress({ ppcsScore: 20, valuesConflict: 5, lossOfControl: 5 })).toBe(true);
    expect(isSevereDistress({ ppcsScore: 30, valuesConflict: 5, lossOfControl: 4 })).toBe(false);
  });
});
