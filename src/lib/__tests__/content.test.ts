import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { ALL_SESSIONS, BOOSTERS, getSession, lessonParagraphs, MODULES } from "@content/course";
import { sessionCount } from "@content/program";
import { UNIT_1 } from "@content/program/unit1";
import { SOURCES } from "@content/science";

// Units not yet rewritten as daily sessions still come from SPEC.md word for word.
const LEGACY = ALL_SESSIONS.filter((s) => !s.day);
const DAYS = ALL_SESSIONS.flatMap((s) => (s.day ? [s.day] : []));
import { PPCS6_ITEMS, scorePPCS6 } from "@content/ppcs6";

const spec = readFileSync("docs/SPEC.md", "utf8").replace(/\\([_*`\[\]()#>-])/g, "$1");

describe("course content matches SPEC.md word for word", () => {
  it("has 6 modules; written units have 15 daily sessions, the rest 5", () => {
    expect(MODULES).toHaveLength(6);
    expect(sessionCount(1)).toBe(15);
    expect(ALL_SESSIONS).toHaveLength(15 + 5 * 5);
  });
  it("every lesson, exercise, and reflection appears in the spec", () => {
    for (const s of LEGACY) {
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
    for (const s of LEGACY) {
      const paras = lessonParagraphs(s.lesson, s.keyLine);
      expect(paras.map((p) => p.text).join(" ")).toBe(s.lesson.replace(/\s+/g, " "));
      expect(paras.filter((p) => p.key)).toHaveLength(1);
    }
  });
  it("legacy lessons stay under 400 words", () => {
    for (const s of LEGACY) expect(s.lesson.split(/\s+/).length).toBeLessThan(400);
  });
  it("has 12 boosters", () => expect(BOOSTERS).toHaveLength(12));
});

describe("daily program days", () => {
  it("Unit 1 is days 1 to 15 in order", () => {
    expect(UNIT_1.map((d) => d.n)).toEqual(Array.from({ length: 15 }, (_, i) => i + 1));
    expect(UNIT_1.every((d) => d.module === 1)).toBe(true);
  });
  it("each day is a real session: 5 to 7 cards, about 190 to 650 words of reading", () => {
    for (const d of DAYS) {
      expect(d.cards.length).toBeGreaterThanOrEqual(5);
      expect(d.cards.length).toBeLessThanOrEqual(7);
      const words = d.cards.join(" ").split(/\s+/).length;
      expect(words, d.title).toBeGreaterThanOrEqual(190);
      expect(words, d.title).toBeLessThanOrEqual(650);
    }
  });
  it("the key line appears word for word in one card", () => {
    for (const d of DAYS) expect(d.cards.filter((c) => c.includes(d.keyLine)), d.title).toHaveLength(1);
  });
  it("the recall question has one valid answer and an explanation", () => {
    for (const d of DAYS) {
      expect(d.check.options.length).toBeGreaterThanOrEqual(3);
      expect(d.check.answer).toBeGreaterThanOrEqual(0);
      expect(d.check.answer).toBeLessThan(d.check.options.length);
      expect(new Set(d.check.options).size).toBe(d.check.options.length);
      expect(d.check.why.length).toBeGreaterThan(20);
    }
  });
  it("answers are not always in the same position", () => {
    expect(new Set(DAYS.map((d) => d.check.answer)).size).toBeGreaterThan(1);
  });
  it("every day has a mission, a reflection, and sources that exist", () => {
    for (const d of DAYS) {
      expect(d.mission.title && d.mission.detail, d.title).toBeTruthy();
      expect(d.reflection, d.title).toBeTruthy();
      expect(d.sources.length, d.title).toBeGreaterThan(0);
      for (const src of d.sources) expect(SOURCES.some((x) => x.label.startsWith(src)), `${d.title}: ${src}`).toBe(true);
    }
  });
  it("pick exercises have options", () => {
    for (const d of DAYS) if (d.exercise.kind === "pick") expect(d.exercise.options.length).toBeGreaterThan(2);
  });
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
