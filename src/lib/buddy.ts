/**
 * Picks what the check-in buddy says. Pure: everything comes from on-device data.
 * SPEC.md "Check-in buddy". Lines live in content/buddy.ts.
 *
 * Kept separate from any one buddy so a real partner (another user, paired by invite code)
 * can later receive the same situations as nudges, without free text.
 */
import { BUDDY_LAST_REENTRY_TEXT, BUDDY_LESSON_DONE, BUDDY_LINES, BUDDY_STREAK_RISK_TEXT, type BuddyMood, type BuddySituation } from "@content/buddy";
import { addDays, type DayKey } from "./appday";
import { STREAK_MILESTONES } from "./counters";
import type { Reminder } from "./notify";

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
  /** Any check-in, lesson, urge review or skill today (what keeps the practice streak). */
  activeToday?: boolean;
  /** A streak shield covered yesterday. */
  shieldCoveredYesterday?: boolean;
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
  streakRisk: { href: "/checkin/evening", label: "Check in now" },
  shieldUsed: { href: "/checkin/morning", label: "Check in" },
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
  // Duolingo's most effective nudge: the streak that would end tonight. Only from 7 pm, only for 2+ days.
  if (!i.activeToday && i.streak >= 2 && (i.hour >= 19 || i.hour < 4)) return "streakRisk";
  if (i.shieldCoveredYesterday && !i.activeToday && i.streak >= 1) return "shieldUsed";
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
    .replaceAll("{next}", String(streak + 1))
    .replaceAll("{mark}", mark ? String(mark) : "")
    .replaceAll("{left}", mark ? String(mark - streak) : "");
}

export function buddySay(i: BuddyInput): BuddySay {
  const situation = buddySituation(i);
  const entry = BUDDY_LINES[situation];
  const raw = entry.lines[dayIndex(i.today, entry.lines.length)];
  // A streak line with no streak behind it reads wrong.
  const text = situation === "eveningDone" && i.streak < 2 ? "Day logged. See you tomorrow." : fill(raw, i.streak);
  let action = situation === "slipToday" ? (i.slipLogged ? null : { href: `/slip?day=${i.today}`, label: "Look at what happened" }) : (ACTIONS[situation] ?? null);
  // In the morning, a shield line points to the morning check-in; after noon, to the evening one.
  if (situation === "shieldUsed" && (i.hour >= 12 || !i.morningOffered)) action = { href: "/checkin/evening", label: "Check in" };
  return { situation, mood: entry.mood, text, action };
}

/** What the buddy says on the screen after a lesson. */
export function buddyLessonLine(streak: number, day: DayKey): { mood: BuddyMood; text: string } {
  const set = streak <= 1 ? BUDDY_LESSON_DONE.first : STREAK_MILESTONES.includes(streak) ? BUDDY_LESSON_DONE.milestone : BUDDY_LESSON_DONE.streak;
  return { mood: "cheer", text: fill(set[dayIndex(day, set.length)], streak) };
}

/** The evening reminder body when a streak of 2+ would end tonight. Used by the reminder schedule. */
export function streakRiskText(streak: number, day: DayKey): string {
  return fill(BUDDY_STREAK_RISK_TEXT[dayIndex(day, BUDDY_STREAK_RISK_TEXT.length)], streak);
}

/**
 * The buddy's own wording for two reminders: tonight's evening reminder when a 2+ day streak
 * would end, and the last re-entry reminder before they stop.
 */
export function buddyReminderText(list: Reminder[], ctx: { today: DayKey; streak: number; activeToday: boolean }): Reminder[] {
  const lastReentry = list.filter((r) => r.kind === "reentry").at(1);
  return list.map((r) => {
    if (r.kind === "evening" && r.day === ctx.today && !ctx.activeToday && ctx.streak >= 2) return { ...r, text: streakRiskText(ctx.streak, r.day) };
    if (r === lastReentry) return { ...r, text: BUDDY_LAST_REENTRY_TEXT };
    return r;
  });
}
