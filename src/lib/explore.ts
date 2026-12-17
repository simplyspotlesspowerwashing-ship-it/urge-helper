/**
 * What this device has done in Explore: reads opened, lessons finished, practices done, talks,
 * podcasts and studies opened. Kept apart from the plan's data on purpose. Reads keep their bare
 * id (the format before the Explore path existed); everything else is stored by its path id.
 */
import { useMemo, useSyncExternalStore } from "react";
import { skill } from "./skills";
import type { PathItem } from "@content/explore-path";

const KEY = "uh-explore-read";
const listeners = new Set<() => void>();
let cache: string | null = null;

function raw(): string {
  if (cache !== null) return cache;
  try {
    cache = localStorage.getItem(KEY) ?? "[]";
  } catch {
    cache = "[]";
  }
  return cache;
}

function parse(s: string): string[] {
  try {
    const v: unknown = JSON.parse(s);
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

/** Stored form: "read:x" is kept as "x", so reads opened before the path still count. */
const stored = (pathId: string) => (pathId.startsWith("read:") ? pathId.slice(5) : pathId);
const asPathId = (s: string) => (s.includes(":") ? s : `read:${s}`);

function add(entry: string) {
  const list = parse(raw());
  if (list.includes(entry)) return;
  cache = JSON.stringify([...list, entry]);
  try {
    localStorage.setItem(KEY, cache);
  } catch {
    /* storage blocked: keep it for this visit */
  }
  listeners.forEach((f) => f());
}

export const markRead = (id: string) => add(id);
/** Marks any path item done, by its path id ("lesson:sleep", "video:chatter", "read:stress"). */
export const markDone = (pathId: string) => add(stored(pathId));

function useRaw(): string {
  return useSyncExternalStore(
    (f) => {
      listeners.add(f);
      return () => listeners.delete(f);
    },
    raw,
    () => "[]",
  );
}

/** Ids of reads opened on this device. Empty during server render. */
export function useReadIds(): string[] {
  return parse(useRaw()).filter((s) => !s.includes(":"));
}

/** Path ids of everything done in Explore. Empty during server render. */
export function useDoneIds(): Set<string> {
  const s = useRaw();
  return useMemo(() => new Set(parse(s).map(asPathId)), [s]);
}

export const KIND_LABEL: Record<PathItem["kind"], string> = {
  lesson: "Lesson",
  read: "Read",
  video: "Video",
  podcast: "Podcast",
  study: "Study",
  practice: "Practice",
};

export function itemTitle(x: PathItem): string {
  switch (x.kind) {
    case "lesson":
      return x.lesson.title;
    case "read":
      return x.read.title;
    case "practice":
      return skill(x.skill).name;
    default:
      return x.media.title;
  }
}
