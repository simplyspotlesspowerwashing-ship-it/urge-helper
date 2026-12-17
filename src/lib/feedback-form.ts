/**
 * The feedback form's rules, shared by the page (checks before sending) and the server.
 */
export const KINDS = ["broken", "idea", "liked", "other"] as const;
export type FeedbackKind = (typeof KINDS)[number];
export const MAX_TEXT = 2000;

export interface FeedbackInput {
  kind: FeedbackKind;
  text: string;
  email?: string;
  from?: string;
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Checks the body. Returns the clean input, or a message to show. */
export function parseFeedback(b: Record<string, unknown>): FeedbackInput | string {
  // A field people never see: anything in it is a bot.
  if (typeof b.website === "string" && b.website.trim()) return "spam";
  const kind = KINDS.find((k) => k === b.kind);
  if (!kind) return "Pick what kind of feedback this is.";
  const text = typeof b.text === "string" ? b.text.trim() : "";
  if (!text) return "Write a few words first.";
  if (text.length > MAX_TEXT) return `Keep it under ${MAX_TEXT} characters.`;
  const email = typeof b.email === "string" ? b.email.trim() : "";
  if (email && (email.length > 200 || !EMAIL.test(email))) return "That email address doesn't look right.";
  const from = typeof b.from === "string" && /^\/[\w\-/?=&.]{0,100}$/.test(b.from) ? b.from : undefined;
  return { kind, text, ...(email ? { email } : {}), ...(from ? { from } : {}) };
}

export const KIND_LABEL: Record<FeedbackKind, string> = { broken: "Something's broken", idea: "An idea", liked: "Something I liked", other: "Other" };
