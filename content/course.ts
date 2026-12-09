/**
 * Typed course content. Text comes word for word from docs/SPEC.md through
 * content/course.generated.json (run `npm run content` after updating the spec).
 * This file only adds structure: which exercise format each session uses,
 * the place in the Voyage world, and which existing sentence of the lesson is set apart.
 */
import generated from "./course.generated.json";
import type { ExerciseKind, GeneratedCourse, ModuleNumber, ModuleText, SessionText } from "./types";
import { cardText, programDay, sessionNumbers, type ProgramDay } from "./program";

const course = generated as GeneratedCourse;

export const MODULES: ModuleText[] = course.modules;
export const BOOSTERS = course.boosters;
export const SKILL_ROWS = course.skills;
export const WEEKLY_REVIEW_TEXT = course.weeklyReview;
export const PRACTICE_WEEKS_TEXT = course.practiceWeeks;

/** The world: SPEC.md "The world: a voyage from night to dawn". */
export const PLACES: Record<ModuleNumber, { place: string; idea: string }> = {
  1: { place: "The Lighthouse", idea: "Your reasons light the way" },
  2: { place: "The Chart Room", idea: "Mapping the currents that pull you" },
  3: { place: "The Harbor", idea: "Securing the boat before the storm" },
  4: { place: "The Surf Break", idea: "Learning to ride waves" },
  5: { place: "The Fog Bank", idea: "Seeing clearly through fog" },
  6: { place: "Open Water at Dawn", idea: "Setting your own course" },
};
export const MAINTENANCE_PLACE = { place: "The Coastline", idea: "Regular check-ins along a coast you know" };

const KINDS: Record<ModuleNumber, ExerciseKind[]> = {
  1: ["jobs", "grid", "valuesSort", "gapSentence", "letter"],
  2: ["loop", "triggers", "chain", "halt", "topChains"],
  3: ["deviceChecklist", "roomRules", "timeRules", "feedAudit", "ifThen"],
  4: ["surfPractice", "distraction", "move", "reachOut", "practiceDay"],
  5: ["permission", "blewIt", "compassion", "replacements", "thoughtRecord"],
  6: ["warningSigns", "balance", "rpPlan", "futurePlans", "maintenanceSetup"],
};

/** One sentence from each lesson, quoted exactly, shown set apart from the rest. */
const KEY_LINES: Record<ModuleNumber, string[]> = {
  1: [
    "You can't replace something until you know what it's doing.",
    "You're making a fair list, the way you'd weigh any big decision.",
    "A goal gets finished; a value is a direction.",
    "It's the distance between where you are and where you want to be, and distances can be closed.",
    "That reason is a strength you already have.",
  ],
  2: [
    "An urge is a learned prediction, not an order.",
    "Knowing your stack lets you act before the urge builds.",
    "The early links are the easiest to break.",
    "A quick HALT check takes five seconds, and often the real fix is food, sleep, a conversation, or a walk, not willpower.",
    "Naming a pattern makes it easier to spot while it's happening.",
  ],
  3: [
    "The goal is enough friction that autopilot doesn't win.",
    "Places carry habits.",
    "A phone curfew and a plan for that window remove the decision before it shows up.",
    "Clean up the doors that lead there.",
    "They work because the decision is already made, so the moment needs no willpower.",
  ],
  4: [
    "Urges rise, peak, and fade, like a wave.",
    "Distraction works best when it's planned, so build your list now.",
    "Short bursts of exercise reduce cravings.",
    "Hiding feeds the habit. Connection weakens it.",
    "A fire drill isn't for the fire. It's so your body already knows what to do.",
  ],
  5: [
    "The answer is to play the tape forward: not just the next five minutes, but how you'll feel an hour later and tomorrow morning.",
    "A slip is one event.",
    "Shame pushes you to hide, and hiding is where the habit grows.",
    "Gaps get filled, often by the old habit.",
    "Thought skills need practice like any other skill.",
  ],
  6: [
    "Spotting your drift early is much easier than stopping an urge at full strength.",
    "You need enough of each that the old habit isn't your only break.",
    "This page is your plan.",
    "Plan for these now, while you're calm.",
    "The course ends, but practice doesn't have to stop.",
  ],
};
export const EXTRA_KEY_LINE = "Your values are the reason you're here, not a reason to punish yourself.";

