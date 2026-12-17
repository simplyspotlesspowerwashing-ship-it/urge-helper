import { describe, expect, it } from "vitest";
import { dueCheckpoint } from "@/components/checkpoint";

describe("Day 7 / Day 30 question", () => {
  it("waits until day 7, then day 30; once answered or dismissed it's gone", () => {
    expect(dueCheckpoint(0, {})).toBeNull();
    expect(dueCheckpoint(6, {})).toBeNull();
    expect(dueCheckpoint(7, {})).toBe("7");
    expect(dueCheckpoint(12, { 7: {} })).toBeNull();
    expect(dueCheckpoint(30, { 7: {} })).toBe("30");
    // Someone who skipped day 7 and comes back after day 30 gets only the day-30 one.
    expect(dueCheckpoint(45, {})).toBe("30");
    expect(dueCheckpoint(45, { 30: {} })).toBeNull();
  });
});
