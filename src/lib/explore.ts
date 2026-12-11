/** Which Explore reads this device has opened. Kept apart from the plan's data on purpose. */
import { useSyncExternalStore } from "react";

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

export function markRead(id: string) {
  const list = parse(raw());
  if (list.includes(id)) return;
  cache = JSON.stringify([...list, id]);
  try {
    localStorage.setItem(KEY, cache);
  } catch {
    /* storage blocked: keep it for this visit */
  }
  listeners.forEach((f) => f());
}

function parse(s: string): string[] {
  try {
    const v: unknown = JSON.parse(s);
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

/** Ids of reads opened on this device. Empty during server render. */
export function useReadIds(): string[] {
  const s = useSyncExternalStore(
    (f) => {
      listeners.add(f);
      return () => listeners.delete(f);
    },
    raw,
    () => "[]",
  );
  return parse(s);
}
