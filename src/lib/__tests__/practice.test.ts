import { describe, expect, it } from "vitest";
import { BLOCKS_FOR, PRACTICE, TIME_CHOICES, pickReview, programDay, practiceFor, reviewPool, sessionCount, type PracticeKind } from "@content/program";
import { SOURCES } from "@content/science";

const DAYS = Array.from({ length: sessionCount(1) }, (_, i) => i + 1);

describe("practice blocks", () => {
  it("5 minutes adds nothing, 10 adds one block, 20 adds three", () => {
    for (const n of DAYS) {
      expect(practiceFor(n, 5)).toEqual([]);
      expect(practiceFor(n, 10)).toHaveLength(1);
      expect(practiceFor(n, 20)).toHaveLength(3);
      expect(practiceFor(n, 20)[0]).toBe(practiceFor(n, 10)[0]);
    }
    expect(BLOCKS_FOR).toEqual({ 5: 0, 10: 1, 20: 3 });
  });

  it("the introduction and unknown days get no blocks", () => {
    expect(practiceFor(0, 20)).toEqual([]);
    expect(practiceFor(99, 20)).toEqual([]);
  });

  it("no block repeats within a day", () => {
    for (const n of DAYS) expect(new Set(practiceFor(n, 20)).size, `day ${n}`).toBe(3);
  });

  it("the exit rehearsal waits for Day 4, when cravings are taught", () => {
    expect(programDay(1, 4)?.title).toBe("How a craving works");
    for (const n of DAYS.filter((n) => n < 4)) expect(practiceFor(n, 20)).not.toContain("exit");
    expect(practiceFor(4, 10)).toEqual(["exit"]);
  });

  it("recall never runs on Day 1, and runs only when there are earlier questions", () => {
    expect(practiceFor(1, 20)).not.toContain("review");
    for (const n of DAYS) if (practiceFor(n, 20).includes("review")) expect(reviewPool(n).length, `day ${n}`).toBeGreaterThan(0);
  });

  it("every kind is used, and the added time stays within the choice", () => {
    const used = new Set(DAYS.flatMap((n) => practiceFor(n, 20)));
    expect([...used].sort()).toEqual((Object.keys(PRACTICE) as PracticeKind[]).sort());
    for (const n of DAYS) {
      // Core day is about 3 to 5 minutes.
      expect(practiceFor(n, 10).reduce((t, k) => t + PRACTICE[k].minutes, 0) + 5, `day ${n}`).toBeLessThanOrEqual(10);
      expect(practiceFor(n, 20).reduce((t, k) => t + PRACTICE[k].minutes, 0) + 5, `day ${n}`).toBeLessThanOrEqual(20);
    }
  });

  it("every block cites a source that exists, and no copy names the trial", () => {
    for (const [k, p] of Object.entries(PRACTICE)) {
      expect(SOURCES.some((x) => x.label.startsWith(p.source)), `${k}: ${p.source}`).toBe(true);
      const text = `${p.title} ${p.how} ${p.why}`.toLowerCase();
      expect(text, k).not.toMatch(/hands-off|smok/);
    }
    expect(TIME_CHOICES.map((c) => c.value)).toEqual([5, 10, 20]);
  });
});

describe("recall review", () => {
  it("draws only from earlier days", () => {
    for (const n of DAYS) for (const q of reviewPool(n)) expect(q.from).toBeLessThan(n);
    expect(reviewPool(1)).toEqual([]);
  });

  it("every question has a valid answer", () => {
    for (const q of reviewPool(15)) {
      expect(q.answer).toBeGreaterThanOrEqual(0);
      expect(q.answer).toBeLessThan(q.options.length);
      expect(q.why.length).toBeGreaterThan(0);
      expect(q.q, q.q).not.toMatch(/^guess/i);
    }
  });

  it("picks three distinct questions, one from yesterday, and is stable for a seed", () => {
    for (const n of DAYS.filter((n) => n >= 3)) {
      for (const seed of [1, 7, 12345]) {
        const qs = pickReview(n, seed);
        expect(qs, `day ${n}`).toHaveLength(3);
        expect(new Set(qs.map((q) => q.q)).size).toBe(3);
        expect(qs[0].from).toBe(n - 1);
        expect(pickReview(n, seed)).toEqual(qs);
      }
    }
  });

  it("covers older days across seeds (spacing)", () => {
    const froms = new Set<number>();
    for (let seed = 0; seed < 50; seed++) for (const q of pickReview(10, seed)) froms.add(q.from);
    expect(froms.size).toBeGreaterThanOrEqual(6);
  });
});
