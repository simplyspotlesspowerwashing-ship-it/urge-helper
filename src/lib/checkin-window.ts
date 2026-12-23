/**
 * When each daily check-in can be answered, by local clock time:
 * - morning 4:00 to 11:59: plan the day before it starts.
 * - afternoon 12:00 to 17:59: a quick pulse halfway.
 * - evening 18:00 to 3:59: look back once the day is mostly done.
 * A missed evening can still be filled in the next morning, until noon ("How was yesterday?").
 * Outside its window a check-in is closed and says when it opens next.
 */
export type CheckinKind = "morning" | "afternoon" | "evening";

export const WINDOWS: Record<CheckinKind, { from: number; to: number; label: string }> = {
  morning: { from: 4, to: 12, label: "4 AM to noon" },
  afternoon: { from: 12, to: 18, label: "noon to 6 PM" },
  evening: { from: 18, to: 4, label: "6 PM to 4 AM" },
};

/** Which check-in is open at this time. Exactly one always is. */
export function openWindow(now: Date): CheckinKind {
  const h = now.getHours();
  if (h >= 4 && h < 12) return "morning";
  if (h >= 12 && h < 18) return "afternoon";
  return "evening";
}

export function isOpen(kind: CheckinKind, now: Date): boolean {
  return openWindow(now) === kind;
}

const HOUR_LABEL: Record<number, string> = { 4: "4 AM", 12: "noon", 18: "6 PM" };

/** "opens at 6 PM" or "opens tomorrow at 4 AM", for a check-in that is closed now. */
export function opensNext(kind: CheckinKind, now: Date): string {
  const from = WINDOWS[kind].from;
  return now.getHours() < from ? `opens at ${HOUR_LABEL[from]}` : `opens tomorrow at ${HOUR_LABEL[from]}`;
}

/** Last night's evening can be filled in until noon the next day. */
export function yesterdayOpen(now: Date): boolean {
  const h = now.getHours();
  return h >= 4 && h < 12;
}

/** A reminder time inside its check-in's window: one set outside moves to the nearest edge. */
export function clampReminder(kind: "morning" | "evening", hhmm: string): string {
  const h = Number(hhmm.slice(0, 2));
  if (kind === "morning") return h < 4 ? "04:00" : h >= 12 ? "11:30" : hhmm;
  return h >= 4 && h < 18 ? (h < 11 ? "03:30" : "18:00") : hhmm;
}
