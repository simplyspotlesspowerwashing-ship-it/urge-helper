/**
 * Reminder schedule. SPEC.md "Notifications" and "Fixes found in review".
 * The device computes its own schedule from on-device data. Only the times are sent to the
 * push service; the service sends an empty wake push and the service worker writes the text.
 * Limits: at most 3 a day, none 23:00–07:00 except a late risky-window reminder, and never
 * more than 2 re-entry messages in a row.
 */
import type { NotificationKind } from "@content/notifications";
import { addDays, appDay, dateAt, type DayKey } from "./appday";

export interface Reminder {
  at: number; // epoch ms
  kind: NotificationKind;
  day: DayKey;
  /** Milestone day count, when kind is milestone. */
  value?: number;
  /** Text written on the device to use instead of the standard wording (the buddy's). Never sent to the server. */
  text?: string;
}

export interface ScheduleInput {
  now: Date;
  enabled: boolean;
  morningTime: string;
  eveningTime: string;
  risky: { start: string } | null;
  /** Days on which the morning check-in should be offered (maintenance frequency). */
  morningOn: (day: DayKey) => boolean;
  morningDone: (day: DayKey) => boolean;
  eveningDone: (day: DayKey) => boolean;
  sessionDueToday: boolean;
  sessionMinutes: number;
  morningDoneAt: Date | null;
  /** Days since the last active day (0 = active today). Future days assume no new activity. */
  daysSinceActive: number;
  upcomingMilestone: { day: DayKey; value: number } | null;
  rescoreDue: DayKey | null;
}

export const MAX_PER_DAY = 3;
export const QUIET_START = 23 * 60;
export const QUIET_END = 7 * 60;
export const MAX_REENTRY_IN_A_ROW = 2;

const PRIORITY: NotificationKind[] = ["risky", "morning", "evening", "reentry", "session", "milestone", "rescore"];

function inQuietHours(d: Date): boolean {
  const m = d.getHours() * 60 + d.getMinutes();
  return m >= QUIET_START || m < QUIET_END;
}

/**
 * The horizon is 5 days so that, if the app isn't opened again, the re-entry message still
 * arrives after 3 missed days, twice at most, and then reminders stop.
 */
export function buildSchedule(input: ScheduleInput, horizonDays = 5): Reminder[] {
  if (!input.enabled) return [];
  const today = appDay(input.now);
  const out: Reminder[] = [];
  let reentries = 0;
  for (let i = 0; i < horizonDays; i++) {
    const day = addDays(today, i);
    const list: Reminder[] = [];
    const away = Math.max(0, i + input.daysSinceActive - 1);
    if (away >= 3) {
      if (reentries >= MAX_REENTRY_IN_A_ROW) continue;
      reentries++;
      list.push({ at: dateAt(day, input.morningTime).getTime(), kind: "reentry", day });
    } else {
      if (input.morningOn(day) && !(i === 0 && input.morningDone(day))) {
        list.push({ at: dateAt(day, input.morningTime).getTime(), kind: "morning", day });
      }
      if (!(i === 0 && input.eveningDone(day))) {
        list.push({ at: dateAt(day, input.eveningTime).getTime(), kind: "evening", day });
      }
      if (i === 0 && input.sessionDueToday && input.morningDoneAt) {
        list.push({ at: input.morningDoneAt.getTime() + 2 * 3600000, kind: "session", day });
      }
    }
    if (input.risky) list.push({ at: dateAt(day, input.risky.start).getTime(), kind: "risky", day });
    if (input.upcomingMilestone && input.upcomingMilestone.day === day) {
      list.push({ at: dateAt(day, input.eveningTime).getTime() - 60000, kind: "milestone", day, value: input.upcomingMilestone.value });
    }
    if (input.rescoreDue === day) list.push({ at: dateAt(day, input.morningTime).getTime() + 3600000, kind: "rescore", day });

    const allowed = list
      .filter((r) => r.at > input.now.getTime())
      .filter((r) => r.kind === "risky" || !inQuietHours(new Date(r.at)))
      .sort((a, b) => PRIORITY.indexOf(a.kind) - PRIORITY.indexOf(b.kind))
      .slice(0, MAX_PER_DAY);
    out.push(...allowed);
  }
  return out.sort((a, b) => a.at - b.at);
}
