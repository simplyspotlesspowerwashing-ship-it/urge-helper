import { describe, expect, it } from "vitest";
import { LIVE_MAX, checkTimes, dueCheck, dueSlipCheck, keptStats, nextAfterMins, restorable, slipReviewDue, topTags, type Aftershock, type SessionLog } from "./session-store";

const s = (p: Partial<SessionLog>): SessionLog => ({ start: 1, ratingStart: 5, ratingEnd: 2, trigger: null, tags: [], steps: 5, practice: false, ...p });
const MIN = 60_000;

describe("session store helpers", () => {
  it("slip check is due 45 min to 36 h after the last session ended", () => {
    const now = 100 * 3_600_000;
    expect(dueSlipCheck([s({ end: now - 30 * MIN })], now)).toBeNull();
    expect(dueSlipCheck([s({ end: now - 50 * MIN })], now)).not.toBeNull();
    expect(dueSlipCheck([s({ end: now - 37 * 60 * MIN })], now)).toBeNull();
    expect(dueSlipCheck([s({ end: now - 50 * MIN, checked: true })], now)).toBeNull();
    expect(dueSlipCheck([s({ end: now - 50 * MIN, practice: true })], now)).toBeNull();
    expect(dueSlipCheck([s({})], now)).toBeNull();
    expect(dueSlipCheck([], now)).toBeNull();
  });
  it("a slip soon after adds 10 minutes, capped at 40", () => {
    expect(nextAfterMins(20, "Right after it ended")).toBe(30);
    expect(nextAfterMins(30, "Within the hour")).toBe(40);
    expect(nextAfterMins(40, "Within the hour")).toBe(40);
    expect(nextAfterMins(20, "Later that day")).toBe(20);
  });
  it("top tags need 3 tagged sessions", () => {
    expect(topTags([s({ tags: ["Bored"] }), s({ tags: ["Bored"] })])).toEqual([]);
    expect(topTags([s({ tags: ["Bored", "Tired"] }), s({ tags: ["Bored"] }), s({ tags: ["Tired", "Late night"] }), s({ tags: ["Bored"] })])).toEqual(["Bored", "Tired"]);
  });
  it("a session in progress is restorable for 2 hours, same mode only", () => {
    const now = 10 * LIVE_MAX;
    const l = { v: 1, at: now - 60_000, practice: false, steps: [{ id: "rate" }, { id: "away" }], idx: 1 };
    expect(restorable(l, false, now)).toBe(true);
    expect(restorable(l, true, now)).toBe(false);
    expect(restorable({ ...l, at: now - LIVE_MAX }, false, now)).toBe(false);
    expect(restorable({ ...l, at: now + 5 }, false, now)).toBe(false);
    expect(restorable({ ...l, idx: 2 }, false, now)).toBe(false);
    expect(restorable({ ...l, v: 2 }, false, now)).toBe(false);
    expect(restorable({ ...l, steps: [] }, false, now)).toBe(false);
    expect(restorable(null, false, now)).toBe(false);
    expect(restorable("x", false, now)).toBe(false);
  });
});

describe("aftershock check-ins", () => {
  const MIN = 60_000;
  // 9:00 PM local on some day
  const start = new Date(2026, 11, 15, 21, 0).getTime();
  const a = (o: Partial<Aftershock> = {}): Aftershock => ({ sid: 1, start, phone: "In another room", next: "Read", back: "Open Help now", bed: "23:00", answers: {}, ...o });
  it("runs at +30, +90 and bedtime", () => {
    const t = checkTimes(a());
    expect(t.c30).toBe(start + 30 * MIN);
    expect(t.c90).toBe(start + 90 * MIN);
    expect(new Date(t.bed).getHours()).toBe(23);
  });
  it("bedtime is at least 2 hours after, and rolls past midnight", () => {
    expect(checkTimes(a({ bed: "21:30" })).bed).toBe(start + 120 * MIN);
    const late = new Date(2026, 11, 15, 23, 30).getTime();
    const t = checkTimes(a({ start: late, bed: "00:30" }));
    expect(t.bed).toBe(late + 120 * MIN);
    const t2 = checkTimes(a({ start: late, bed: "02:30" }));
    expect(new Date(t2.bed).getDate()).toBe(16);
    expect(new Date(t2.bed).getHours()).toBe(2);
  });
  it("shows the latest due check-in; earlier ones count as missed", () => {
    expect(dueCheck(a(), start + 10 * MIN)).toBeNull();
    expect(dueCheck(a(), start + 31 * MIN)).toEqual({ key: "c30", missed: [] });
    expect(dueCheck(a(), start + 95 * MIN)).toEqual({ key: "c90", missed: ["c30"] });
    expect(dueCheck(a({ answers: { c30: "clear" } }), start + 95 * MIN)).toEqual({ key: "c90", missed: [] });
    expect(dueCheck(a({ answers: { c30: "clear", c90: "clear" } }), start + 95 * MIN)).toBeNull();
  });
  it("stops after a slip, after bedtime, and after 14 hours", () => {
    expect(dueCheck(a({ answers: { c30: "slip" } }), start + 100 * MIN)).toBeNull();
    expect(dueCheck(a({ answers: { bed: "clear" } }), start + 300 * MIN)).toBeNull();
    expect(dueCheck(a(), start + 15 * 60 * MIN)).toBeNull();
    // bedtime 23:00: still shows at 01:30, gone by 02:01
    expect(dueCheck(a(), start + 270 * MIN)?.key).toBe("bed");
    expect(dueCheck(a(), start + 301 * MIN)).toBeNull();
    expect(dueCheck(null, start)).toBeNull();
  });
  it("the look back after a slip waits for the next day, at least 6 hours, for 3 days", () => {
    const at = new Date(2026, 11, 15, 23, 0).getTime();
    expect(slipReviewDue(at, at + 2 * 60 * MIN)).toBe(false);
    expect(slipReviewDue(at, at + 5 * 60 * MIN)).toBe(false);
    expect(slipReviewDue(at, at + 9 * 60 * MIN)).toBe(true);
    expect(slipReviewDue(at, at + 4 * 24 * 60 * MIN)).toBe(false);
    expect(slipReviewDue(null, at)).toBe(false);
  });
  it("what still counts after a slip", () => {
    const log: SessionLog[] = [
      { start: start - 86_400_000, end: start - 86_000_000, ratingStart: 7, ratingEnd: 3, trigger: null, tags: [], steps: 5, practice: false, clear90: true },
      { start, end: start + 600_000, ratingStart: 8, ratingEnd: 5, trigger: null, tags: [], steps: 5, practice: false, clear90: false },
      { start, end: start + 600_000, ratingStart: 8, ratingEnd: 5, trigger: null, tags: [], steps: 5, practice: true },
    ];
    expect(keptStats(log, ["2026-12-01", "2026-12-15"])).toEqual({ sessions: 2, clear: 1, days: 3 });
  });
});
