/**
 * Option lists. Each list is taken from the wording in docs/SPEC.md (the exercise or
 * lesson text named in the comment). Lists the spec leaves open are marked "not in spec"
 * and kept short and neutral, for review in the content pass.
 */

/** Module 1 Session 1 exercise. */
export const JOBS = [
  "Stress relief",
  "Boredom",
  "Loneliness",
  "Sleep",
  "Reward",
  "Escape",
  "Curiosity",
  "Habit with no clear reason",
  "Other",
];

/** Module 1 Session 3 exercise: 15 value cards. */
export const VALUE_CARDS = [
  "Health",
  "Close relationships",
  "Family",
  "Focus",
  "Honesty",
  "Self-respect",
  "Faith or spirituality",
  "Learning",
  "Adventure",
  "Fitness",
  "Creativity",
  "Being dependable",
  "Freedom",
  "Career",
  "Community",
];

/** Onboarding "Your why": one value card from this list. */
export const INTAKE_VALUES = ["Health", "Relationships", "Focus", "Faith", "Self-respect", "Family", "Goals"];

/** Onboarding risk map. Times and devices are not itemized in the spec. */
export const RISK_MAP = {
  times: ["Morning", "Afternoon", "Evening", "Late night"],
  places: ["Bedroom", "Bathroom", "Alone at home"],
  moods: ["Bored", "Stressed", "Lonely", "Angry", "Tired"],
  devices: ["Phone", "Computer", "Tablet"],
  situations: ["After an argument", "Late at night", "After drinking"],
} as const;
export type RiskGroup = keyof typeof RISK_MAP;
export const RISK_GROUP_LABELS: Record<RiskGroup, string> = {
  times: "Times of day",
  places: "Places",
  moods: "Moods",
  devices: "Devices",
  situations: "Situations",
};

/** Onboarding "Your pattern". Answer ranges are not in spec. */
export const FREQUENCY = [
  "Not at all",
  "Less than once a week",
  "1–2 times a week",
  "3–6 times a week",
  "About daily",
  "More than once a day",
];
export const DURATION = ["Under 6 months", "6 months to 2 years", "Over 2 years"];
export const ATTEMPTS = ["None", "1–2", "3+"];
export const LONGEST_STREAK = ["Under a week", "1–4 weeks", "1–3 months", "Over 3 months"];

/** Module 2 Session 4 lesson. */
export const HALT = ["Hungry", "Angry", "Lonely", "Tired", "Bored", "Stressed"];

/** Module 3 Session 2 lesson. */
export const ROOM_RULES = [
  "The phone charges outside the bedroom",
  "The laptop stays in a shared room",
  "The door stays open when I'm on a device",
];

/** Module 3 Session 4 exercise. */
export const FEED_ACTIONS = ["Delete", "Log out", "Mute or unfollow accounts", "Turn off explore pages", "Set a time limit"];

/** Module 4 Session 2 exercise examples. */
export const DISTRACTIONS = ["Shower", "Push-ups", "Walk", "Cooking", "A call", "An instrument", "Cleaning one thing"];

/** Module 4 Session 3 exercise. */
export const MOVEMENTS = ["Squats", "A walk", "Stairs"];

/** Module 5 Session 1 lesson. */
export const PERMISSION_THOUGHTS = [
  "Just once.",
  "I deserve it.",
  "I'll only look for a minute.",
  "It's been a while, I've earned it.",
  "No one will know.",
];

/** Module 5 Session 2 exercise example. */
export const BLEW_IT_EXAMPLES = ["One slip is information, not a verdict"];

/** Module 5 Session 3 exercise. */
export const COMPASSION_SCRIPT = ["This is hard right now.", "Other people struggle with this too.", "What do I need right now?"];

/** Module 5 Session 4 exercise. */
export const REPLACEMENTS = [
  "Exercise",
  "Music",
  "A call",
  "A hobby",
  "Cooking",
  "Time outside",
  "A game with friends",
  "A good meal",
];

