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

type ReviewLike = Pick<UrgeReview, "day" | "at" | "practice" | "rating1">;

/** Every urge: logs, plus helper sessions that weren't already logged (practice doesn't count). */
export function allUrges(logs: UrgeLog[], reviews: ReviewLike[]): { at: string; day: DayKey; strength: number }[] {
  const times = logs.map((l) => Date.parse(l.at));
  const sessions = reviews.filter((r) => !r.practice && r.rating1 != null && !times.some((t) => Math.abs(Date.parse(r.at) - t) <= SAME_URGE_MS));
  return [...logs, ...sessions.map((r) => ({ at: r.at, day: r.day, strength: r.rating1! }))];
}

/** The urges of one day. */
export function urgesOn(logs: UrgeLog[], reviews: ReviewLike[], day: DayKey): { count: number; strongest: number | null } {
  const all = allUrges(
    logs.filter((l) => l.day === day),
    reviews.filter((r) => r.day === day),
  ).map((u) => u.strength);
  return { count: all.length, strongest: all.length ? Math.max(...all) : null };
}

export const TIME_BINS = ["12–3 AM", "3–6 AM", "6–9 AM", "9 AM–12", "12–3 PM", "3–6 PM", "6–9 PM", "9 PM–12"] as const;

/** Urges in three-hour windows of the local clock, over the days from `since` on, and the busiest window(s). */
export function byTimeOfDay(urges: { at: string; day: DayKey }[], since: DayKey): { counts: number[]; total: number; peak: string | null } {
  const counts = TIME_BINS.map(() => 0);
  for (const u of urges) if (u.day >= since) counts[Math.floor(new Date(u.at).getHours() / 3)]++;
  const total = counts.reduce((a, b) => a + b, 0);
  const max = Math.max(...counts);
  const top = TIME_BINS.filter((_, i) => counts[i] === max);
  // A "busiest" window only means something when one or two stand out.
  const peak = total && top.length <= 2 ? `${top.join(" and ")} (${top.length === 1 ? `${max} of ${total}` : `${max} each, of ${total}`})` : null;
  return { counts, total, peak };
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
