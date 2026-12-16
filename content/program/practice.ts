/**
 * Extra practice after a program day, sized to the time the user said they have.
 *
 * Why this exists: in the Hands-off trial each weekly module took 45 to 60 minutes, and the
 * therapy programs in the 2025 meta-analysis ran 6 to 16 sessions. That meta-analysis also found
 * the number of sessions did not predict results, so more time is offered, never required.
 * What does track with results is practice between sessions: CBT homework done (Kazantzis 2016)
 * and mindfulness home practice (Parsons 2017). Hands-off users also said the weakest parts were
 * "too much reading" and "too many questions and typing tasks". So the extra time goes to doing
 * a skill, not to more reading, and every block can be skipped.
 */
export type DailyMinutes = 5 | 10 | 20;

export type PracticeKind = "exit" | "move" | "review" | "ifThen" | "chain" | "thought" | "values" | "activity";

export interface PracticeDef {
  title: string;
  /** What to do, in one line. */
  how: string;
  /** Why it's worth the time, in one line. No claims beyond the source. */
  why: string;
  minutes: number;
  /** Must match a Sources entry in SPEC.md. */
  source: string;
}

export const PRACTICE: Record<PracticeKind, PracticeDef> = {
  exit: {
    title: "Rehearse your exit",
    how: "Pick a risky time coming up. Set where the phone goes, where you go and what you do next, then walk it once.",
    why: "Across 94 studies, if-then plans helped people act on goals they already had. This one covers the hour after, not just the first move.",
    minutes: 4,
    source: "Implementation intentions meta-analysis",
  },
  move: {
    title: "Two minutes of movement",
    how: "Rate your energy, move for two minutes, rate it again.",
    why: "Short bouts of exercise lowered cravings in studies of other habits. Practicing it now makes it easier to reach for later.",
    minutes: 3,
    source: "Exercise and cravings meta-analysis",
  },
  review: {
    title: "Recall from earlier days",
    how: "Three questions from days you've already done. Answer from memory before you look.",
    why: "Pulling an idea back from memory, spread over days, keeps it far better than reading it again.",
    minutes: 2,
    source: "Testing and pretesting effects",
  },
  ifThen: {
    title: "One new if-then plan",
    how: "Name one risky moment from the last few days and decide exactly what you'll do when it comes.",
    why: "Across 94 studies, if-then plans helped people act on goals they already had.",
    minutes: 3,
    source: "Implementation intentions meta-analysis",
  },
  chain: {
    title: "Trace one urge",
    how: "Take a recent urge and write the links that led up to it, then mark the earliest place you could step off.",
    why: "Looking at what led up to the behavior is a standard step in the CBT programs that worked in trials.",
    minutes: 5,
    source: "Psychotherapy for problematic pornography use",
  },
  thought: {
    title: "Thought record",
    how: "Write down one thought that pushed you toward the habit, rate how true it felt, answer it, and rate it again.",
    why: "Doing the practice between sessions, and doing more of it, goes with better results in CBT.",
    minutes: 5,
    source: "Homework in CBT",
  },
  values: {
    title: "Values in action",
    how: "Pick one thing that matters to you and write one small thing you did, or will do, today that fits it.",
    why: "Acting on what matters to you, even with an urge present, is the core of the ACT program tested for this problem.",
    minutes: 3,
    source: "ACT for problematic pornography viewing",
  },
  activity: {
    title: "Plan something good",
    how: "Choose one enjoyable or useful thing to do tomorrow at a time you'd usually be at risk.",
    why: "Finding other ways to feel good was a full module of the tested web program this one is modeled on.",
    minutes: 3,
    source: "Hands-off RCT",
  },
};

/**
 * Blocks for each day of Unit 1, most useful first. The 10-minute plan gets the first block;
 * the 20-minute plan gets all three. The exit rehearsal starts on Day 4, the day cravings are taught.
 */
const SCHEDULE: Record<number, [PracticeKind, PracticeKind, PracticeKind]> = {
  1: ["move", "activity", "values"],
  2: ["activity", "move", "review"],
  3: ["chain", "review", "move"],
  4: ["exit", "review", "activity"],
  5: ["chain", "move", "review"],
  6: ["ifThen", "review", "move"],
  7: ["review", "exit", "ifThen"],
  8: ["move", "review", "activity"],
  9: ["values", "review", "ifThen"],
  10: ["thought", "review", "move"],
  11: ["ifThen", "review", "exit"],
  12: ["thought", "review", "values"],
  13: ["exit", "review", "activity"],
  14: ["review", "chain", "ifThen"],
};

/**
 * Blocks for Units 2 to 6, days 1 to 7. Each unit's practice follows its topic: chains while
 * mapping, if-then plans while building the setup, exits and movement for skills, thought records
 * for thoughts, values and activity for the long-term plan. Recall is in every week.
 */
const LATER: Record<number, [PracticeKind, PracticeKind, PracticeKind][]> = {
  2: [["chain", "review", "move"], ["chain", "review", "exit"], ["chain", "review", "ifThen"], ["move", "review", "chain"], ["thought", "review", "chain"], ["ifThen", "review", "chain"], ["review", "chain", "exit"]],
  3: [["ifThen", "review", "exit"], ["exit", "review", "ifThen"], ["ifThen", "review", "move"], ["ifThen", "review", "exit"], ["exit", "review", "activity"], ["ifThen", "review", "values"], ["review", "ifThen", "exit"]],
  4: [["exit", "review", "move"], ["move", "review", "exit"], ["move", "review", "activity"], ["values", "review", "exit"], ["exit", "review", "ifThen"], ["move", "review", "exit"], ["review", "exit", "move"]],
  5: [["thought", "review", "values"], ["thought", "review", "move"], ["thought", "review", "chain"], ["values", "review", "thought"], ["values", "review", "thought"], ["thought", "review", "exit"], ["review", "thought", "values"]],
  6: [["chain", "review", "values"], ["activity", "review", "values"], ["values", "review", "activity"], ["values", "review", "activity"], ["ifThen", "review", "exit"], ["review", "ifThen", "values"], ["review", "values", "activity"]],
};

/** How many extra blocks each daily-time choice adds after the core day (about 10 to 15 minutes). */
export const BLOCKS_FOR: Record<DailyMinutes, number> = { 5: 0, 10: 1, 20: 3 };

export function practiceFor(n: number, minutes: DailyMinutes, m = 1): PracticeKind[] {
  const row = m === 1 ? SCHEDULE[n] : LATER[m]?.[n - 1];
  if (!row) return [];
  return row.slice(0, BLOCKS_FOR[minutes] ?? 0);
}

/** The earlier days a recall block can draw on: Day 1 up to the day before. */
export function reviewDays(n: number): number[] {
  return Array.from({ length: Math.max(0, n - 1) }, (_, k) => k + 1);
}

/** Choice labels, used in onboarding and Settings. */
export const TIME_CHOICES: { value: DailyMinutes; label: string; detail: string }[] = [
  { value: 5, label: "About 12 min", detail: "The day's lesson, exercise and mission: about 10 to 15 minutes." },
  { value: 10, label: "About 15 min", detail: "The day, plus one practice block: a skill to do, not more reading." },
  { value: 20, label: "About 25 min", detail: "The day, plus three practice blocks." },
];

/** "about 15 minutes", for the plan summary. */
export function timeWords(m: DailyMinutes): string {
  return { 5: "about 12 minutes", 10: "about 15 minutes", 20: "about 25 minutes" }[m] ?? "about 15 minutes";
}
