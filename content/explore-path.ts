/**
 * The Explore path: everything in Explore, in an order that builds. Stretches go from how urges
 * work, to habits, to everyday triggers, to myths, to the inner voice, to kindness and calm.
 * Nothing is locked: the path suggests what's next, and every item can be opened at any time.
 * Every read, talk, podcast, study, practice and Explore lesson appears exactly once (tested).
 */
import type { SkillId } from "@/lib/types";
import { COPING, MEDIA, READS, type Media, type Read } from "./explore";
import { EXPLORE_LESSONS, type ExploreLesson } from "./explore-lessons";

export type ItemKind = "lesson" | "read" | "video" | "podcast" | "study" | "practice";

export type PathItem =
  | { kind: "lesson"; id: string; lesson: ExploreLesson }
  | { kind: "read"; id: string; read: Read }
  | { kind: "video" | "podcast" | "study"; id: string; media: Media }
  | { kind: "practice"; id: string; skill: SkillId; why: string; when: string };

export interface Stretch {
  id: string;
  title: string;
  blurb: string;
  items: PathItem[];
}

const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48);

/** The stable id of a talk, podcast or study, e.g. "video:chatter". */
export const mediaId = (m: Media) => `${m.kind}:${slug(m.title)}`;

function lesson(id: string): PathItem {
  const l = EXPLORE_LESSONS.find((x) => x.id === id);
  if (!l) throw new Error(`No Explore lesson ${id}`);
  return { kind: "lesson", id: `lesson:${id}`, lesson: l };
}
function read(id: string): PathItem {
  const r = READS.find((x) => x.id === id);
  if (!r) throw new Error(`No read ${id}`);
  return { kind: "read", id: `read:${id}`, read: r };
}
/** A talk, podcast or study, found by the start of its title. */
function media(kind: Media["kind"], titleStart: string): PathItem {
  const m = MEDIA.filter((x) => x.kind === kind && x.title.startsWith(titleStart));
  if (m.length !== 1) throw new Error(`${m.length} ${kind} items start with "${titleStart}"`);
  return { kind, id: mediaId(m[0]), media: m[0] };
}
function practice(id: SkillId): PathItem {
  const c = COPING.find((x) => x.id === id);
  if (!c) throw new Error(`No practice ${id}`);
  return { kind: "practice", id: `practice:${id}`, skill: id, why: c.why, when: c.when };
}

export const STRETCHES: Stretch[] = [
  {
    id: "urges",
    title: "How urges work",
    blurb: "What's going on in your brain and body when an urge shows up.",
    items: [
      read("wanting-vs-liking"),
      media("video", "Dopamine jackpot"),
      read("cue-spike"),
      practice("delay"),
      media("video", "The difference between"),
      read("stress"),
      practice("boxBreathing"),
      read("slow-breathing"),
      media("video", "Why do our brains"),
      media("study", "Chronic stress"),
      media("study", "How breath-control"),
      media("study", "Liking, wanting"),
      media("video", "Delight, desire"),
    ],
  },
  {
    id: "habits",
    title: "Habits and change",
    blurb: "How habits form, why places matter, and how to decide in advance.",
    items: [
      read("habit-loop"),
      media("video", "The secret habits"),
      practice("changeScene"),
      read("if-then"),
      media("podcast", "How the science of habits"),
      media("study", "How are habits formed"),
      media("podcast", "Creatures of habit"),
      media("study", "Psychology of habit"),
      media("study", "Implementation intentions"),
    ],
  },
  {
    id: "days",
    title: "Your nights and days",
    blurb: "Sleep, boredom and loneliness: the everyday states that make urges louder.",
    items: [lesson("sleep"), lesson("boredom"), practice("move"), lesson("loneliness"), practice("reachOut")],
  },
  {
    id: "myths",
    title: "Myths, checked",
    blurb: "Popular claims held up against the research.",
    items: [
      read("brain-shrink"),
      read("dopamine-detox"),
      media("study", "Dopamine reward prediction"),
      read("ninety-days"),
      read("willpower"),
      media("study", "A multilab preregistered"),
      read("white-bear"),
      read("addiction-label"),
      media("podcast", "Men who use the least"),
      media("podcast", "\"Out of control\""),
      media("study", "Compulsive sexual behaviour"),
      media("study", "Can pornography be addictive"),
      read("withdrawal"),
      read("testosterone"),
      read("your-goal"),
    ],
  },
  {
    id: "voice",
    title: "Your inner voice",
    blurb: "The things you tell yourself in the moment, and how to answer them.",
    items: [lesson("self-talk"), media("video", "How to harness"), practice("thoughtCheck"), media("podcast", "Befriending"), media("video", "Chatter")],
  },
  {
    id: "calm",
    title: "Kindness and calm",
    blurb: "Coming back after a hard day, and what calm practices can and can't do.",
    items: [
      read("one-slip"),
      read("self-compassion"),
      media("video", "The three components"),
      practice("selfCompassion"),
      media("video", "The space between"),
      media("podcast", "Being kind"),
      media("podcast", "Kristin Neff on"),
      read("meditation-evidence"),
      practice("bodyScan"),
      media("study", "Meditation programs"),
    ],
  },
];

export const PATH: PathItem[] = STRETCHES.flatMap((s) => s.items);

export const pathItem = (id: string) => PATH.find((x) => x.id === id);

/** The first item on the path not yet done, or null once everything is. */
export function nextItem(done: ReadonlySet<string>, after?: string): PathItem | null {
  const start = after ? PATH.findIndex((x) => x.id === after) + 1 : 0;
  return [...PATH.slice(start), ...PATH.slice(0, start)].find((x) => !done.has(x.id)) ?? null;
}

/** Minutes, where known. Lessons are estimated like course days. */
export function itemMinutes(x: PathItem): number | undefined {
  if (x.kind === "read") return x.read.minutes;
  if (x.kind === "video" || x.kind === "podcast" || x.kind === "study") return x.media.minutes;
  return undefined;
}

/** Where an item opens inside the app. Talks, podcasts and studies open on other sites. */
export function itemHref(x: PathItem): string {
  switch (x.kind) {
    case "lesson":
      return `/app/explore/lesson?id=${x.lesson.id}`;
    case "read":
      return `/app/explore/read?id=${x.read.id}`;
    case "practice":
      return `/app/explore/practice?id=${x.skill}`;
    default:
      return x.media.href;
  }
}
