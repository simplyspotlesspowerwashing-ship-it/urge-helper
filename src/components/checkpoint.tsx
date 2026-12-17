"use client";
/**
 * The beta's Day 7 and Day 30 question on Me: "Is this helping so far?" One tap, an optional note,
 * and at Day 30 an optional email for a short call. Sent as a feedback note (feedback-send.ts) only
 * when they tap Send; "Not now" hides it for good. Nothing else from the app goes with it.
 */
import { useState } from "react";
import { Button, Card, Segmented, TextArea, TextInput } from "@/components/ui";
import { useAppData } from "@/components/shell";
import { diffDays } from "@/lib/appday";
import { updateMeta } from "@/lib/db";
import { parseFeedback } from "@/lib/feedback-form";
import { deliverFeedback } from "@/lib/feedback-send";

type Answer = "yes" | "somewhat" | "notyet";
const ANSWERS: { value: Answer; label: string }[] = [
  { value: "yes", label: "Yes" },
  { value: "somewhat", label: "Somewhat" },
  { value: "notyet", label: "Not yet" },
];

/** Which question is due: Day 30 once it's reached, else Day 7; null when none is waiting. */
export function dueCheckpoint(daysIn: number, done: Partial<Record<"7" | "30", unknown>>): "7" | "30" | null {
  if (daysIn >= 30) return done["30"] ? null : "30";
  if (daysIn >= 7) return done["7"] ? null : "7";
  return null;
}

export function Checkpoint() {
  const { raw, d } = useAppData();
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [note, setNote] = useState("");
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const which = dueCheckpoint(diffDays(d.start, d.today), raw.meta.checkpoints ?? {});
  if (!which && !sent) return null;

  const close = (a: Answer | null) => updateMeta("checkpoints", (p) => ({ ...(p ?? {}), [which!]: { at: new Date().toISOString(), answer: a } }));

  if (sent) {
    return (
      <Card tint="tide" className="mb-4">
        <p data-checkpoint-sent className="font-semibold">Thank you. Every answer shapes what we fix next.</p>
      </Card>
    );
  }

  const label = ANSWERS.find((a) => a.value === answer)?.label ?? "";
  const send = async () => {
    if (!answer || busy) return;
    const text = `Day ${which} check: ${label}${note.trim() ? `\n\n${note.trim()}` : ""}`;
    const input = parseFeedback({ kind: "other", text, email, from: "/app/me", website: "" });
    if (input === "spam") return;
    if (typeof input === "string") return setErr(input);
    setBusy(true);
    setErr(null);
    try {
      await deliverFeedback(input, `Day ${which} check: ${label}`);
      await close(answer);
      setSent(true);
    } catch (e) {
      setErr(e instanceof Error && !(e instanceof TypeError) ? e.message : "That didn't send. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div data-checkpoint={which} className="mb-4">
      <Card tint="mist">
        <p className="text-[0.8125rem] font-extrabold text-tide-ink">Day {which} · beta question</p>
        <Segmented label="Is this helping so far?" options={ANSWERS} value={answer} onChange={setAnswer} />
        {answer && (
          <>
            <TextArea
              label={answer === "yes" ? "What's helping most? (optional)" : "What would make it more helpful? (optional)"}
              value={note}
              onChange={setNote}
              rows={3}
              maxLength={1500}
            />
            {which === "30" && (
              <TextInput label="Open to a 10-minute call? Leave an email (optional)" value={email} onChange={setEmail} type="email" autoComplete="email" />
            )}
            {err && (
              <p role="alert" data-checkpoint-error className="mt-2 font-semibold text-ember">
                {err}
              </p>
            )}
            <p className="mt-2 text-[0.8125rem] text-muted">Only your answer{which === "30" ? ", note and email (if you add them)" : " and note"} are sent. Nothing from your progress or journal.</p>
          </>
        )}
        <div className="mt-3 flex gap-2">
          <Button small disabled={!answer || busy} onClick={send}>
            {busy ? "Sending" : "Send"}
          </Button>
          <Button small tone="quiet" onClick={() => void close(null)}>
            Not now
          </Button>
        </div>
      </Card>
    </div>
  );
}