/** Module 6 Session 1 lesson, plus the two the app can detect from logs. */
export const WARNING_SIGNS = [
  "Skipping check-ins",
  "Sleeping badly",
  "Pulling away from people",
  "Keeping secrets",
  'Reinstalling an app "just to check"',
  "Testing myself to prove I'm fine",
  "Urges getting stronger",
];
/** Warning signs the app can watch for on its own. */
export const DETECTABLE_SIGNS: Record<string, "missedCheckins" | "risingUrges" | "badSleep"> = {
  "Skipping check-ins": "missedCheckins",
  "Urges getting stronger": "risingUrges",
  "Sleeping badly": "badSleep",
};

/** Module 6 Session 2 exercise. */
export const BALANCE_AREAS = ["Sleep", "Movement", "Connection", "Fun", "Purpose"];

/** Module 6 Session 4 lesson. */
export const FUTURE_RISKS = [
  "Holidays",
  "Travel",
  "A breakup",
  "Exam or work stress",
  "A big win when I feel I've earned a reward",
  "Long stretches alone",
  'Complacency: "I\'m fixed, I don\'t need any of this"',
];

/** Module 3 Session 5 exercise: extra plans offered. */
export const EXTRA_PLAN_SITUATIONS = ["Travel", "Being home alone", "Weekends"];

/** Slip protocol step 3. */
export const SLIP_CHOSE = "Nothing was missing. I chose to do it.";
export const SLIP_MISSING = [
  "No plan for this situation",
  "The plan didn't work",
  "Didn't use the tools",
  SLIP_CHOSE,
  "Something else",
];

/** Urge review escalation choices (SPEC.md Settings: Escalation step). */
export const ESCALATIONS = {
  outside: "Go outside for 10 minutes",
  shower: "A cold shower",
  partner: "Text your person",
  wait: "Wait 10 more minutes",
} as const;
export type EscalationId = keyof typeof ESCALATIONS;

/** Day 1 first plan: risky moments (as the "if" of a plan) and first moves (the "then"). */
/** `tag` matches the Urge tool's time buckets, so the plan comes up first at that time of day. */
export const FIRST_PLAN_MOMENTS: { label: string; ifText: string; tag?: "Morning" | "Afternoon" | "Evening" | "Late night" }[] = [
  { label: "Late at night, in bed", ifText: "it's late and I'm in bed with my phone", tag: "Late night" },
  { label: "Home alone", ifText: "I'm home alone" },
  { label: "After a stressful day", ifText: "I've had a stressful day", tag: "Evening" },
  { label: "Bored, nothing to do", ifText: "I'm bored with nothing to do" },
  { label: "Weekend afternoons", ifText: "it's a weekend afternoon", tag: "Afternoon" },
  { label: "Right after waking", ifText: "I've just woken up", tag: "Morning" },
];
/** Module 4, lesson 1 "Change the situation": the three parts of an exit plan, as then-clauses. */
export const EXIT_PHONE: { label: string; text: string }[] = [
  { label: "Charging outside the bedroom", text: "the phone goes on the charger outside my bedroom" },
  { label: "In another room", text: "the phone goes in another room" },
  { label: "Blocker on, then put away", text: "I turn the blocker on and put the phone away" },
  { label: "Handed to someone", text: "I hand the phone to someone" },
];
export const EXIT_PLACE: { label: string; text: string }[] = [
  { label: "Where other people are", text: "I go where other people are" },
  { label: "The kitchen", text: "I go to the kitchen" },
  { label: "Outside", text: "I go outside" },
  { label: "The shower", text: "I get in the shower" },
];
export const EXIT_NEXT: { label: string; text: string }[] = [
  { label: "Cook or eat something", text: "I cook or eat something" },
  { label: "A walk or the gym", text: "I go for a walk or to the gym" },
  { label: "A show with someone", text: "I watch something with someone" },
  { label: "A book or a project", text: "I pick up a book or a project" },
  { label: "Get ready for bed", text: "I get ready for bed and sleep" },
];
export const FIRST_PLAN_MOVES: { label: string; thenText: string }[] = [
  { label: "Leave the room, go where people are", thenText: "I leave the room and go where other people are" },
  { label: "Phone goes in another room", thenText: "I put the phone in another room" },
  { label: "Delay 10 minutes, hands busy", thenText: "I wait ten minutes and do something with my hands" },
  { label: "Change rooms, open the Urge button", thenText: "I change rooms and open the Urge button" },
  { label: "Text or call someone", thenText: "I text or call someone" },
  { label: "20 squats or a short walk", thenText: "I do 20 squats or go for a short walk" },
];

