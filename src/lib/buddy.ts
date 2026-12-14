/**
 * Picks what the check-in buddy says. Pure: everything comes from on-device data.
 * SPEC.md "Check-in buddy". Lines live in content/buddy.ts.
 *
 * Kept separate from any one buddy so a real partner (another user, paired by invite code)
 * can later receive the same situations as nudges, without free text.
 */
import { BUDDY_LINES, type BuddyMood, type BuddySituation } from "@content/buddy";
import { addDays, type DayKey } from "./appday";
import { STREAK_MILESTONES } from "./counters";

export interface BuddyInput {
  today: DayKey;
  hour: number;
  /** Whether the morning check-in is offered today (maintenance can skip days). */
  morningOffered: boolean;
  morningDone: boolean;
  eveningDone: boolean;
  /** Lapse days from evening check-ins and logged slips. */
  slipDays: Set<DayKey>;
  /** Urges ridden out today (Urge tool, not practice). */
  rodeToday: number;
  streak: number;
  /** Days in a row with no activity before today. */
  away: number;
  /** A slip today was already walked through in the slip flow. */
  slipLogged?: boolean;
}

export interface BuddyAction {
  href: string;
  label: string;
}

export interface BuddySay {
  situation: BuddySituation;
  mood: BuddyMood;
  text: string;
  action: BuddyAction | null;
}

const ACTIONS: Partial<Record<BuddySituation, BuddyAction>> = {
  slipYesterday: { href: "/checkin/morning", label: "Morning check-in" },
  back: { href: "/checkin/morning", label: "Check in" },
  eveningDue: { href: "/checkin/evening", label: "Evening check-in" },
  morningDue: { href: "/checkin/morning", label: "Morning check-in" },
};

/** Evening is 5 pm to 4 am, as on the dashboard. */
function isEvening(hour: number): boolean {
  return hour >= 17 || hour < 4;
}

export function buddySituation(i: BuddyInput): BuddySituation {
  if (i.slipDays.has(i.today)) return "slipToday";
  if (i.rodeToday > 0) return "rodeToday";
  if (i.away >= 2 && !i.morningDone && !i.eveningDone) return "back";
  if (i.slipDays.has(addDays(i.today, -1)) && !i.morningDone && !i.eveningDone) return "slipYesterday";
  if (i.eveningDone) return "eveningDone";
  if (isEvening(i.hour)) return "eveningDue";
  if (i.morningOffered && !i.morningDone && i.hour >= 4 && i.hour < 12) return "morningDue";
  if (i.morningDone) return "morningDone";
  if (nearMark(i.streak)) return "streakNear";
  return "idle";
}

/** Within 3 days of the next streak milestone. */
function nearMark(streak: number): { mark: number; left: number } | null {
  if (streak < 1) return null;
  const mark = STREAK_MILESTONES.find((m) => m > streak);
  if (!mark || mark - streak > 3) return null;
  return { mark, left: mark - streak };
}

/** Stable for a whole day, different from one day to the next. */
export function dayIndex(day: DayKey, n: number): number {
  let h = 0;
  for (let k = 0; k < day.length; k++) h = (h * 31 + day.charCodeAt(k)) | 0;
  return Math.abs(h) % n;
}

export function fill(text: string, streak: number): string {
  const mark = STREAK_MILESTONES.find((m) => m > streak);
  return text
    .replaceAll("{n}", String(streak))
    .replaceAll("{mark}", mark ? String(mark) : "")
    .replaceAll("{left}", mark ? String(mark - streak) : "");
}

export function buddySay(i: BuddyInput): BuddySay {
  const situation = buddySituation(i);
  const entry = BUDDY_LINES[situation];
  const raw = entry.lines[dayIndex(i.today, entry.lines.length)];
  // A streak line with no streak behind it reads wrong.
  const text = situation === "eveningDone" && i.streak < 2 ? "Day logged. See you tomorrow." : fill(raw, i.streak);
  const action = situation === "slipToday" ? (i.slipLogged ? null : { href: `/slip?day=${i.today}`, label: "Look at what happened" }) : (ACTIONS[situation] ?? null);
  return { situation, mood: entry.mood, text, action };
}
