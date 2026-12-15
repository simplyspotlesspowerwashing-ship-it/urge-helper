import { describe, expect, it } from "vitest";
import { buildSteps, canEndEarly, extend } from "./session-path";

const ids = (s: { id: string }[]) => s.map((x) => x.id);

describe("session path", () => {
  it("a mild habit urge: blocks then picture, blocker step before the plan", () => {
    expect(ids(buildSteps("habit", 3, false))).toEqual(["rate", "away", "why", "move", "blocks", "picture", "meaning", "lock", "plan"]);
  });
  it("skips the blocker step once a blocker is on", () => {
    expect(ids(buildSteps("stress", 2, true))).not.toContain("lock");
  });
  it("a strong urge locks down early, adds a hold and a longer move", () => {
    const s = buildSteps("lonely", 6, false);
    expect(ids(s)).toEqual(["rate", "away", "lock", "why", "move", "blocks", "reach", "hold", "meaning", "plan"]);
    expect(s.find((x) => x.id === "move")!.est).toBe("3 min");
  });
  it("no reflection mid-crisis, and breathing is never automatic", () => {
    for (const t of ["stress", "bored", "lonely", "down", "tired", "cue", "habit"] as const)
      for (const r of [2, 8]) {
        const s = ids(buildSteps(t, r, false));
        expect(s).not.toContain("journal");
        expect(s).not.toContain("forward");
        expect(s, `${t} ${r}`).not.toContain("breathe");
      }
  });
  it("no trigger falls back to habit", () => {
    expect(ids(buildSteps(null, null, false))).toEqual(ids(buildSteps("habit", null, false)));
  });
  it("keep going inserts extra rounds before the plan, then repeats the last", () => {
    let s = buildSteps("bored", 4, true);
    const r1 = extend(s, 0);
    expect(r1.steps[r1.at].id).toBe("walk");
    expect(ids(r1.steps).slice(-3)).toEqual(["walk", "blocks", "plan"]);
    s = r1.steps;
    const r2 = extend(s, 1);
    expect(ids(r2.steps).slice(-3)).toEqual(["picture", "dot", "plan"]);
    expect(ids(extend(r2.steps, 5).steps).slice(-3)).toEqual(["picture", "dot", "plan"]);
  });
  it("I'm OK now only from the move step, never on the plan", () => {
    const s = buildSteps("habit", 2, false);
    expect(canEndEarly(s, 2)).toBe(false);
    expect(canEndEarly(s, 3)).toBe(true);
    expect(canEndEarly(s, s.length - 1)).toBe(false);
  });
});
