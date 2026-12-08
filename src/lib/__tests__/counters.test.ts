import { describe, expect, it } from "vitest";
import { activeOnDay, confirmationMap, currentRun, dayStatus, newMilestones, nextStreakMark, practiceStreak, totalCleanDays } from "../counters";

const conf = (day: string, lapse: boolean, enteredDay = day) => ({ day, lapse, enteredDay });

describe("day status", () => {
  it("clean, lapse, pending, unknown", () => {
    const map = confirmationMap({ confirmations: [conf("2026-01-01", false), conf("2026-01-02", true)], slipDays: [] });
    expect(dayStatus("2026-01-01", "2026-01-10", map)).toBe("clean");
    expect(dayStatus("2026-01-02", "2026-01-10", map)).toBe("lapse");
    expect(dayStatus("2026-01-08", "2026-01-10", map)).toBe("pending");
    expect(dayStatus("2026-01-06", "2026-01-10", map)).toBe("unknown");
  });
  it("accepts backfill within 3 days only", () => {
    const map = confirmationMap({ confirmations: [conf("2026-01-01", false, "2026-01-04"), conf("2026-01-02", false, "2026-01-06")], slipDays: [] });
    expect(map.get("2026-01-01")).toBe(false);
    expect(map.has("2026-01-02")).toBe(false);
  });
  it("a slip makes the day a lapse even if marked clean", () => {
    const map = confirmationMap({ confirmations: [conf("2026-01-01", false)], slipDays: ["2026-01-01"] });
    expect(map.get("2026-01-01")).toBe(true);
  });
});

describe("counters", () => {
  const map = confirmationMap({
    confirmations: [
      conf("2026-01-01", false),
      conf("2026-01-02", false),
      conf("2026-01-03", true),
      conf("2026-01-04", false),
      // 01-05 unknown
      conf("2026-01-06", false),
    ],
    slipDays: [],
  });
  it("total clean days never resets", () => expect(totalCleanDays(map)).toBe(4));
  it("current run: unknown days pause, lapses reset", () => expect(currentRun("2026-01-01", "2026-01-10", map)).toBe(2));
  it("run is zero right after a lapse", () => expect(currentRun("2026-01-01", "2026-01-03", map)).toBe(0));
});

describe("practice streak", () => {
  const notPaused = () => false;
  it("counts consecutive active days", () => {
    const a = new Set(["2026-01-01", "2026-01-02", "2026-01-03"]);
    expect(practiceStreak(a, "2026-01-03", notPaused, "2026-01-01")).toBe(3);
  });
  it("today without activity doesn't break it yet", () => {
    const a = new Set(["2026-01-01", "2026-01-02"]);
    expect(practiceStreak(a, "2026-01-03", notPaused, "2026-01-01")).toBe(2);
  });
  it("a missed day breaks it", () => {
    const a = new Set(["2026-01-01", "2026-01-03"]);
    expect(practiceStreak(a, "2026-01-03", notPaused, "2026-01-01")).toBe(1);
  });
  it("paused days don't break it", () => {
    const a = new Set(["2026-01-01", "2026-01-04"]);
    const paused = (d: string) => d === "2026-01-02" || d === "2026-01-03";
    expect(practiceStreak(a, "2026-01-04", paused, "2026-01-01")).toBe(2);
  });
  it("slips don't break it (only activity matters)", () => {
    const a = new Set(["2026-01-01", "2026-01-02"]);
    expect(practiceStreak(a, "2026-01-02", notPaused, "2026-01-01")).toBe(2);
  });
});

describe("milestones and activity", () => {
  it("lists uncelebrated milestones", () => {
    expect(newMilestones(15, [3, 7, 14, 30], [3])).toEqual([7, 14]);
  });
  it("next streak mark", () => {
    expect(nextStreakMark(11)).toEqual({ mark: 14, daysLeft: 3 });
    expect(nextStreakMark(100)).toBeNull();
  });
  it("active on day N uses N-1 to N+1", () => {
    const a = new Set(["2026-01-08"]);
    expect(activeOnDay(7, "2026-01-01", a)).toBe(true);
    expect(activeOnDay(9, "2026-01-01", a)).toBe(true);
    expect(activeOnDay(10, "2026-01-01", a)).toBe(false);
  });
});
