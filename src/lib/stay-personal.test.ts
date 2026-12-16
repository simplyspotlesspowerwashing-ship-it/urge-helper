import { describe, expect, it } from "vitest";
import { INTAKE_VALUES, VALUE_CARDS } from "@content/lists";
import { BORED_CHOICES, BORED_IDEAS, VALUE_LINES, boredOptions, dayPart, personalLines } from "./stay-personal";
import type { IfThenPlan } from "./types";

const plan = (ifText: string, thenText: string, archived = false) => ({ ifText, thenText, archived }) as IfThenPlan;

describe("personal lines for Stay with me", () => {
  it("builds lines from coursework answers, in order, without repeats", () => {
    const l = personalLines(
      {
        reasons: ["I want to sleep before midnight.", "I want to sleep before midnight", " "],
        gap: "I want to be someone who shows up for my kids, and this habit gets in the way by eating my evenings.",
        letter: { text: "Hey, you made it this far! Keep going tonight.", at: "x" },
        values: { ranked: ["Health", "Unknown"] } as never,
        valueCard: "Health",
      },
      [plan("It’s late and I’m in bed", "Phone goes to the kitchen."), plan("old", "x", true)],
      "No porn this week.",
    );
    expect(l).toEqual([
      "“I want to sleep before midnight”",
      "You want to be someone who shows up for my kids. Tonight is part of that.",
      "From your letter: “Hey, you made it this far.”",
      "You promised: “No porn this week.”",
      VALUE_LINES.health,
      "Your plan: if it’s late and I’m in bed, then phone goes to the kitchen.",
    ]);
  });
  it("skips a long letter opening and returns nothing for a new user", () => {
    expect(personalLines({ letter: { text: "a".repeat(200), at: "x" } }, [], null)).toEqual([]);
    expect(personalLines({}, [], "  ")).toEqual([]);
  });
  it("has a full sentence for every value the app offers", () => {
    for (const v of [...INTAKE_VALUES, ...VALUE_CARDS]) expect(VALUE_LINES[String(v).toLowerCase()], String(v)).toMatch(/\.$/);
  });
});

describe("I'm bored options", () => {
  it("splits the day by hour", () => {
    expect([4, 5, 10, 11, 16, 17, 20, 21, 0].map(dayPart)).toEqual(["night", "morning", "morning", "day", "day", "evening", "evening", "night", "night"]);
  });
  it("no bedtime ideas at midday, no food anywhere", () => {
    for (const p of ["morning", "day"] as const) expect(BORED_IDEAS[p].join(" ")).not.toMatch(/ready for bed|lights out|tomorrow/i);
    expect(BORED_CHOICES.join(" ")).not.toMatch(/eat|snack|food|cook|meal|order|takeout/i);
  });
  it("puts their own first and drops repeats", () => {
    const o = boredOptions(13, [" Go for a walk ", "Guitar", "guitar ", ""]);
    expect(o.own).toEqual(["Go for a walk", "Guitar", "guitar"]);
    expect(o.ideas).not.toContain("Go for a walk");
    expect(o.ideas.length).toBe(BORED_IDEAS.day.length - 1);
  });
  it("lists each choice once", () => {
    expect(new Set(BORED_CHOICES).size).toBe(BORED_CHOICES.length);
  });
});
