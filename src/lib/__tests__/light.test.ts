import { describe, expect, it } from "vitest";
import { EARN, earn, rewardProgress } from "../light";

describe("light for real-world actions", () => {
  it("pays each kind up to its daily cap, then nothing", () => {
    let s = earn(null, "urge", "2026-06-01").next;
    s = earn(s, "urge", "2026-06-01").next;
    s = earn(s, "urge", "2026-06-01").next;
    const fourth = earn(s, "urge", "2026-06-01");
    expect(s.total).toBe(EARN.urge.light * 3);
    expect(fourth.gained).toBe(0);
    expect(fourth.next).toBe(s);
  });
  it("caps reset the next day and old days' counts are dropped", () => {
    const a = earn(null, "stay", "2026-06-01").next;
    expect(earn(a, "stay", "2026-06-01").gained).toBe(0);
    const b = earn(a, "stay", "2026-06-02");
    expect(b.gained).toBe(EARN.stay.light);
    expect(Object.keys(b.next.kinds!)).toEqual(["2026-06-02"]);
    expect(b.next.days).toEqual({ "2026-06-01": EARN.stay.light, "2026-06-02": EARN.stay.light });
  });
  it("an honest slip report is never worth less than a clean check-in", () => {
    expect(EARN.slipReset.light).toBeGreaterThanOrEqual(EARN.checkin.light);
  });
  it("reward progress counts only light earned after it was set", () => {
    const g = { what: "Shoes", target: 300, from: 120, setAt: "x" };
    expect(rewardProgress(g, 120)).toEqual({ have: 0, pct: 0, reached: false });
    expect(rewardProgress(g, 270)).toEqual({ have: 150, pct: 50, reached: false });
    expect(rewardProgress(g, 999).reached).toBe(true);
  });
});
