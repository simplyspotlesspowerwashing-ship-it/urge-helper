import { describe, expect, it } from "vitest";
import { addDays } from "../appday";
import type { EveningCheckin } from "../types";
import { activityBuckets, expectVsActual, halfLine, knownThoughts, monthStats, toughestDays, toughestShared, type Activity } from "../worksheets";

const today = "2026-12-23";
const ev = (day: string, o: Partial<EveningCheckin> = {}): EveningCheckin => ({ kind: "evening", day, at: `${day}T21:00:00`, lapse: false, urges: "1-2", strongest: 3, triggers: [], halt: [], win: "", ...o });
const act = (day: string, o: Partial<Activity> = {}): Activity => ({ id: day + Math.random(), day, when: "Evening", what: "Walk", kind: "enjoy", expect: 4, at: "", ...o });

describe("activity planner", () => {
  it("splits upcoming from past-to-rate, and leaves rated ones out of both", () => {
    const b = activityBuckets([act(today), act(addDays(today, 1)), act(addDays(today, -1)), act(addDays(today, -2), { done: true, actual: 7 })], today);
    expect(b.ahead.map((a) => a.day)).toEqual([today, addDays(today, 1)]);
    expect(b.toRate.map((a) => a.day)).toEqual([addDays(today, -1)]);
  });
  it("needs 3 rated before comparing expected with actual; skipped ones count as planned, not rated", () => {
    expect(expectVsActual([act("a", { done: true, actual: 8 }), act("b", { done: true, actual: 6 })])).toBeNull();
    const r = expectVsActual([act("a", { done: true, actual: 8 }), act("b", { done: true, actual: 6, expect: 6 }), act("c", { done: true, actual: 5, expect: 2 }), act("d", { done: false })])!;
    expect(r).toMatchObject({ n: 3, planned: 4, done: 3, higher: 2, expect: 4, actual: 6.3 });
  });
});

describe("thinking traps", () => {
  it("offers recent thoughts from evenings and permission notes, deduped, newest first", () => {
    const t = knownThoughts([ev("2026-12-20", { chain: { situation: "", thought: "Just once", feeling: "", action: "", after: "" } }), ev("2026-12-22", { chain: { situation: "", thought: "I deserve it", feeling: "", action: "", after: "" } })], [{ thought: "Just once" }]);
    expect(t).toEqual(["I deserve it", "Just once"]);
  });
});

describe("toughest moments", () => {
  it("ranks slips above any urge, keeps urges of 6+, drops older than 60 days", () => {
    const days = toughestDays([ev(today, { strongest: 9 }), ev(addDays(today, -1), { lapse: true, strongest: 4 }), ev(addDays(today, -2), { strongest: 5 }), ev(addDays(today, -70), { lapse: true })], today);
    expect(days.map((d) => d.day)).toEqual([addDays(today, -1), today]);
  });
  it("shared triggers need 2+ days", () => {
    expect(toughestShared([ev("a", { triggers: ["Late night", "Bored"] }), ev("b", { triggers: ["Late night"] })])).toEqual([{ label: "Late night", n: 2 }]);
  });
});

describe("monthly review", () => {
  it("compares halves from logged days only, and says nothing with too few days", () => {
    const first = Array.from({ length: 5 }, (_, i) => ev(addDays(today, -29 + i), { strongest: 8 }));
    const second = Array.from({ length: 5 }, (_, i) => ev(addDays(today, -4 + i), { strongest: 4, lapse: i === 0 }));
    const m = monthStats([...first, ...second, ev(addDays(today, -40), { strongest: 10 })], [], today);
    expect(m).toMatchObject({ logged: 10, slips: 1, clear: 9 });
    expect(m.first).toMatchObject({ logged: 5, avgUrge: 8 });
    expect(m.second).toMatchObject({ logged: 5, avgUrge: 4 });
    expect(halfLine(m.first, m.second)).toMatch(/weaker in the second half: 4 on average, down from 8/);
    expect(halfLine({ ...m.first, logged: 3 }, m.second)).toBeNull();
  });
  it("a no-urge day counts as 0, not missing", () => {
    const m = monthStats([ev(today, { urges: "0", strongest: null })], [], today);
    expect(m.second.avgUrge).toBe(0);
  });
});
