import { describe, expect, it } from "vitest";
import { isOpen, openWindow, opensNext, yesterdayOpen } from "../checkin-window";
import { betterThanExpected, forecastLine, patterns, todaysPlan, weekTally } from "../checkin-insights";

const at = (h: number, m = 0) => new Date(2026, 11, 23, h, m);

describe("check-in windows", () => {
  it("morning 4–noon, afternoon noon–6, evening 6–4", () => {
    expect(openWindow(at(3, 59))).toBe("evening");
    expect(openWindow(at(4))).toBe("morning");
    expect(openWindow(at(11, 59))).toBe("morning");
    expect(openWindow(at(12))).toBe("afternoon");
    expect(openWindow(at(17, 59))).toBe("afternoon");
    expect(openWindow(at(18))).toBe("evening");
    expect(openWindow(at(0))).toBe("evening");
    expect(isOpen("morning", at(13))).toBe(false);
  });
  it("says when a closed one opens next", () => {
    expect(opensNext("morning", at(13))).toBe("opens tomorrow at 4 AM");
    expect(opensNext("morning", at(2))).toBe("opens at 4 AM");
    expect(opensNext("afternoon", at(9))).toBe("opens at noon");
    expect(opensNext("afternoon", at(20))).toBe("opens tomorrow at noon");
    expect(opensNext("evening", at(9))).toBe("opens at 6 PM");
  });
  it("yesterday's evening can be filled in until noon", () => {
    expect(yesterdayOpen(at(8))).toBe(true);
    expect(yesterdayOpen(at(12))).toBe(false);
    expect(yesterdayOpen(at(2))).toBe(false);
  });
});

describe("what a check-in gives back", () => {
  it("compares the forecast with the day", () => {
    expect(forecastLine({ forecast: 7 }, false)).toMatch(/7\/10, and you held/);
    expect(forecastLine({ forecast: 2 }, false)).toMatch(/went to plan/);
    expect(forecastLine({ forecast: 2 }, true)).toMatch(/harder than you expected/);
    expect(forecastLine({}, false)).toBeNull();
    expect(forecastLine(null, false)).toBeNull();
  });
  it("counts better-than-expected days in the last week only", () => {
    const m = [
      { day: "2026-12-23", forecast: 6 },
      { day: "2026-12-22", forecast: 8 },
      { day: "2026-12-21", forecast: 3 },
      { day: "2026-12-10", forecast: 9 },
    ];
    const e = [
      { day: "2026-12-23", lapse: false },
      { day: "2026-12-22", lapse: true },
      { day: "2026-12-21", lapse: false },
      { day: "2026-12-10", lapse: false },
    ];
    expect(betterThanExpected(m, e, "2026-12-23")).toBe(1);
  });
  it("tallies each kind once per day", () => {
    const t = weekTally(
      [
        { kind: "evening", day: "2026-12-23" },
        { kind: "evening", day: "2026-12-23" },
        { kind: "morning", day: "2026-12-20" },
        { kind: "weekly", day: "2026-12-20" },
        { kind: "evening", day: "2026-12-01" },
      ],
      "2026-12-23",
    );
    expect(t).toEqual({ morning: 1, afternoon: 0, evening: 1 });
  });
  it("finds patterns only with 5+ evenings and 3+ matching days", () => {
    const ev = (day: string, o: object = {}) => ({ day, lapse: false, urges: "1-2" as const, triggers: ["Late night"], helped: ["Walk"], planResult: "worked" as const, ...o });
    expect(patterns([ev("2026-12-19"), ev("2026-12-20"), ev("2026-12-21"), ev("2026-12-22")])).toEqual([]);
    const five = [ev("2026-12-19"), ev("2026-12-20"), ev("2026-12-21"), ev("2026-12-22", { planResult: "no" }), ev("2026-12-23", { urges: "0", triggers: [], planResult: "none" })];
    expect(patterns(five)).toEqual([
      "“Late night” came up on 4 of your 4 days with urges.",
      "Walk helped on 5 days. It's working for you.",
      "When the risky moment came, your morning plan worked or partly worked 3 of 4 times.",
    ]);
    const thin = five.map((e, i) => ({ ...e, triggers: [`t${i}`], helped: [], planResult: "none" as const }));
    expect(patterns(thin)).toEqual([]);
  });
  it("carries the afternoon's change into tonight's plan", () => {
    const m = { kind: "morning", day: "d", at: "", mood: 3, sleep: "6to8", risk: "low", planId: null, ifText: "I'm in bed with my phone", thenText: "phone goes to the hall" } as const;
    expect(todaysPlan(m, null)).toEqual({ ifText: "I'm in bed with my phone", thenText: "phone goes to the hall" });
    expect(todaysPlan(m, { kind: "afternoon", day: "d", at: "", pull: "some", plan: "changed", thenText: "I read on paper" })).toEqual({ ifText: "I'm in bed with my phone", thenText: "I read on paper" });
    expect(todaysPlan({ ...m, ifText: "" }, null)).toBeNull();
  });
});

describe("reminder times stay inside the windows", () => {
  it("moves a time outside to the nearest edge", async () => {
    const { clampReminder } = await import("../checkin-window");
    expect(clampReminder("morning", "07:30")).toBe("07:30");
    expect(clampReminder("morning", "13:00")).toBe("11:30");
    expect(clampReminder("morning", "02:00")).toBe("04:00");
    expect(clampReminder("evening", "21:30")).toBe("21:30");
    expect(clampReminder("evening", "01:00")).toBe("01:00");
    expect(clampReminder("evening", "17:00")).toBe("18:00");
    expect(clampReminder("evening", "06:00")).toBe("03:30");
  });
});
