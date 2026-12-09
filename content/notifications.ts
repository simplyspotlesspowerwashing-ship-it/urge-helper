/**
 * Notification wording from SPEC.md "Notifications". Neutral enough that anyone glancing
 * at the phone learns nothing. "Personal" wording replaces the body with one of the
 * user's own reasons, never anything explicit.
 */
export type NotificationKind = "morning" | "session" | "risky" | "evening" | "reentry" | "milestone" | "rescore";

export const NOTIFICATION_TEXT: Record<Exclude<NotificationKind, "milestone">, string> = {
  morning: "Good morning. 30 seconds to set up your day.",
  session: "Today's level is ready. A few minutes.",
  risky: "Heads up: this is usually a harder time. Your plan is ready.",
  evening: "How did today go?",
  reentry: "Welcome back whenever you're ready. 2 minutes to catch up.",
  rescore: "Your monthly check-up is ready.",
};

export function milestoneText(days: number): string {
  return `${days} days. That's real progress.`;
}

export const NOTIFICATION_URL: Record<NotificationKind, string> = {
  morning: "/checkin/morning",
  session: "/today",
  risky: "/today",
  evening: "/checkin/evening",
  reentry: "/today",
  milestone: "/progress",
  rescore: "/rescore",
};
