import { describe, expect, it } from "vitest";
import { addDays, appDay, clock, dateAt, diffDays, nextMonday, weekday } from "../appday";

describe("app day (4 a.m. boundary)", () => {
  it("counts 3:59 a.m. as the previous day", () => {
    expect(appDay(new Date(2026, 0, 10, 3, 59))).toBe("2026-01-09");
  });
  it("starts the new day at 4:00 a.m.", () => {
    expect(appDay(new Date(2026, 0, 10, 4, 0))).toBe("2026-01-10");
  });
  it("keeps a midnight urge on the evening's day", () => {
    expect(appDay(new Date(2026, 0, 10, 0, 30))).toBe("2026-01-09");
  });
  it("crosses month and year boundaries", () => {
    expect(appDay(new Date(2026, 0, 1, 1, 0))).toBe("2025-12-31");
    expect(addDays("2025-12-31", 1)).toBe("2026-01-01");
    expect(addDays("2024-02-28", 1)).toBe("2024-02-29");
  });
  it("diffs days independent of DST", () => {
    expect(diffDays("2026-03-07", "2026-03-09")).toBe(2);
    expect(diffDays("2026-11-02", "2026-10-31")).toBe(-2);
  });
  it("finds next Monday strictly after", () => {
    expect(weekday("2026-12-07")).toBe(1);
    expect(nextMonday("2026-12-07")).toBe("2026-12-14");
    expect(nextMonday("2026-12-06")).toBe("2026-12-07");
    expect(nextMonday("2026-12-12")).toBe("2026-12-14");
  });
  it("places times before 4:00 on the next calendar date", () => {
    const d = dateAt("2026-01-09", "00:30");
    expect(d.getDate()).toBe(10);
    expect(appDay(d)).toBe("2026-01-09");
  });
});

describe("clock", () => {
  it("formats 24-hour times for display", () => {
    expect(clock("00:05")).toBe("12:05 AM");
    expect(clock("09:30")).toBe("9:30 AM");
    expect(clock("12:00")).toBe("12:00 PM");
    expect(clock("21:30")).toBe("9:30 PM");
    expect(clock("23:59")).toBe("11:59 PM");
  });
});
