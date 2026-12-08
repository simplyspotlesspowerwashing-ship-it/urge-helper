import { describe, expect, it } from "vitest";
import { buildSchedule, type ScheduleInput } from "../notify";

const base = (over: Partial<ScheduleInput> = {}): ScheduleInput => ({
  now: new Date(2026, 0, 10, 5, 0),
  enabled: true,
  morningTime: "08:00",
  eveningTime: "21:30",
  risky: { start: "23:00" },
  morningOn: () => true,
  morningDone: () => false,
  eveningDone: () => false,
  sessionDueToday: true,
  sessionMinutes: 10,
  morningDoneAt: null,
  away: 0,
  reentrySentInARow: 0,
  upcomingMilestone: null,
  rescoreDue: null,
  ...over,
});

describe("notification limits", () => {
  it("nothing when off", () => expect(buildSchedule(base({ enabled: false })).length).toBe(0));
  it("at most 3 a day", () => {
    const s = buildSchedule(base({ morningDoneAt: new Date(2026, 0, 10, 8, 0), upcomingMilestone: { day: "2026-01-10", value: 7 } }), 1);
    expect(s.length).toBeLessThanOrEqual(3);
  });
  it("quiet hours block everything except the risky window", () => {
    const s = buildSchedule(base({ morningTime: "06:30", eveningTime: "23:30" }), 1);
    expect(s.map((r) => r.kind)).toEqual(["risky"]);
  });
  it("re-entry after 3 days away, never more than 2 in a row", () => {
    const s = buildSchedule(base({ away: 3, risky: null }), 3);
    expect(s.filter((r) => r.kind === "reentry")).toHaveLength(2);
    const s2 = buildSchedule(base({ away: 5, reentrySentInARow: 2, risky: null }), 2);
    expect(s2.filter((r) => r.kind === "reentry")).toHaveLength(0);
  });
  it("skips a done check-in", () => {
    const s = buildSchedule(base({ morningDone: () => true, risky: null }), 1);
    expect(s.map((r) => r.kind)).not.toContain("morning");
  });
  it("session reminder two hours after the morning check-in", () => {
    const done = new Date(2026, 0, 10, 8, 0);
    const s = buildSchedule(base({ morningDone: () => true, morningDoneAt: done, risky: null }), 1);
    const r = s.find((x) => x.kind === "session");
    expect(r?.at).toBe(done.getTime() + 2 * 3600000);
  });
});
