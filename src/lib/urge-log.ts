/**
 * Urges logged as they happen (one tap and a strength), and the letter shown when an urge is 8 or more.
 * An urge-helper session started within 20 minutes of a log is the same urge, so it isn't counted twice.
 */
import type { DayKey } from "./appday";
import type { MetaShape } from "./db";
import type { EveningCheckin, UrgeReview } from "./types";

export interface UrgeLog {
  at: string;
  day: DayKey;
  strength: number;
}

/** A rating this high shows the letter in the urge helper. */
export const LETTER_AT = 8;
const SAME_URGE_MS = 20 * 60_000;

/** The urges of one day: logs, plus helper sessions that weren't already logged. */
export function urgesOn(logs: UrgeLog[], reviews: Pick<UrgeReview, "day" | "at" | "practice" | "rating1">[], day: DayKey): { count: number; strongest: number | null } {
  const mine = logs.filter((l) => l.day === day);
  const times = mine.map((l) => Date.parse(l.at));
  const sessions = reviews.filter((r) => r.day === day && !r.practice && r.rating1 != null && !times.some((t) => Math.abs(Date.parse(r.at) - t) <= SAME_URGE_MS));
  const all = [...mine.map((l) => l.strength), ...sessions.map((r) => r.rating1!)];
  return { count: all.length, strongest: all.length ? Math.max(...all) : null };
}

/** The evening check-in's urge buckets, from a count. */
export function bucket(count: number): EveningCheckin["urges"] {
  return count === 0 ? "0" : count <= 2 ? "1-2" : "3+";
}

/** The letter to show at 8 or more: the one written for that moment, else the Day 12 letter to their future self. */
export function letterFor(meta: Partial<MetaShape>): { text: string; at: string; kind: "hard" | "future" } | null {
  if (meta.hardLetter?.text.trim()) return { ...meta.hardLetter, kind: "hard" };
  if (meta.letter?.text.trim()) return { text: meta.letter.text, at: meta.letter.at, kind: "future" };
  return null;
}

export const LETTER_PARTS = [
  { label: "What I want you to remember right now", placeholder: "This feeling peaks and passes. You've done this before." },
  { label: "Why this matters to me", placeholder: "Waking up clear-headed. Being present with the people I care about." },
  { label: "What to do in the next ten minutes", placeholder: "Leave the room, phone stays in the kitchen, go for a walk." },
] as const;
