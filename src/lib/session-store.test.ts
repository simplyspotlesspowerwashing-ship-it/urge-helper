import { describe, expect, it } from "vitest";
import { LIVE_MAX, dueSlipCheck, nextAfterMins, restorable, topTags, type SessionLog } from "./session-store";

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
