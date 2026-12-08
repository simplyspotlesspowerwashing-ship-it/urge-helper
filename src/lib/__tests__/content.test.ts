import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { ALL_SESSIONS, BOOSTERS, getSession, lessonParagraphs, MODULES } from "@content/course";
import { PPCS6_ITEMS, scorePPCS6 } from "@content/ppcs6";

const spec = readFileSync("docs/SPEC.md", "utf8").replace(/\\([_*`\[\]()#>-])/g, "$1");

describe("course content matches SPEC.md word for word", () => {
  it("has 6 modules and 30 sessions", () => {
    expect(MODULES).toHaveLength(6);
    expect(ALL_SESSIONS).toHaveLength(30);
  });
  it("every lesson, exercise, and reflection appears in the spec", () => {
    for (const s of ALL_SESSIONS) {
      expect(spec).toContain(s.lesson);
      expect(spec).toContain(s.exercise);
      expect(spec).toContain(s.reflection);
    }
  });
  it("every key line is a sentence from its lesson", () => {
    for (const s of ALL_SESSIONS) expect(s.lesson).toContain(s.keyLine);
    const extra = getSession(5, 6);
    expect(extra.lesson).toContain(extra.keyLine);
  });
  it("paragraphing never changes a word", () => {
    for (const s of ALL_SESSIONS) {
      const paras = lessonParagraphs(s.lesson, s.keyLine);
      expect(paras.map((p) => p.text).join(" ")).toBe(s.lesson.replace(/\s+/g, " "));
      expect(paras.filter((p) => p.key)).toHaveLength(1);
    }
  });
  it("lessons stay under 400 words", () => {
    for (const s of ALL_SESSIONS) expect(s.lesson.split(/\s+/).length).toBeLessThan(400);
  });
  it("has 12 boosters", () => expect(BOOSTERS).toHaveLength(12));
});

describe("PPCS-6", () => {
  it("has 6 items and scores 6–42", () => {
    expect(PPCS6_ITEMS).toHaveLength(6);
    expect(scorePPCS6([1, 1, 1, 1, 1, 1])).toBe(6);
    expect(scorePPCS6([7, 7, 7, 7, 7, 7])).toBe(42);
    expect(() => scorePPCS6([8, 1, 1, 1, 1, 1])).toThrow();
    expect(() => scorePPCS6([1, 1])).toThrow();
  });
});
