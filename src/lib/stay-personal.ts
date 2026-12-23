/**
 * What "Stay with me" shows is built from the user's own answers wherever there is one: their
 * reasons (onboarding), the gap sentence (Day 9), the letter for a hard night (Day 12), the signed
 * promise, their top values (Day 8) and their if-then plans. General lines fill the gaps. The
 * "I'm bored" list puts their own picks (Day 2, the Plan page, or typed in on the spot) first,
 * then ideas that fit the time of day. No food: eating to fill boredom just swaps one habit cue.
 */
import type { MetaShape } from "./db";
import type { IfThenPlan } from "./types";

/** One sentence per value card (onboarding and Day 8), so a single word never shows on its own. */
export const VALUE_LINES: Record<string, string> = {
  health: "You’re doing this for your health. Tonight counts toward it.",
  relationships: "The people you care about get a clearer, more present you.",
  "close relationships": "The people you care about get a clearer, more present you.",
  family: "Your family gets the version of you you’re working toward.",
  focus: "A clear head tomorrow starts with a quiet tonight.",
  honesty: "Nothing to hide tomorrow. That’s worth an hour.",
  "self-respect": "This is you keeping a promise to yourself.",
  faith: "You’re living by what you believe, one evening at a time.",
  "faith or spirituality": "You’re living by what you believe, one evening at a time.",
  learning: "Your mind is yours tonight. Spend it on something that grows you.",
  adventure: "The life you want is out there, not on a screen.",
  fitness: "Strong body, strong evening. Same discipline.",
  creativity: "Put the energy into making something instead.",
  "being dependable": "Someone who can count on themselves. That’s you tonight.",
  freedom: "Every evening like this, the habit has less say.",
  career: "Your goals need the energy this would take. Keep it.",
  community: "The people around you get the best of you.",
  goals: "Your goals need the energy this would take. Keep it.",
};

const lowerFirst = (s: string) => (s ? s[0].toLowerCase() + s.slice(1) : s);
const trimEnd = (s: string) => s.trim().replace(/[.,;:!]+$/, "");

export function personalLines(meta: Partial<MetaShape>, plans: IfThenPlan[], promise: string | null, today?: { ifText: string; thenText: string } | null): string[] {
  const out: string[] = [];
  // This morning's plan, in their words, comes first: it was written for this moment.
  if (today) out.push(`This morning you planned: if ${lowerFirst(trimEnd(today.ifText))}, then ${lowerFirst(trimEnd(today.thenText))}.`);
  for (const r of meta.reasons ?? []) if (r.trim()) out.push(`“${trimEnd(r)}”`);
  const who = meta.gap?.match(/^I want to be someone who (.+?), and this habit/)?.[1];
  if (who) out.push(`You want to be someone who ${who}. Tonight is part of that.`);
  const first = meta.letter?.text?.trim().match(/^[^.!?]+[.!?]?/)?.[0];
  if (first && first.length <= 140) out.push(`From your letter: “${trimEnd(first)}.”`);
  if (promise?.trim()) out.push(`You promised: “${trimEnd(promise)}.”`);
  const values = [...(meta.values?.ranked ?? []), ...(meta.valueCard ? [meta.valueCard] : [])];
  for (const v of values) {
    const l = VALUE_LINES[v.toLowerCase()];
    if (l) out.push(l);
  }
  for (const p of plans.filter((x) => !x.archived && x.ifText && x.thenText).slice(-2)) out.push(`Your plan: if ${lowerFirst(trimEnd(p.ifText))}, then ${lowerFirst(trimEnd(p.thenText))}.`);
  return [...new Set(out)];
}

export type DayPart = "morning" | "day" | "evening" | "night";
export const dayPart = (hour: number): DayPart => (hour >= 5 && hour < 11 ? "morning" : hour >= 11 && hour < 17 ? "day" : hour >= 17 && hour < 21 ? "evening" : "night");

export const BORED_IDEAS: Record<DayPart, string[]> = {
  morning: ["Get outside for 10 minutes", "Shower and get dressed", "Make your bed, open the blinds", "Start one task you’ve put off", "Go for a walk", "Do 20 squats", "Text a friend good morning"],
  day: ["Go for a walk", "Get out of the house: gym, library, café", "Do one chore start to finish", "Call or text a friend", "Work on something with your hands", "Do 20 squats", "Read a few pages, on paper"],
  evening: ["Go for a walk", "Call or text a friend", "Play a game with someone", "Tidy one room", "Work on something with your hands", "Take a hot shower", "Read a few pages, on paper", "Put on a show, on the TV"],
  night: ["Take a hot shower", "Get ready for bed", "Read a few pages, on paper", "Stretch for 5 minutes", "Lay out tomorrow’s clothes", "Tidy one surface", "Phone on the charger, lights out"],
};

/** Day 2's list to pick from: every idea once. */
export const BORED_CHOICES = [...new Set(Object.values(BORED_IDEAS).flat())];

/** Their own first, then ideas for this time of day, without repeats. */
export function boredOptions(hour: number, own: string[]): { own: string[]; ideas: string[] } {
  const mine = [...new Set(own.map((x) => x.trim()).filter(Boolean))];
  const seen = new Set(mine.map((x) => x.toLowerCase()));
  return { own: mine, ideas: BORED_IDEAS[dayPart(hour)].filter((x) => !seen.has(x.toLowerCase())) };
}
