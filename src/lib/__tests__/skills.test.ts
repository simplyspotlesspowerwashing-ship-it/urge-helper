import { describe, expect, it } from "vitest";
import { isSkill, isSuccess, pickReviewSkills, rankSkills, skillStats, SKILLS } from "../skills";
import type { SkillId, SkillUse } from "../types";

const use = (skill: SkillId, success: boolean | null, context: SkillUse["context"] = "review"): SkillUse => ({
  skill,
  success,
  context,
  at: "2026-01-01T00:00:00Z",
  day: "2026-01-01",
});

describe("skill success and score", () => {
  it("success: second rating 3 or below, or a drop of 3+", () => {
    expect(isSuccess(8, 3)).toBe(true);
    expect(isSuccess(9, 6)).toBe(true);
    expect(isSuccess(9, 7)).toBe(false);
    expect(isSuccess(5, null)).toBe(false);
  });
  it("score = (successes + 1) / (uses + 2)", () => {
    const s = skillStats([use("delay", true), use("delay", false), use("delay", true)]);
    expect(s.delay.uses).toBe(3);
    expect(s.delay.score).toBeCloseTo(3 / 5);
    expect(s.changeScene.score).toBe(0.5);
  });
  it("loads all 10 skills from the spec table, with urge surfing gone", () => {
    expect(SKILLS).toHaveLength(10);
    expect(SKILLS[0].name).toBe("Move");
    expect(SKILLS[1].name).toBe("Box breathing");
    expect(SKILLS[9].name).toBe("Body scan");
    expect(SKILLS.map((s) => s.name.toLowerCase()).join(" ")).not.toMatch(/surf/);
    expect(isSkill("urgeSurfing")).toBe(false);
    expect(isSkill("delay")).toBe(true);
  });
});

describe("ranking", () => {
  const all = () => true;
  it("defaults to changing the scene with no data", () => {
    const r = rankSkills({ stats: skillStats([]), unlocked: all, startingOrder: [], manual: null, hidden: [] });
    expect(r[0]).toBe("changeScene");
  });
  it("ignores saved ids of removed skills instead of throwing", () => {
    const stats = skillStats([use("delay", null, "practice"), use("delay", null, "practice"), use("urgeSurfing" as SkillId, true)]);
    const r = rankSkills({ stats, unlocked: all, startingOrder: ["urgeSurfing" as SkillId, "delay"], manual: ["urgeSurfing" as SkillId], hidden: [] });
    expect(r).toEqual(["delay"]);
  });
  it("only skills practiced twice join the rotation", () => {
    const stats = skillStats([use("boxBreathing", null, "practice")]);
    const r = rankSkills({ stats, unlocked: all, startingOrder: [], manual: null, hidden: [] });
    expect(r).toEqual(["changeScene"]);
  });
  it("ranking by score starts after 3 uses", () => {
    const uses = [
      ...Array(2).fill(use("changeScene", null, "practice")),
      ...Array(2).fill(use("delay", null, "practice")),
      use("delay", true),
      use("delay", true),
      use("delay", true),
      use("changeScene", false),
      use("changeScene", false),
      use("changeScene", false),
    ];
    const r = rankSkills({ stats: skillStats(uses), unlocked: all, startingOrder: [], manual: null, hidden: [] });
    expect(r[0]).toBe("delay");
    expect(r.at(-1)).toBe("changeScene");
  });
  it("respects manual order and hidden skills", () => {
    const uses = ["delay", "boxBreathing", "changeScene"].flatMap((s) => [use(s as SkillId, null, "practice"), use(s as SkillId, null, "practice")]);
    const r = rankSkills({ stats: skillStats(uses), unlocked: all, startingOrder: [], manual: ["boxBreathing", "delay"], hidden: ["delay"] });
    expect(r[0]).toBe("boxBreathing");
    expect(r).not.toContain("delay");
  });
  it("locked skills never appear", () => {
    const uses = [use("delay", null, "practice"), use("delay", null, "practice")];
    const r = rankSkills({ stats: skillStats(uses), unlocked: (id) => id !== "delay", startingOrder: [], manual: null, hidden: [] });
    expect(r).not.toContain("delay");
  });
  it("1 in 5 reviews uses the second-ranked skill", () => {
    const ranked: SkillId[] = ["delay", "changeScene"];
    const firsts = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => pickReviewSkills(ranked, i)[0]);
    expect(firsts.filter((x) => x === "changeScene")).toHaveLength(2);
    expect(pickReviewSkills(ranked, 4)).toEqual(["changeScene", "delay"]);
    expect(pickReviewSkills(["changeScene"], 4)).toEqual(["changeScene", "delay"]);
  });
});
