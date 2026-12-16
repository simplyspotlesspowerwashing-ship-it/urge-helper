import type { ProgramDay } from "./types";

/**
 * The introduction: how the app works, done on the first day right before Day 1. It doesn't
 * count toward the one-day-a-day limit, so the first visit has more to do. Only the lesson and
 * the recall question are used; the exercise, mission, and reflection fields are unused.
 */
export const INTRO: ProgramDay = {
  module: 1,
  n: 0,
  title: "Start here",
  hook: "How the program works, in under a minute. Then Day 1.",
  cards: [
    "Welcome. This is the introduction, and Day 1 comes right after it, today. Each day takes about 10 to 15 minutes: a lesson with a few questions to think through about your own life, an exercise, and one small mission to try before tomorrow. Your place saves as you go. If you chose extra practice, short practice blocks come after the exercise.",
    {
      t: "flip",
      prompt: "Tap each one to see how it works.",
      items: [
        { front: "The path", back: "One day opens at a time. Missed days never count against you. The path waits." },
        { front: "Light", back: "Earned by doing things: finishing a day, doing your mission in real life, checking in, getting through an urge. Never for clean days, so being honest never costs you. Save it toward a reward you pick." },
        { front: "Chests", back: "Day 7 of each week ends with a chest: extra light, and a streak shield." },
        { front: "Shields", back: "A shield covers one missed day so your practice streak survives. You can hold two." },
        { front: "The Urge button", back: "Tap it any time an urge hits. It walks you through what to do, step by step." },
      ],
    },
    {
      t: "truefalse",
      items: [
        { s: "A slip resets your light to zero.", true: false, why: "Light only goes up. It counts practice. A slip is information, not a reset." },
        { s: "Spreading practice over days helps it stick better than cramming.", true: true, why: "The spacing effect is one of the most reliable findings in learning research. It's why days open one at a time." },
      ],
    },
    "Most people who try self-help programs stop early, and practice you don't do can't help. So there's one rule. Come back tomorrow, even if you only finish part of the day.",
  ],
  keyLine: "Come back tomorrow, even if you only finish part of the day.",
  check: {
    q: "What earns light?",
    options: ["Only days without watching", "Finishing days and answering questions", "Nothing; it's random"],
    answer: 1,
    why: "Light tracks practice. A hard day still counts if you show up.",
  },
  exercise: { kind: "reflect", prompt: "", placeholder: "" },
  mission: { title: "", detail: "" },
  reflection: "",
  sources: ["Spacing effect"],
};

export const INTRO_ID = "m1-s0";
