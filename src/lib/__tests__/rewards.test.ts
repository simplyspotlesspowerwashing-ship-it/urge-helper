import { describe, expect, it } from "vitest";
import { chestReward, SHIELD_MAX, shieldDaysToSpend } from "../rewards";
import { practiceStreak } from "../counters";

const none = () => false;

describe("streak shields", () => {
  const start = "2026-01-01";
  it("covers a single missed yesterday when there's a streak behind it", () => {
    const active = new Set(["2026-01-01", "2026-01-02", "2026-01-03"]);
    expect(shieldDaysToSpend(active, "2026-01-05", none, start, 1)).toEqual(["2026-01-04"]);
  });
  it("covers a two-day gap only with two shields", () => {
    const active = new Set(["2026-01-01", "2026-01-02"]);
    expect(shieldDaysToSpend(active, "2026-01-05", none, start, 1)).toEqual([]);
    expect(shieldDaysToSpend(active, "2026-01-05", none, start, 2)).toEqual(["2026-01-04", "2026-01-03"]);
  });
  it("spends nothing when yesterday was practiced, with no shields, or with no streak to save", () => {
    const active = new Set(["2026-01-03", "2026-01-04"]);
    expect(shieldDaysToSpend(active, "2026-01-05", none, start, 2)).toEqual([]);
    expect(shieldDaysToSpend(new Set(["2026-01-02"]), "2026-01-04", none, start, 0)).toEqual([]);
    expect(shieldDaysToSpend(new Set(), "2026-01-04", none, start, 2)).toEqual([]);
  });
  it("skips days already covered (paused or shielded)", () => {
    const active = new Set(["2026-01-01"]);
    const covered = (d: string) => d === "2026-01-02";
    expect(shieldDaysToSpend(active, "2026-01-04", covered, start, 1)).toEqual(["2026-01-03"]);
  });
  it("a shielded day keeps the streak alive without adding to it", () => {
    const active = new Set(["2026-01-01", "2026-01-02", "2026-01-04"]);
    expect(practiceStreak(active, "2026-01-04", none, start)).toBe(1);
    expect(practiceStreak(active, "2026-01-04", (d) => d === "2026-01-03", start)).toBe(3);
  });
});

describe("weekly chest", () => {
  it("gives 20 to 40 light, the same for the same week, and a shield only with room", () => {
    for (const id of ["m1-s7", "m1-s14", "m2-s7", "x"]) {
      const r = chestReward(id, 0);
      expect(r.light).toBeGreaterThanOrEqual(20);
      expect(r.light).toBeLessThanOrEqual(40);
      expect(chestReward(id, 0)).toEqual(r);
      expect(r.shield).toBe(true);
    }
    expect(chestReward("m1-s7", SHIELD_MAX).shield).toBe(false);
  });
  it("varies between weeks", () => {
    const vals = new Set(Array.from({ length: 12 }, (_, i) => chestReward(`m${i}-s7`, 0).light));
    expect(vals.size).toBeGreaterThan(3);
  });
});
