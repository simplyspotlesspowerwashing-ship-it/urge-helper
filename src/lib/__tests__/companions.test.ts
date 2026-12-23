import { describe, expect, it } from "vitest";
import { thinkQuestions } from "@content/program";
import { COMPANION_ANSWERS, COMPANION_ORDER } from "@content/companions";

describe("companions", () => {
  it("every reflection question in the course has an answer from all four", () => {
    const missing = thinkQuestions().filter((q) => !COMPANION_ORDER.every((c) => COMPANION_ANSWERS[q.key]?.[c]?.trim()));
    expect(missing.map((q) => q.key)).toEqual([]);
  });
  it("no answers for questions that don't exist, and no banned words", () => {
    const keys = new Set(thinkQuestions().map((q) => q.key));
    expect(Object.keys(COMPANION_ANSWERS).filter((k) => !keys.has(k))).toEqual([]);
    const all = JSON.stringify(COMPANION_ANSWERS);
    expect(all).not.toMatch(/smoking|no ads|hands-off/i);
  });
});
