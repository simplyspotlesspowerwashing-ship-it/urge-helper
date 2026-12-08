import { describe, expect, it } from "vitest";
import { findInsight, insightDue, urgeTrend } from "../trends";
import { addDays } from "../appday";
import type { EveningCheckin, MorningCheckin } from "../types";

const ev = (day: string, strongest: number | null, lapse = false): EveningCheckin => ({
  kind: "evening",
  day,
  at: `${day}T21:00:00Z`,
  lapse,
  urges: strongest == null ? "0" : "1-2",
  strongest,
  triggers: [],
  halt: [],
  win: "",
});

describe("urge trend", () => {
  const today = "2026-01-14";
  const make = (recent: number[], prior: number[]) => [
    ...recent.map((v, i) => ev(addDays(today, -i), v)),
    ...prior.map((v, i) => ev(addDays(today, -7 - i), v)),
  ];
  it("down with 1.0+ drop and 4 logs each", () => expect(urgeTrend(make([4, 4, 4, 4], [5, 5, 5, 5]), today)).toBe("down"));
  it("flat under 1.0", () => expect(urgeTrend(make([4, 4, 4, 4], [4.5, 4.5, 4.5, 4.5]), today)).toBe("flat"));
  it("up", () => expect(urgeTrend(make([7, 7, 7, 7], [5, 5, 5, 5]), today)).toBe("up"));
  it("null with fewer than 4 logs", () => expect(urgeTrend(make([4, 4, 4], [8, 8, 8, 8]), today)).toBeNull());
});

describe("insights", () => {
  const days = Array.from({ length: 14 }, (_, i) => addDays("2026-01-01", i));
  it("needs 14 days", () => {
    expect(findInsight([], days.slice(0, 13).map((d) => ev(d, 5)))).toBeNull();
  });
  it("finds a sleep pattern with 1.5+ difference", () => {
    const mornings: MorningCheckin[] = days.map((d, i) => ({
      kind: "morning",
      day: d,
      at: `${d}T08:00:00Z`,
      mood: 3,
      sleep: i % 2 === 0 ? "6to8" : "under6",
      risk: "low",
      planId: null,
    }));
    const evenings = days.map((d, i) => ev(d, i % 2 === 0 ? 3 : 6));
    const ins = findInsight(mornings, evenings);
    expect(ins?.id).toBe("sleep-urge");
    expect(ins?.text).toContain("6 or more hours of sleep");
  });
  it("shows no more than once a week", () => {
    expect(insightDue("2026-01-01", "2026-01-07")).toBe(false);
    expect(insightDue("2026-01-01", "2026-01-08")).toBe(true);
  });
});
