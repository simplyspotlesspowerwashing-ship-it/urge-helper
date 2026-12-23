"use client";
/**
 * My answers: everything the person has written, in one place, after the published program's
 * "My inputs" page. Rereading your own reasons and plans is part of the method (self-persuasion),
 * so lesson answers can be edited here too.
 */
import { useMemo, useState } from "react";
import { programDayNumber, thinkQuestions } from "@content/program";
import { BackLink, Button, Card, Eyebrow, PageTitle, Screen, TextArea } from "@/components/ui";
import { useAppData } from "@/components/shell";
import { updateMeta } from "@/lib/db";
import { formatDay } from "@/lib/appday";
import { replyTo } from "@/lib/reply";

export default function Answers() {
  const { raw, d } = useAppData();
  const notes = useMemo(() => raw.meta.thinkNotes ?? {}, [raw.meta.thinkNotes]);
  const lessons = useMemo(() => thinkQuestions().filter((q) => notes[q.key]?.text?.trim()), [notes]);
  const looks = [...d.evenings].sort((a, b) => b.day.localeCompare(a.day)).filter((e) => e.chain || e.reframe || e.clearReason || e.change);
  const reasons = (raw.meta.reasons ?? []).filter((r) => r.trim());
  const empty = !lessons.length && !looks.length && !reasons.length;

  return (
    <Screen className="pt-6 pb-40">
      <BackLink href="/app/progress">Progress</BackLink>
      <PageTitle sub="Everything you've written, kept on this device. Rereading it on a hard day is part of how it works.">My answers</PageTitle>

      {empty && <Card className="mt-4">Your answers from lessons and evening check-ins collect here as you go.</Card>}

      {reasons.length > 0 && (
        <Card className="mt-4">
          <Eyebrow>Your reasons</Eyebrow>
          <ul className="flex flex-col gap-2">
            {reasons.map((r) => (
              <li key={r} className="text-[1.0625rem]">
                “{r}”
              </li>
            ))}
          </ul>
        </Card>
      )}

      {lessons.length > 0 && (
        <section className="mt-6" data-answers-lessons>
          <h2 className="text-xl font-bold">From your lessons</h2>
          {lessons.map((q) => (
            <LessonAnswer key={q.key} k={q.key} q={q.q} where={`Day ${programDayNumber(q.module, q.n)} · ${q.dayTitle}`} text={notes[q.key].text} />
          ))}
        </section>
      )}

      {looks.length > 0 && (
        <section className="mt-6" data-answers-evenings>
          <h2 className="text-xl font-bold">From your evenings</h2>
          {looks.slice(0, 30).map((e) => (
            <Card key={e.day} className="mt-3">
              <Eyebrow>{formatDay(e.day)}</Eyebrow>
              {e.chain?.situation && <Line label="The hardest moment" text={e.chain.situation} />}
              {e.chain?.thought && <Line label="The thought" text={e.chain.thought} />}
              {e.chain?.feeling && <Line label="Felt" text={e.chain.feeling} />}
              {e.chain?.action && <Line label="What you did" text={e.chain.action} />}
              {e.chain?.after && <Line label="After" text={e.chain.after} />}
              {e.reframe && <Line label="What you'd tell a friend" text={e.reframe} />}
              {e.clearReason && <Line label="What kept it clear" text={e.clearReason} />}
              {e.change && <Line label="Change for the next day" text={`If ${e.change.ifText}, then ${e.change.thenText}.`} />}
            </Card>
          ))}
        </section>
      )}
    </Screen>
  );
}

function Line({ label, text }: { label: string; text: string }) {
  return (
    <p className="mt-1 text-[1.0625rem]">
      <span className="font-semibold">{label}:</span> {text}
    </p>
  );
}

function LessonAnswer({ k, q, where, text }: { k: string; q: string; where: string; text: string }) {
  const [edit, setEdit] = useState(false);
  const [v, setV] = useState(text);
  const r = replyTo(text);
  return (
    <Card className="mt-3">
      <Eyebrow>{where}</Eyebrow>
      <p className="font-semibold">{q}</p>
      {edit ? (
        <>
          <div className="mt-2">
            <TextArea label="Your answer" value={v} onChange={setV} rows={4} />
          </div>
          <Button
            small
            className="mt-2"
            disabled={!v.trim()}
            onClick={async () => {
              await updateMeta("thinkNotes", (prev) => ({ ...(prev ?? {}), [k]: { text: v.trim(), at: new Date().toISOString() } }));
              setEdit(false);
            }}
          >
            Save
          </Button>
        </>
      ) : (
        <>
          <p className="mt-2 text-[1.0625rem]">“{text}”</p>
          {!r.crisis && r.lines[0] && <p className="mt-2 rounded-xl bg-tide-soft px-3 py-2 text-[0.9375rem]">{r.lines[0]}</p>}
          <Button small tone="quiet" className="mt-1" onClick={() => setEdit(true)}>
            Edit
          </Button>
        </>
      )}
    </Card>
  );
}
