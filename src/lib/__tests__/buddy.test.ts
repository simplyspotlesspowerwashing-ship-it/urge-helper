import { describe, expect, it } from "vitest";
import { BUDDY_LINES, BUDDY_NOTIFICATION_TEXT } from "@content/buddy";
import { NOTIFICATION_TEXT } from "@content/notifications";
import { buddyLessonLine, buddyReminderText, buddySay, buddySituation, dayIndex, fill, type BuddyInput } from "../buddy";
import { BUDDY_LAST_REENTRY_TEXT, BUDDY_STREAK_RISK_TEXT, BUDDY_LESSON_DONE } from "@content/buddy";
import type { Reminder } from "../notify";

const base: BuddyInput = {
  today: "2026-12-14",
  hour: 10,
  morningOffered: true,
  morningDone: false,
  eveningDone: false,
  slipDays: new Set(),
  rodeToday: 0,
  streak: 0,
  away: 0,
};

describe("buddy situation", () => {
  it("a slip today comes first, even after riding out an urge", () => {
    expect(buddySituation({ ...base, slipDays: new Set(["2026-12-14"]), rodeToday: 2, eveningDone: true })).toBe("slipToday");
  });
  it("an urge ridden out today beats check-in nudges", () => {
    expect(buddySituation({ ...base, rodeToday: 1 })).toBe("rodeToday");
  });
  it("welcomes back after 2+ days away, until a check-in today", () => {
    expect(buddySituation({ ...base, away: 2 })).toBe("back");
    expect(buddySituation({ ...base, away: 5, morningDone: true })).toBe("morningDone");
    expect(buddySituation({ ...base, away: 1 })).toBe("morningDue");
  });
  it("a slip yesterday gets a fresh-start line until today's first check-in", () => {
    const y = { ...base, slipDays: new Set(["2026-12-13"]) };
    expect(buddySituation(y)).toBe("slipYesterday");
    expect(buddySituation({ ...y, morningDone: true })).toBe("morningDone");
  });
  it("morning nudge only in the morning and only when the morning check-in is offered", () => {
    expect(buddySituation({ ...base, hour: 7 })).toBe("morningDue");
    expect(buddySituation({ ...base, hour: 13 })).toBe("idle");
    expect(buddySituation({ ...base, hour: 9, morningOffered: false })).toBe("idle");
  });
  it("evening nudge from 5 pm through 3 am", () => {
    for (const h of [17, 22, 0, 3]) expect(buddySituation({ ...base, hour: h, morningDone: true })).toBe("eveningDue");
    expect(buddySituation({ ...base, hour: 4 })).toBe("morningDue");
  });
  it("evening done wins over everything but slips and rides", () => {
    expect(buddySituation({ ...base, hour: 21, eveningDone: true, streak: 6 })).toBe("eveningDone");
  });
  it("near a streak milestone (within 3 days) in the quiet afternoon", () => {
    expect(buddySituation({ ...base, hour: 14, streak: 5 })).toBe("streakNear");
    expect(buddySituation({ ...base, hour: 14, streak: 8 })).toBe("idle");
    expect(buddySituation({ ...base, hour: 14, streak: 120 })).toBe("idle");
  });
});

describe("buddy lines", () => {
  it("fills streak placeholders and never leaves braces", () => {
    expect(fill("{n}-day streak. {mark} is {left} away.", 5)).toBe("5-day streak. 7 is 2 away.");
    for (const [, e] of Object.entries(BUDDY_LINES)) for (const l of e.lines) expect(fill(l, 12)).not.toMatch(/[{}]/);
    expect(fill("{n} makes {next}", 4)).toBe("4 makes 5");
  });
  it("evening done with no streak says a plain line, not '0-day streak'", () => {
    const s = buddySay({ ...base, hour: 21, eveningDone: true, streak: 1 });
    expect(s.text).toBe("Day logged. See you tomorrow.");
    expect(s.text).not.toMatch(/\d-day/);
  });
  it("the same line all day, a different pick across days", () => {
    expect(dayIndex("2026-12-14", 3)).toBe(dayIndex("2026-12-14", 3));
    const picks = new Set(["2026-12-14", "2026-12-15", "2026-12-16"].map((d) => dayIndex(d, 3)));
    expect(picks.size).toBe(3);
  });
  it("slip action goes to the slip flow only when it wasn't walked through yet", () => {
    const slip = { ...base, slipDays: new Set(["2026-12-14"]) };
    expect(buddySay(slip).action?.href).toBe("/slip?day=2026-12-14");
    expect(buddySay({ ...slip, slipLogged: true }).action).toBeNull();
  });
  it("copy rules: no shame words, no human pretence, nothing explicit, no 'smoking'", () => {
    const all = [...Object.values(BUDDY_LINES).flatMap((e) => e.lines), ...Object.values(BUDDY_NOTIFICATION_TEXT).flat(), ...BUDDY_STREAK_RISK_TEXT, BUDDY_LAST_REENTRY_TEXT, ...Object.values(BUDDY_LESSON_DONE).flat()];
    const banned = /\b(broke|broken|failed|failure|disappoint|ashamed|shame|sad|miss(ed)? you|proud of you|thinking (about|of) you|porn|sex|smoking|minutes? (to|until) pass)\b/i;
    for (const l of all) expect(l, l).not.toMatch(banned);
    for (const e of Object.values(BUDDY_LINES)) expect(e.lines.length).toBeGreaterThanOrEqual(3);
  });
  it("has a buddy reminder for every reminder kind except milestones", () => {
    for (const k of Object.keys(NOTIFICATION_TEXT)) expect(BUDDY_NOTIFICATION_TEXT[k as keyof typeof BUDDY_NOTIFICATION_TEXT]?.length, k).toBeGreaterThan(0);
  });
});

