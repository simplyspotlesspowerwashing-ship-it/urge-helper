import { describe, expect, it } from "vitest";
import { riskHeatmap, weeklySeries } from "../progress";
import type { Checkin, Slip, UrgeReview } from "../types";

const ev = (day: string, lapse: boolean, strongest: number | null) => ({ kind: "evening", day, at: day, lapse, urges: "1-2", strongest, triggers: [], halt: [], win: "" }) as unknown as Checkin;

describe("weeklySeries", () => {
  it("returns oldest-first windows ending today", () => {
    const s = weeklySeries({ checkins: [ev("2026-12-08", true, 8), ev("2026-12-01", false, 4)], reviews: [], slips: [] }, new Set(["2026-12-08", "2026-12-07", "2026-11-20"]), "2026-12-08", 3);
    expect(s.map((x) => x.start)).toEqual(["2026-11-18", "2026-11-25", "2026-12-02"]);
    expect(s[2]).toEqual({ start: "2026-12-02", urge: 8, lapses: 1, practiceDays: 2 });
    expect(s[1].urge).toBe(4);
    expect(s[0].practiceDays).toBe(1);
  });
  it("counts a slip day and an evening lapse on the same day once", () => {
    const slip = { day: "2026-12-08", at: "2026-12-08T22:00:00" } as Slip;
    expect(weeklySeries({ checkins: [ev("2026-12-08", true, null)], reviews: [], slips: [slip] }, new Set(), "2026-12-08", 1)[0].lapses).toBe(1);
  });
});

describe("riskHeatmap", () => {
  it("puts 2 a.m. on the previous weekday's late night and ignores practice", () => {
    const r = (at: string, practice = false) => ({ at, practice }) as UrgeReview;
    // 2026-12-08 is a Tuesday.
    const g = riskHeatmap({ reviews: [r("2026-12-08T02:00:00"), r("2026-12-08T20:00:00"), r("2026-12-08T09:00:00", true)], slips: [] });
    expect(g[0][3]).toBe(1); // Monday late night
    expect(g[1][2]).toBe(1); // Tuesday evening
    expect(g.flat().reduce((a, b) => a + b)).toBe(2);
  });
});
