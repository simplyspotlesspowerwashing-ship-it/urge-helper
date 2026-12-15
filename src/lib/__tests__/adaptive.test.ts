import { describe, expect, it } from "vitest";
import { daysAway, earlyFinishEligible, manySlips, relevantModule, returnModule, shouldSlowDown, urgeCluster, warningSigns } from "../adaptive";

const m = (entries: [string, boolean][]) => new Map(entries);

describe("lapse rules", () => {
  it("two lapses in a week slows down", () => {
    expect(shouldSlowDown(m([["2026-01-05", true], ["2026-01-08", true]]), "2026-01-10", null)).toBe(true);
    expect(shouldSlowDown(m([["2026-01-02", true], ["2026-01-08", true]]), "2026-01-10", null)).toBe(false);
  });
  it("slows down at most once a week", () => {
    expect(shouldSlowDown(m([["2026-01-05", true], ["2026-01-08", true]]), "2026-01-10", "2026-01-06")).toBe(false);
  });
  it("picks the relevant module from slips", () => {
    expect(relevantModule([{ missing: "No plan for this situation" }, { missing: "Didn't use the tools" }, { missing: "The plan didn't work" }])).toBe(3);
    expect(relevantModule([{ missing: "Didn't use the tools" }])).toBe(4);
    expect(relevantModule([])).toBe(2);
    // "I chose to do it" points to the permission-giving thoughts module.
    expect(relevantModule([{ missing: "Nothing was missing. I chose to do it." }, { missing: "Nothing was missing. I chose to do it." }, { missing: "Didn't use the tools" }])).toBe(5);
  });
  it("three slips in a week adds the help note", () => {
    expect(manySlips(m([["2026-01-05", true], ["2026-01-06", true], ["2026-01-08", true]]), "2026-01-10")).toBe(true);
  });
});

describe("early finish", () => {
  const clean7 = m(Array.from({ length: 7 }, (_, i) => [`2026-01-0${i + 2}`, false] as [string, boolean]));
  it("needs 7 clean days and a falling trend", () => {
    expect(earlyFinishEligible(clean7, "2026-01-09", "down")).toBe(true);
    expect(earlyFinishEligible(clean7, "2026-01-09", "flat")).toBe(false);
    expect(earlyFinishEligible(clean7, "2026-01-10", "down")).toBe(false);
  });
});

describe("re-entry", () => {
  it("counts days away since last activity", () => {
    expect(daysAway(new Set(["2026-01-01"]), "2026-01-05", "2026-01-01")).toBe(3);
    expect(daysAway(new Set(["2026-01-04"]), "2026-01-05", "2026-01-01")).toBe(0);
  });
});

describe("urge clustering", () => {
  const at = (d: number, h: number) => new Date(2026, 0, d, h, 15);
  it("finds a 3-hour cluster", () => {
    const c = urgeCluster([at(1, 23), at(2, 0), at(3, 23), at(4, 14)], new Date(2026, 0, 5));
    expect(c).toEqual({ start: "22:00", end: "01:00" });
  });
  it("needs 4 urges", () => expect(urgeCluster([at(1, 23), at(2, 23), at(3, 23)], new Date(2026, 0, 5))).toBeNull());
  it("ignores spread-out urges", () => expect(urgeCluster([at(1, 8), at(2, 13), at(3, 18), at(4, 23)], new Date(2026, 0, 5))).toBeNull());
});

describe("maintenance warning signs", () => {
  const cleanRun = Array.from({ length: 20 }, (_, i) => {
    const d = new Date(Date.UTC(2026, 0, 1 + i)).toISOString().slice(0, 10);
    return [d, false] as [string, boolean];
  });
  it("a lapse after 14+ clean days", () => {
    const map = m([...cleanRun, ["2026-01-21", true]]);
    const s = warningSigns({ map, today: "2026-01-22", since: "2026-01-01", start: "2026-01-01", lastCheckinDay: "2026-01-21", weeklyUrgeAverages: [], monthlyScores: [] });
    expect(s).toContain("lapseAfterRun");
    expect(s).not.toContain("twoLapsesMonth");
  });
  it("two lapses in a month, missed check-ins, rising urges, rising score", () => {
    const map = m([["2026-01-05", true], ["2026-01-20", true]]);
    const s = warningSigns({ map, today: "2026-02-01", since: "2026-01-01", start: "2026-01-01", lastCheckinDay: "2026-01-20", weeklyUrgeAverages: [2, 3, 4.5], monthlyScores: [12, 18] });
    expect(s).toEqual(expect.arrayContaining(["twoLapsesMonth", "missedCheckins", "urgesRising", "scoreRising"]));
  });
  it("return offer is usually environment or skills", () => {
    expect(returnModule(["urgesRising"], [])).toBe(4);
    expect(returnModule(["missedCheckins"], [])).toBe(3);
    expect(returnModule(["twoLapsesMonth"], [])).toBe(3);
  });
});
