/**
 * Sends one feedback note. The full app has its own server; the GitHub Pages build sends through
 * FormSubmit (CONTACT_FORM), which emails it to the inbox. Used by the feedback page and the
 * Day 7 / Day 30 question on Me.
 */
import { CONTACT_FORM } from "@content/legal";
import { withBase } from "./base";
import { KIND_LABEL, type FeedbackInput } from "./feedback-form";

const hasServer = () => process.env.NEXT_PUBLIC_ACCOUNTS === "1";

export async function deliverFeedback(input: FeedbackInput, subject?: string): Promise<void> {
  if (hasServer()) {
    const res = await fetch(withBase("/api/feedback"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    const b = (await res.json().catch(() => ({}))) as { error?: string };
    if (!res.ok) throw new Error(b.error ?? "That didn't send. Try again in a moment.");
    return;
  }
  const res = await fetch(CONTACT_FORM, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    credentials: "omit",
    referrerPolicy: "no-referrer",
    body: JSON.stringify({
      _subject: subject ?? `Beta feedback: ${KIND_LABEL[input.kind]}`,
      _template: "box",
      _captcha: "false",
      kind: KIND_LABEL[input.kind],
      message: input.text,
      page: input.from ?? "",
      // FormSubmit uses "email" as the reply-to address.
      ...(input.email ? { email: input.email } : {}),
    }),
  });
  const b = (await res.json().catch(() => ({}))) as { success?: string | boolean };
  if (!res.ok || String(b.success) !== "true") throw new Error("That didn't send. Try again in a moment.");
}
