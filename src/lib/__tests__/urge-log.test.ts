import { describe, expect, it } from "vitest";
import { bucket, letterFor, urgesOn } from "../urge-log";

const log = (at: string, strength: number) => ({ at, day: at.slice(0, 10), strength });
const rev = (at: string, rating1: number | null, practice = false) => ({ day: at.slice(0, 10), at, practice, rating1 });

describe("urge log", () => {
  it("counts logs and helper sessions, the same urge once", () => {
    const logs = [log("2026-12-23T20:00:00.000Z", 6), log("2026-12-23T22:00:00.000Z", 9)];
    const reviews = [
      rev("2026-12-23T22:10:00.000Z", 8), // within 20 min of the 9: same urge
      rev("2026-12-23T23:30:00.000Z", 5), // a new one
      rev("2026-12-23T23:40:00.000Z", 10, true), // practice doesn't count
      rev("2026-12-22T23:00:00.000Z", 7), // another day
    ];
    expect(urgesOn(logs, reviews, "2026-12-23")).toEqual({ count: 3, strongest: 9 });
    expect(urgesOn([], [], "2026-12-23")).toEqual({ count: 0, strongest: null });
  });
  it("buckets for the evening check-in", () => {
    expect([0, 1, 2, 3, 7].map(bucket)).toEqual(["0", "1-2", "1-2", "3+", "3+"]);
  });
  it("shows the hard-moment letter first, else the letter to their future self, else nothing", () => {
    const hard = { parts: ["a"], text: "Ride it out.", at: "x" };
    const future = { text: "A year from now…", at: "y" };
    expect(letterFor({ hardLetter: hard, letter: future })?.kind).toBe("hard");
    expect(letterFor({ letter: future })).toEqual({ text: "A year from now…", at: "y", kind: "future" });
    expect(letterFor({ hardLetter: { parts: [""], text: "  ", at: "x" } })).toBeNull();
  });
});