/** The exercise each practice week (Intensive) and each targeted review repeats. */
export const CORE_EXERCISE: Record<ModuleNumber, ExerciseKind> = {
  1: "grid",
  2: "chain",
  3: "ifThen",
  4: "surfPractice",
  5: "thoughtRecord",
  6: "rpPlan",
};

export const PRACTICE_WEEK_NAMES: Partial<Record<ModuleNumber, { letter: string; name: string }>> = {
  2: { letter: "A", name: "chains" },
  3: { letter: "B", name: "environment" },
  4: { letter: "C", name: "skills" },
  5: { letter: "D", name: "thoughts" },
};

export interface SessionContent extends SessionText {
  module: ModuleNumber;
  kind: ExerciseKind;
  keyLine: string;
  id: string;
  /** Set for units written as full daily sessions. */
  day?: ProgramDay;
}

export function getModule(n: ModuleNumber): ModuleText {
  const m = MODULES.find((x) => x.n === n);
  if (!m) throw new Error(`Unknown module ${n}`);
  return m;
}

export function getSession(module: ModuleNumber, n: number): SessionContent {
  const day = programDay(module, n);
  if (day) {
    return {
      module,
      n,
      id: `m${module}s${n}`,
      title: day.title,
      lesson: day.cards.map(cardText).join(" "),
      exercise: day.exercise.prompt,
      reflection: day.reflection,
      saved: "",
      kind: day.exercise.kind,
      keyLine: day.keyLine,
      day,
    };
  }
  if (n === 6) {
    const extra = getModule(5).extra;
    if (module !== 5 || !extra) throw new Error(`No extra session in module ${module}`);
    return {
      module,
      n: 6,
      id: "m5s6",
      title: extra.title,
      lesson: capitalize(extra.lesson),
      exercise: capitalize(extra.exercise),
      reflection: "",
      saved: "",
      kind: "reframe",
      keyLine: EXTRA_KEY_LINE,
    };
  }
  const m = getModule(module);
  const s = m.sessions.find((x) => x.n === n);
  if (!s) throw new Error(`Unknown session ${module}.${n}`);
  return { ...s, module, id: `m${module}s${n}`, kind: KINDS[module][n - 1], keyLine: KEY_LINES[module][n - 1] };
}

export function capitalize(s: string): string {
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
}

/**
 * Splits a lesson into short paragraphs without changing a word: sentences are grouped
 * two or three at a time and the key line becomes its own paragraph.
 */
export function lessonParagraphs(lesson: string, keyLine?: string): { text: string; key: boolean }[] {
  const sentences = lesson.match(/[^.!?]+(?:[.!?]+["”']?)(?:\s+|$)|[^.!?]+$/g)?.map((s) => s.trim()).filter(Boolean) ?? [lesson];
  const out: { text: string; key: boolean }[] = [];
  let buf: string[] = [];
  const flush = () => {
    if (buf.length) out.push({ text: buf.join(" "), key: false });
    buf = [];
  };
  const keyParts = keyLine ? (keyLine.match(/[^.!?]+[.!?]+/g)?.map((s) => s.trim()) ?? [keyLine]) : [];
  for (let i = 0; i < sentences.length; i++) {
    if (keyParts.length && sentences.slice(i, i + keyParts.length).join(" ") === keyParts.join(" ")) {
      flush();
      out.push({ text: keyParts.join(" "), key: true });
      i += keyParts.length - 1;
      continue;
    }
    buf.push(sentences[i]);
    if (buf.length >= 3) flush();
  }
  flush();
  return out;
}

export const ALL_SESSIONS: SessionContent[] = ([1, 2, 3, 4, 5, 6] as ModuleNumber[]).flatMap((m) =>
  sessionNumbers(m).map((n) => getSession(m, n)),
);
