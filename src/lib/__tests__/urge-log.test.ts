import { describe, expect, it } from "vitest";
import { allUrges, bucket, byTimeOfDay, letterFor, urgesOn } from "../urge-log";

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

describe("time of day", () => {
  const at = (d: number, h: number, m = 0) => new Date(2026, 11, d, h, m).toISOString();
  it("bins by the local clock, after midnight included, and names one busiest window", () => {
    const urges = [
      { at: at(20, 22), day: "2026-12-20" },
      { at: at(21, 23, 30), day: "2026-12-21" },
      { at: at(22, 0, 30), day: "2026-12-21" }, // 12:30 AM, still the 21st's app day
      { at: at(22, 14), day: "2026-12-22" },
      { at: at(1, 22), day: "2026-12-01" }, // before the window
    ];
    const r = byTimeOfDay(urges, "2026-12-10");
    expect(r.counts).toEqual([1, 0, 0, 0, 1, 0, 0, 2]);
    expect(r.total).toBe(4);
    expect(r.peak).toBe("9 PM–12 (2 of 4)");
  });
  it("names a tie of two, and nothing for a wider tie or no urges", () => {
    expect(byTimeOfDay([{ at: at(20, 1), day: "2026-12-20" }, { at: at(20, 22), day: "2026-12-20" }], "2026-12-01").peak).toBe("12–3 AM and 9 PM–12 (1 each, of 2)");
    expect(byTimeOfDay([{ at: at(20, 1), day: "2026-12-20" }, { at: at(20, 13), day: "2026-12-20" }, { at: at(20, 22), day: "2026-12-20" }], "2026-12-01").peak).toBeNull();
    expect(byTimeOfDay([], "2026-12-01")).toEqual({ counts: [0, 0, 0, 0, 0, 0, 0, 0], total: 0, peak: null });
  });
  it("an urge logged and then ridden out counts once; practice never counts", () => {
    const logs = [{ at: at(20, 22), day: "2026-12-20", strength: 8 }];
    const reviews = [
      { at: at(20, 22, 15), day: "2026-12-20", practice: false, rating1: 9 },
      { at: at(20, 23), day: "2026-12-20", practice: true, rating1: 5 },
      { at: at(21, 9), day: "2026-12-21", practice: false, rating1: null },
    ];
    expect(allUrges(logs, reviews)).toHaveLength(1);
  });
});
