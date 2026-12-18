import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { ALL_SESSIONS, BOOSTERS, getSession, lessonParagraphs, MODULES } from "@content/course";
import { cardText, dayMinutes, dayThinks, INTRO, isWeekEnd, programDay, reviewPool, sayMs, sessionCount, watchMinutes } from "@content/program";
import { UNIT_1 } from "@content/program/unit1";
import { WATCH_DRAFTS } from "@content/program/watch-drafts";
import { SOURCES } from "@content/science";
import { EXPLORE_LESSONS } from "@content/explore-lessons";

// Units not yet rewritten as daily sessions still come from SPEC.md word for word.
const LEGACY = ALL_SESSIONS.filter((s) => !s.day);
const DAYS = ALL_SESSIONS.flatMap((s) => (s.day ? [s.day] : []));
import { PPCS6_ITEMS, scorePPCS6 } from "@content/ppcs6";

const spec = readFileSync("docs/SPEC.md", "utf8").replace(/\\([_*`\[\]()#>-])/g, "$1");

describe("course content matches SPEC.md word for word", () => {
  it("has 6 modules: Unit 1 is 14 daily sessions (two 7-day weeks), Units 2 to 6 are one 7-day week each", () => {
    expect(MODULES).toHaveLength(6);
    expect(sessionCount(1)).toBe(14);
    for (const m of [2, 3, 4, 5, 6] as const) expect(sessionCount(m)).toBe(7);
    expect(ALL_SESSIONS).toHaveLength(14 + 5 * 7);
    expect(LEGACY).toHaveLength(0);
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
  it("Units 2 to 6 are days 1 to 7 in order, each ending on a review", () => {
    for (const m of [2, 3, 4, 5, 6] as const) {
      const days = ALL_SESSIONS.filter((s) => s.module === m).map((s) => s.day!);
      expect(days.map((d) => d.n)).toEqual([1, 2, 3, 4, 5, 6, 7]);
      expect(days.every((d) => d.module === m)).toBe(true);
      expect(days[6].title).toMatch(/review/i);
    }
  });
  it("every exercise kind from the original course is used somewhere", () => {
    const used = new Set(DAYS.map((d) => d.exercise.kind));
    for (const k of ["loop", "triggers", "chain", "halt", "topChains", "deviceChecklist", "roomRules", "timeRules", "feedAudit", "ifThen", "exitPlan", "distraction", "move", "reachOut", "practiceDay", "permission", "blewIt", "compassion", "replacements", "thoughtRecord", "reframe", "warningSigns", "balance", "rpPlan", "futurePlans", "maintenanceSetup"])
      expect(used.has(k as never), k).toBe(true);
  });
  it("Unit 1 is days 1 to 14 in order: two full 7-day weeks", () => {
    expect(UNIT_1.map((d) => d.n)).toEqual(Array.from({ length: 14 }, (_, i) => i + 1));
    expect(UNIT_1.every((d) => d.module === 1)).toBe(true);
    expect(UNIT_1.filter(isWeekEnd).map((d) => d.n)).toEqual([7, 14]);
    for (const d of UNIT_1.filter(isWeekEnd)) expect(d.title, `day ${d.n}`).toMatch(/review/i);
  });
  it("each day is a real session: 5 to 14 cards, about 190 to 1,100 words; Day 1 is the long one", () => {
    for (const d of DAYS) {
      const first = d.module === 1 && d.n === 1;
      expect(d.cards.length).toBeGreaterThanOrEqual(first ? 8 : 5);
      expect(d.cards.length).toBeLessThanOrEqual(first ? 16 : 14);
      const words = d.cards.map(cardText).join(" ").split(/\s+/).length;
      expect(words, d.title).toBeGreaterThanOrEqual(first ? 500 : 190);
      expect(words, d.title).toBeLessThanOrEqual(first ? 1200 : 1100);
    }
  });
  it("rewritten days make you think, and take 10 to 15 minutes: at least two written questions about your own life", () => {
    // Every day of the course, Day 1 to graduation.
    const deep = DAYS.filter((d) => d.n > 0);
    expect(deep.length).toBe(49);
    for (const d of deep) {
      const thinks = dayThinks(d.cards);
      expect(thinks.length, d.title).toBeGreaterThanOrEqual(2);
      for (const t of thinks) expect(t.compare.split(/\s+/).length, `${d.title}: ${t.q}`).toBeGreaterThanOrEqual(35);
      expect(dayMinutes(d), d.title).toBeGreaterThanOrEqual(10);
      expect(dayMinutes(d), d.title).toBeLessThanOrEqual(16);
    }
  });
  it("no day is a wall of text: at least one interactive card, and never two text cards in a row more than twice", () => {
    for (const d of DAYS) {
      expect(d.cards.some((c) => typeof c !== "string"), d.title).toBe(true);
      let runs = 0;
      for (let i = 1; i < d.cards.length; i++) if (typeof d.cards[i] === "string" && typeof d.cards[i - 1] === "string") runs++;
      expect(runs, d.title).toBeLessThanOrEqual(2);
    }
  });
  it("every day has a teaser for the day before", () => {
    for (const d of DAYS) {
      expect(d.hook.length, d.title).toBeGreaterThan(15);
      expect(d.hook, d.title).not.toMatch(/^tomorrow/i);
    }
  });
  it("interactive cards are valid", () => {
    for (const d of DAYS)
      for (const c of d.cards) {
        if (typeof c === "string") continue;
        if (c.t === "predict") {
          expect(c.answer, d.title).toBeGreaterThanOrEqual(0);
          expect(c.answer, d.title).toBeLessThan(c.options.length);
          expect(new Set(c.options).size).toBe(c.options.length);
        }
        if (c.t === "truefalse") {
          expect(c.items.length, d.title).toBeGreaterThanOrEqual(2);
          expect(c.items.some((i) => !i.true), `${d.title}: a true/false card that's all true teaches nothing`).toBe(true);
        }
        if (c.t === "flip") expect(c.items.length, d.title).toBeGreaterThanOrEqual(2);
        if (c.t === "stat") expect(SOURCES.some((x) => x.label.startsWith(c.source)), `${d.title}: ${c.source}`).toBe(true);
        if (c.t === "scene") {
          expect(c.options.length, d.title).toBeGreaterThanOrEqual(2);
          expect(c.options.length, d.title).toBeLessThanOrEqual(4);
          for (const o of c.options) expect(o.then.length, `${d.title}: ${o.text}`).toBeGreaterThan(40);
        }
        if (c.t === "sort") {
          expect(c.items.length, d.title).toBeGreaterThanOrEqual(3);
          expect(new Set(c.items.map((i) => i.g)).size, `${d.title}: a sort with one group teaches nothing`).toBe(2);
        }
        if (c.t === "watch") {
          // A video, not a reading card in disguise: scenes, at least two stops to answer, one to write.
          const says = c.steps.filter((s) => "say" in s);
          const asks = c.steps.flatMap((s) => ("ask" in s ? [s] : []));
          expect(says.length, d.title).toBeGreaterThanOrEqual(5);
          expect(asks.length, d.title).toBeGreaterThanOrEqual(2);
          expect(c.steps.filter((s) => "think" in s).length, d.title).toBeGreaterThanOrEqual(1);
          for (const a of asks) {
            expect(a.answer, a.ask).toBeLessThan(a.options.length);
            expect(new Set(a.options).size, a.ask).toBe(a.options.length);
            expect(a.why.length, a.ask).toBeGreaterThan(20);
          }
          // It opens and closes on a scene, never more than two stops in a row, and no caption runs too long to read under a picture.
          expect("say" in c.steps[0] && "say" in c.steps[c.steps.length - 1], d.title).toBe(true);
          for (let i = 2; i < c.steps.length; i++) expect(c.steps.slice(i - 2, i + 1).some((s) => "say" in s), `${d.title}: step ${i}`).toBe(true);
          for (const s of says) if ("say" in s) expect(s.say.split(/\s+/).length, s.say).toBeLessThanOrEqual(26);
          // Long enough to be worth it, short enough to hold attention.
          expect(watchMinutes(c), d.title).toBeGreaterThanOrEqual(3);
          expect(watchMinutes(c), d.title).toBeLessThanOrEqual(8);
        }
        if (c.t === "try") {
          expect(c.seconds, d.title).toBeGreaterThanOrEqual(15);
          expect(c.seconds, d.title).toBeLessThanOrEqual(90);
          if (c.after.includes("{n}")) expect(c.counter, `${d.title}: {n} needs a counter`).toBeTruthy();
        }
      }
  });
  it("lessons are something to do, not only to read: nearly every day has a scene, a sort, a live try or your own answers", () => {
    const hands = (d: (typeof DAYS)[number]) => d.cards.some((c) => typeof c !== "string" && ["scene", "sort", "try", "yours", "watch"].includes(c.t));
    const without = DAYS.filter((d) => !hands(d)).map((d) => `${d.module}:${d.n}`);
    expect(without.length, without.join(", ")).toBeLessThanOrEqual(1);
    const kinds = new Set(DAYS.flatMap((d) => d.cards.flatMap((c) => (typeof c === "string" ? [] : [c.t]))));
    for (const k of ["scene", "sort", "try", "yours"]) expect(kinds.has(k as never), k).toBe(true);
  });
  it("no two days in a row are built the same way", () => {
    const shape = (d: (typeof DAYS)[number]) => d.cards.map((c) => (typeof c === "string" ? "x" : c.t)).join(",");
    for (let i = 1; i < DAYS.length; i++) if (DAYS[i].module === DAYS[i - 1].module) expect(shape(DAYS[i]), `${DAYS[i].module}:${DAYS[i].n}`).not.toBe(shape(DAYS[i - 1]));
  });
  it("a lesson only brings back answers from an exercise that comes earlier in the course", () => {
    // Where each kind of answer is first collected: [unit, day]. Reasons come from onboarding.
    const first: Record<string, [number, number]> = {
      reason: [0, 0], jobs: [1, 2], roomRules: [1, 5], value: [1, 8], gap: [1, 9], triggers: [2, 2], chain: [2, 6],
      curfew: [3, 2], replacements: [3, 5], distractions: [4, 2], warningSigns: [6, 1],
    };
    for (const d of DAYS) for (const t of dayThinks(d.cards)) if (t.id) first[`think:${t.id}`] = [d.module, d.n];
    for (const d of DAYS)
      for (const c of d.cards) {
        if (typeof c === "string" || c.t !== "yours") continue;
        expect(first[c.from], `${d.title}: ${c.from} is collected somewhere`).toBeDefined();
        const [u, n] = first[c.from];
        expect(d.module > u || (d.module === u && d.n > n), `${d.module}:${d.n} brings back ${c.from}`).toBe(true);
        expect(c.fallback.length, `${d.title}: the fallback stands in for skipped answers`).toBeGreaterThan(40);
      }
  });
  it("every written answer has its own id, across the course and Explore", () => {
    const ids: string[] = [];
    for (const d of DAYS) for (const t of dayThinks(d.cards)) { expect(t.id, `${d.title}: think card needs an id`).toBeTruthy(); ids.push(t.id!); }
    for (const l of EXPLORE_LESSONS) for (const c of l.cards) if (typeof c !== "string" && c.t === "think") { expect(c.id, `${l.title}: think card needs an id`).toBeTruthy(); ids.push(c.id!); }
    expect(new Set(ids).size).toBe(ids.length);
  });
  it("the key line appears word for word in one text card", () => {
    for (const d of DAYS) expect(d.cards.filter((c) => typeof c === "string" && c.includes(d.keyLine)), d.title).toHaveLength(1);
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

describe("questions can't be answered by position", () => {
  const all = [1, 2, 3, 4, 5, 6].flatMap((m) => Array.from({ length: sessionCount(m as 1) }, (_, i) => programDay(m as 1, i + 1)!));
  it("no answer position holds more than half the right answers", () => {
    const qs = all.flatMap((d) => [d.check, ...d.cards.flatMap((c) => (typeof c !== "string" && c.t === "predict" ? [c] : []))]);
    const counts = [0, 0, 0];
    for (const q of qs) counts[q.answer]++;
    for (const n of counts) expect(n / qs.length).toBeLessThanOrEqual(0.5);
  });
  it("every review day ends on its own reflection, and no mission repeats", () => {
    const reflections = all.filter(isWeekEnd).map((d) => d.reflection);
    expect(new Set(reflections).size).toBe(reflections.length);
    const missions = all.map((d) => d.mission.title);
    expect(new Set(missions).size).toBe(missions.length);
  });
});

describe("introduction and lesson wording", () => {
  it("the introduction is day 0, has a valid key line and a check, and isn't a week end", () => {
    expect(programDay(1, 0)).toBe(INTRO);
    expect(isWeekEnd(INTRO)).toBe(false);
    expect(INTRO.cards.filter((c) => typeof c === "string" && c.includes(INTRO.keyLine))).toHaveLength(1);
    expect(INTRO.check.answer).toBeLessThan(INTRO.check.options.length);
    for (const src of INTRO.sources) expect(SOURCES.some((x) => x.label.startsWith(src))).toBe(true);
  });
  it("lesson text names no trial or app, never says smoking, and never promises a few minutes a day", () => {
    const texts = [...[INTRO, ...DAYS].flatMap((d) => [...d.cards.map(cardText), d.mission.detail, d.exercise.prompt]), ...LEGACY.map((l) => `${l.lesson} ${l.exercise}`)];
    for (const t of texts) {
      expect(t, t.slice(0, 60)).not.toMatch(/hands-off|smok|smoke free/i);
      expect(t, t.slice(0, 60)).not.toMatch(/(five|5|eight|8) (to (eight|8) )?minutes a day|about (five|5) (to (eight|8) )?minutes|(three|3) minutes/i);
    }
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

describe("video lessons", () => {
  it("a caption stays up long enough to read, longer for longer captions", () => {
    expect(sayMs("Short.")).toBe(4000);
    const long = "Repeat the loop in the same setting enough, and the cue starts the routine before you've decided anything.";
    expect(sayMs(long)).toBeGreaterThan(6000);
    expect(sayMs(long)).toBeGreaterThan(sayMs("Then the routine: what you do."));
  });
  it("only reading-heavy days get a video, and never two days in a row", () => {
    const all = [1, 2, 3, 4, 5, 6].flatMap((m) => Array.from({ length: sessionCount(m as 1) }, (_, i) => programDay(m as 1, i + 1)!));
    const has = all.map((d) => d.cards.some((c) => typeof c !== "string" && c.t === "watch"));
    expect(has.some(Boolean)).toBe(true);
    for (let i = 1; i < has.length; i++) expect(has[i] && has[i - 1], `${all[i].module}:${all[i].n}`).toBe(false);
    expect(programDay(1, 1)!.cards.some((c) => typeof c !== "string" && c.t === "watch"), "Day 1 stays hands-on").toBe(false);
  });
  it("draft videos meet the same rules, keep their day's written-answer ids, and never land on back-to-back days", () => {
    for (const { module, n, card } of WATCH_DRAFTS) {
      const day = programDay(module as 1, n)!;
      const where = `${module}:${n} ${card.title}`;
      expect(day, where).toBeTruthy();
      expect(module, `${where}: Unit 1 stays hands-on`).toBeGreaterThan(1);
      const says = card.steps.flatMap((s) => ("say" in s ? [s] : []));
      const asks = card.steps.flatMap((s) => ("ask" in s ? [s] : []));
      const thinks = card.steps.flatMap((s) => ("think" in s ? [s.think] : []));
      expect(says.length, where).toBeGreaterThanOrEqual(5);
      expect(asks.length, where).toBeGreaterThanOrEqual(2);
      expect(thinks.length, where).toBeGreaterThanOrEqual(1);
      for (const a of asks) {
        expect(a.answer, a.ask).toBeLessThan(a.options.length);
        expect(new Set(a.options).size, a.ask).toBe(a.options.length);
        expect(a.why.length, a.ask).toBeGreaterThan(20);
      }
      expect("say" in card.steps[0] && "say" in card.steps[card.steps.length - 1], where).toBe(true);
      for (let i = 2; i < card.steps.length; i++) expect(card.steps.slice(i - 2, i + 1).some((s) => "say" in s), `${where}: step ${i}`).toBe(true);
      for (const s of says) expect(s.say.split(/\s+/).length, s.say).toBeLessThanOrEqual(26);
      expect(watchMinutes(card), where).toBeGreaterThanOrEqual(3);
      expect(watchMinutes(card), where).toBeLessThanOrEqual(8);
      // A written answer moved into a video keeps its id, so later lessons that bring it back still find it.
      const ids = new Set(dayThinks(day.cards).map((t) => t.id));
      for (const t of thinks) expect(ids.has(t.id), `${where}: ${t.id}`).toBe(true);
    }
    const all = [1, 2, 3, 4, 5, 6].flatMap((m) => Array.from({ length: sessionCount(m as 1) }, (_, i) => programDay(m as 1, i + 1)!));
    const has = all.map((d) => d.cards.some((c) => typeof c !== "string" && c.t === "watch") || WATCH_DRAFTS.some((w) => w.module === d.module && w.n === d.n));
    for (let i = 1; i < has.length; i++) expect(has[i] && has[i - 1], `${all[i].module}:${all[i].n}`).toBe(false);
    // Few, on purpose: a change of pace, not the format of the course.
    expect(has.filter(Boolean).length).toBeLessThanOrEqual(6);
  });
  it("a video's questions come back in later reviews", () => {
    const pool = reviewPool(2, 2).map((q) => q.q);
    expect(pool).toContain("Getting into bed with the phone. Which part of the loop is that?");
  });
});
