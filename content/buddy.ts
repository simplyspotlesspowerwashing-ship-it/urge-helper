/**
 * The check-in buddy's lines. SPEC.md "Check-in buddy".
 *
 * The buddy is automated and says so. Every line is pre-written here; the app only picks one
 * from the person's own on-device check-ins. Rules for every line:
 * - No guilt or shame (no "you broke your streak", no sad faces). Self-blame after a lapse
 *   is linked to more lapses (the abstinence violation effect).
 * - No pretending to be a person ("I was thinking about you", "I'm proud of you").
 * - Nothing explicit: a line can show on a lock screen.
 * - One short ask at most, tied to a button.
 * - Never the word "smoking"; never promise an urge passes in a set time.
 */
export type BuddyMood = "hi" | "cheer" | "calm";

export type BuddySituation =
  | "slipToday"
  | "slipYesterday"
  | "rodeToday"
  | "back"
  | "eveningDone"
  | "eveningDue"
  | "morningDue"
  | "morningDone"
  | "streakNear"
  | "streakRisk"
  | "shieldUsed"
  | "idle";

export const DEFAULT_BUDDY_NAME = "Tide";

/** Three or more variants each, so the same line doesn't repeat day after day. `{n}` and `{mark}` are filled in. */
export const BUDDY_LINES: Record<BuddySituation, { mood: BuddyMood; lines: string[] }> = {
  slipToday: {
    mood: "calm",
    lines: [
      "Today had a slip. It's one day, not the whole story. Writing down what led to it is the most useful next step.",
      "A slip shows where the plan needs work. Let's look at what set it off, then let today end.",
      "You logged it instead of hiding it. That honesty is what makes the next attempt better.",
    ],
  },
  slipYesterday: {
    mood: "calm",
    lines: [
      "New day. Yesterday doesn't decide today. A 30-second check-in sets you up.",
      "Yesterday was hard. Today is a clean page. Start with the morning check-in.",
      "Back at it. That's the part that counts. One check-in to start.",
    ],
  },
  rodeToday: {
    mood: "cheer",
    lines: [
      "You rode out an urge today. That's the exact skill this is built on.",
      "An urge came, and you used the tool instead. Each time is practice.",
      "Urge ridden out today. Worth noticing what helped, so you can do it again.",
    ],
  },
  back: {
    mood: "hi",
    lines: [
      "Good to see you. No catching up needed: one check-in and you're back on track.",
      "Welcome back. Start small today: one check-in.",
      "Picking it back up is the hard part, and you just did. One check-in to start.",
    ],
  },
  eveningDone: {
    mood: "cheer",
    lines: [
      "Day logged. {n}-day streak. See you tomorrow.",
      "That's today done. {n}-day streak. Rest well.",
      "Checked in. {n} days running. Tomorrow, same time.",
    ],
  },
  eveningDue: {
    mood: "hi",
    lines: [
      "How did today go? One minute to log it.",
      "Before the day ends: a one-minute check-in.",
      "Evening check-in is open. Close the day out.",
    ],
  },
  morningDue: {
    mood: "hi",
    lines: [
      "Morning. 30 seconds to size up today and pick your plan.",
      "New day. Three quick questions and you're set.",
      "Start the day with a plan: a 30-second check-in.",
    ],
  },
  morningDone: {
    mood: "cheer",
    lines: [
      "Morning check-in done. Your plan is set. If an urge hits, the Urge button is one tap away.",
      "You're set for today. The evening check-in opens any time.",
      "Plan's ready. Check back in this evening.",
    ],
  },
  streakNear: {
    mood: "cheer",
    lines: [
      "{n} days in a row. {left} more to reach {mark}.",
      "{n}-day streak. {mark} is {left} away.",
      "{n} days running. Keep it going toward {mark}.",
    ],
  },
  streakRisk: {
    mood: "hi",
    lines: [
      "Your {n}-day streak is still open today. One check-in keeps it going.",
      "{n} days so far. A one-minute check-in tonight makes it {next}.",
      "Today isn't logged yet. One check-in keeps your {n}-day streak.",
    ],
  },
  shieldUsed: {
    mood: "calm",
    lines: [
      "A streak shield covered yesterday, so your {n}-day streak is safe. Today counts again.",
      "Yesterday was covered by a shield. Streak intact at {n}. One check-in today.",
      "Shield used for yesterday. Your {n} days are still yours.",
    ],
  },
  idle: {
    mood: "hi",
    lines: [
      "Here when you need a check-in.",
      "A check-in any time today keeps the streak going.",
      "Check in when you're ready.",
    ],
  },
};

/**
 * Buddy-voiced reminder bodies, used instead of the plain ones when the buddy is on.
 * Lock-screen safe. Five each, rotated by day of the month, so the same text doesn't land
 * two days running: Duolingo's notification research (Yancey & Settles, KDD 2020) found a
 * template works less each time it repeats, and novelty brings it back.
 */
export const BUDDY_NOTIFICATION_TEXT: Record<"morning" | "session" | "risky" | "evening" | "reentry" | "rescore", string[]> = {
  morning: [
    "Morning. 30 seconds to plan today?",
    "New day. Quick check-in?",
    "Three questions and your day is set.",
    "Good morning. How's today looking?",
    "Plan today before it plans you. 30 seconds.",
  ],
  session: [
    "Today's lesson is ready when you are.",
    "A few minutes for today's lesson?",
    "Next lesson's open.",
    "Your next day on the path is ready.",
    "Short lesson waiting. A few minutes.",
  ],
  risky: [
    "This is usually a harder time. Your plan is ready.",
    "Heads up: tricky hour coming. Plan's ready.",
    "Harder time of day. One tap if you need it.",
    "This hour is often the tough one. Your plan is one tap away.",
    "Coming up on a harder time. You've got a plan.",
  ],
  evening: [
    "How did today go? One minute.",
    "Close out the day with a check-in?",
    "Evening check-in's open.",
    "One minute to log today.",
    "Before bed: how was today?",
  ],
  reentry: [
    "No catching up needed. One check-in to restart.",
    "Whenever you're ready, one check-in.",
    "Picking it back up takes one minute.",
    "Starting again is part of it. One check-in.",
    "Your plan's still here. One minute to restart.",
  ],
  rescore: [
    "Your monthly check-up is ready.",
    "Six questions to see how far you've come.",
    "Monthly check-up's open.",
    "Time for your monthly check-up.",
    "See what changed this month. Six questions.",
  ],
};

/** Evening reminder when today isn't logged and a streak of 2+ days would end. `{n}` is the streak. */
export const BUDDY_STREAK_RISK_TEXT = [
  "Your {n}-day streak is still open today. One check-in keeps it.",
  "{n} days in a row so far. One minute keeps it going.",
  "Today isn't logged yet. A quick check-in keeps your {n}-day streak.",
];

/**
 * The last re-entry reminder before they stop (the scheduler sends at most 2 in a row).
 * Duolingo found that saying so plainly brought more people back than another nudge.
 */
export const BUDDY_LAST_REENTRY_TEXT = "I'll stop the reminders for now. Your plan is here whenever you open the app.";

/** On the screen after a lesson. `{n}` is the practice streak. */
export const BUDDY_LESSON_DONE = {
  first: ["First one done. That's how every streak starts.", "Day one of practice, logged."],
  streak: ["{n} days of practice in a row.", "{n}-day streak. Same time tomorrow?", "That's {n} days running."],
  milestone: ["{n} days in a row. That's a milestone.", "{n}-day streak reached."],
};
