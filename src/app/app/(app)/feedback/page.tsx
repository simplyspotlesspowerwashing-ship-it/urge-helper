"use client";
/**
 * Beta feedback: what kind, a note, and an email only if they want a reply. Sent to the server
 * on its own; nothing from their progress or journal goes with it. The static preview has no
 * server, so there it says so instead of showing a form that can't send.
 */
import Link from "next/link";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { BackLink, Button, ButtonLink, Card, Screen, Segmented, TextArea, TextInput } from "@/components/ui";
import { withBase } from "@/lib/base";
import { KIND_LABEL, parseFeedback, type FeedbackInput } from "@/lib/feedback-form";
import { CONTACT_FORM } from "@content/legal";

const KINDS = [
  { value: "broken", label: "Something's broken" },
  { value: "idea", label: "An idea" },
  { value: "liked", label: "Something I liked" },
  { value: "other", label: "Other" },
] as const;
type Kind = (typeof KINDS)[number]["value"];

/** The full app has its own server; the GitHub Pages build sends through FormSubmit (CONTACT_FORM). */
const hasServer = () => process.env.NEXT_PUBLIC_ACCOUNTS === "1";

async function deliver(input: FeedbackInput): Promise<void> {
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
      _subject: `Beta feedback: ${KIND_LABEL[input.kind]}`,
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

export default function FeedbackPage() {
  return (
    <Suspense>
      <Feedback />
    </Suspense>
  );
}

function Feedback() {
  const from = useSearchParams().get("from") ?? "";
  const back = /^\/[\w\-/]*$/.test(from) ? from : "/app/me";
  const [kind, setKind] = useState<Kind | null>(null);
  const [text, setText] = useState("");
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const send = async () => {
    if (busy || !kind || !text.trim()) return;
    const input = parseFeedback({ kind, text, email, from: back, website });
    if (input === "spam") return setSent(true);
    if (typeof input === "string") return setErr(input);
    setBusy(true);
    setErr(null);
    try {
      await deliver(input);
      setSent(true);
    } catch (e) {
      // fetch() rejects with a TypeError when offline ("Failed to fetch", Safari "Load failed").
      setErr(e instanceof Error && !(e instanceof TypeError) ? e.message : "That didn't send. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen className="pt-4">
      <BackLink href={back} />
      <h1 className="font-display text-[2rem]">Send feedback</h1>
      <p className="mt-1 text-muted">Urge Helper is in beta. Tell us what&rsquo;s broken, what&rsquo;s confusing, or what helped. We read every note.</p>

      {sent ? (
        <div role="status" className="mt-6" data-feedback-sent>
          <Card tint="tide">
            <p className="font-semibold">Thanks. Your note is sent.</p>
            <p className="mt-1">{email.trim() ? "If we have a question, we'll write to the address you gave." : "It helps us decide what to fix next."}</p>
          </Card>
          <ButtonLink href={back} full className="mt-6">
            Done
          </ButtonLink>
        </div>
      ) : (
        <form
          noValidate
          className="mt-6"
          onSubmit={(e) => {
            e.preventDefault();
            void send();
          }}
        >
          <Segmented label="What kind of feedback?" options={[...KINDS]} value={kind} onChange={setKind} />
          <div className="mt-4">
            <TextArea label="Your note" value={text} onChange={setText} rows={6} maxLength={2000} placeholder="What happened, or what would make it better?" />
          </div>
          <TextInput
            label="Email (optional)"
            type="email"
            value={email}
            onChange={setEmail}
            autoComplete="email"
            hint="Only if you'd like a reply. Leave it blank to stay anonymous."
          />
          {/* Hidden from people; bots fill it in. */}
          <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
            <label>
              Website
              <input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
            </label>
          </div>
          <p className="mb-4 text-[0.875rem] text-muted">
            Only what you type here is sent, with the page you came from. Nothing from your progress or journal goes with it. <Link href="/privacy" className="underline">Privacy policy</Link>
          </p>
          {err && (
            <p role="alert" data-feedback-error className="mb-4 font-semibold text-ember">
              {err}
            </p>
          )}
          <Button type="submit" full disabled={busy || !kind || !text.trim()}>
            {busy ? "Sending…" : "Send"}
          </Button>
        </form>
      )}
    </Screen>
  );
}