describe("Duolingo-style mechanics", () => {
  it("streak at risk: from 7 pm, 2+ day streak, nothing logged today", () => {
    const e = { ...base, hour: 20, streak: 4, morningDone: false, activeToday: false };
    expect(buddySituation(e)).toBe("streakRisk");
    expect(buddySay(e).text).toMatch(/4|5/);
    expect(buddySay(e).action?.href).toBe("/checkin/evening");
    expect(buddySituation({ ...e, hour: 18 })).toBe("eveningDue");
    expect(buddySituation({ ...e, streak: 1 })).toBe("eveningDue");
    expect(buddySituation({ ...e, activeToday: true })).toBe("eveningDue");
    expect(buddySituation({ ...e, eveningDone: true, activeToday: true })).toBe("eveningDone");
  });
  it("a shield that covered yesterday is mentioned until today is active", () => {
    const e = { ...base, hour: 9, streak: 6, shieldCoveredYesterday: true, activeToday: false };
    expect(buddySituation(e)).toBe("shieldUsed");
    expect(buddySay(e).action?.href).toBe("/checkin/morning");
    expect(buddySay({ ...e, hour: 14 }).action?.href).toBe("/checkin/evening");
    expect(buddySituation({ ...e, activeToday: true, morningDone: true })).toBe("morningDone");
  });
  it("reminders: tonight's evening one names the streak; the last re-entry says they stop", () => {
    const list: Reminder[] = [
      { at: 1, kind: "evening", day: "2026-12-14" },
      { at: 2, kind: "evening", day: "2026-12-15" },
      { at: 3, kind: "reentry", day: "2026-12-16" },
      { at: 4, kind: "reentry", day: "2026-12-17" },
    ];
    const out = buddyReminderText(list, { today: "2026-12-14", streak: 5, activeToday: false });
    expect(out[0].text).toContain("5");
    expect(BUDDY_STREAK_RISK_TEXT.some((t) => t.replace("{n}", "5") === out[0].text)).toBe(true);
    expect(out[1].text).toBeUndefined();
    expect(out[2].text).toBeUndefined();
    expect(out[3].text).toBe(BUDDY_LAST_REENTRY_TEXT);
    expect(buddyReminderText(list, { today: "2026-12-14", streak: 5, activeToday: true })[0].text).toBeUndefined();
    expect(buddyReminderText(list, { today: "2026-12-14", streak: 1, activeToday: false })[0].text).toBeUndefined();
  });
  it("lesson-done line: first day, ordinary streak, milestone", () => {
    expect(BUDDY_LESSON_DONE.first).toContain(buddyLessonLine(1, "2026-12-14").text);
    expect(buddyLessonLine(7, "2026-12-14").text).toMatch(/^7/);
    expect(buddyLessonLine(5, "2026-12-14").text).toContain("5");
    for (const k of [0, 1, 2, 5, 7, 99]) expect(buddyLessonLine(k, "2026-12-15").text).not.toMatch(/[{}]/);
  });
  it("five reminder variants each, none repeated", () => {
    for (const [k, v] of Object.entries(BUDDY_NOTIFICATION_TEXT)) {
      expect(v.length, k).toBe(5);
      expect(new Set(v).size, k).toBe(5);
    }
  });
});
