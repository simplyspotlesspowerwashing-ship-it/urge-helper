"use client";
/**
 * One practice block after a program day (see content/program/practice.ts). Each block is a
 * skill to do, not more reading, and each can be skipped.
 */
import { useState } from "react";
import { REPLACEMENTS, VALUE_CARDS } from "@content/lists";
import { LIGHT, PRACTICE, pickReview, programDayNumber, recallKey, type PracticeKind, type RecallQ } from "@content/program";
import type { ModuleNumber } from "@content/types";
import { Button, Card, Eyebrow, Segmented, TextArea, TextInput, Tiles } from "./ui";
import { Exercise } from "./exercises";
import { LightPop } from "./lesson-cards";
import { updateMeta } from "@/lib/db";
import { feedback } from "@/lib/feel";
import type { Raw } from "@/lib/derive";

const now = () => new Date().toISOString();

export function PracticeBlock({
  kind,
  dayN,
  module = 1,
  index,
  of,
  raw,
  onDone,
  onSkip,
  onSkipAll,
  onLight,
}: {
  kind: PracticeKind;
  dayN: number;
  module?: ModuleNumber;
  index: number;
  of: number;
  raw: Raw;
  onDone: () => void;
  onSkip: () => void;
  onSkipAll?: () => void;
  onLight: (n: number) => void;
}) {
  const def = PRACTICE[kind];
  const [started, setStarted] = useState(false);
  const done = () => {
    onLight(LIGHT.practice);
    feedback("done");
    onDone();
  };
  return (
    <div className="mt-6" data-step="practice" data-practice={kind}>
      <Eyebrow>
        Practice {index} of {of} · about {def.minutes} min
      </Eyebrow>
      <h2 className="font-display text-[1.5rem] leading-snug">{def.title}</h2>
      <p className="mt-2 text-[1.0625rem]">{def.how}</p>
      {!started ? (
        <>
          <Card tint="mist" className="mt-4">
            <p className="text-[0.9375rem]">
              <span className="font-semibold">Why: </span>
              {def.why}
            </p>
          </Card>
          <Button full className="mt-6" onClick={() => setStarted(true)}>
            Start <LightPop n={LIGHT.practice} />
          </Button>
          <Button tone="secondary" full className="mt-3" onClick={onSkip}>
            Skip this one
          </Button>
          {onSkipAll && (
            <Button tone="quiet" full className="mt-1" onClick={onSkipAll}>
              Skip practice today
            </Button>
          )}
        </>
      ) : (
        <div className="mt-5">
          <Body kind={kind} dayN={dayN} module={module} raw={raw} onDone={done} />
        </div>
      )}
    </div>
  );
}

function Body({ kind, dayN, module, raw, onDone }: { kind: PracticeKind; dayN: number; module: ModuleNumber; raw: Raw; onDone: () => void }) {
  switch (kind) {
    case "exit":
      return <Exercise kind="exitPlan" raw={raw} onDone={onDone} repeat />;
    case "move":
      return <Exercise kind="move" raw={raw} onDone={onDone} />;
    case "ifThen":
      return <Exercise kind="ifThen" raw={raw} onDone={onDone} repeat />;
    case "chain":
      return <Exercise kind="chain" raw={raw} onDone={onDone} repeat />;
    case "thought":
      return <Exercise kind="thoughtRecord" raw={raw} onDone={onDone} repeat />;
    case "review":
      return <Review dayN={dayN} module={module} missed={raw.meta.reviewMissed ?? []} onDone={onDone} />;
    case "values":
      return <ValuesInAction raw={raw} onDone={onDone} />;
    case "activity":
      return <PlanActivity onDone={onDone} />;
  }
}

function seedFor(dayN: number): number {
  // Varies by day and by device, stable within a day so a resumed session asks the same questions.
  const d = new Date();
  return dayN * 31 + d.getFullYear() * 400 + d.getMonth() * 32 + d.getDate();
}

function Review({ dayN, module, missed, onDone }: { dayN: number; module: ModuleNumber; missed: string[]; onDone: () => void }) {
  const [qs] = useState<RecallQ[]>(() => pickReview(dayN, seedFor(programDayNumber(module, dayN)), 3, module, missed));
  const [k, setK] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  if (!qs.length)
    return (
      <Button full onClick={onDone}>
        Continue
      </Button>
    );
  const q = qs[k];
  const last = k === qs.length - 1;
  return (
    <div>
      <p className="text-sm text-muted">
        Question {k + 1} of {qs.length} · from Day {programDayNumber(q.unit, q.from)}
      </p>
      <h3 className="font-display mt-1 text-[1.25rem] leading-snug">{q.q}</h3>
      <div className="mt-4 space-y-3" role="radiogroup" aria-label={q.q}>
        {q.options.map((o, j) => {
          const reveal = picked !== null;
          return (
            <button
              key={o}
              type="button"
              role="radio"
              aria-checked={picked === j}
              disabled={reveal}
              onClick={() => {
                setPicked(j);
                feedback(j === q.answer ? "done" : "tap");
                // A wrong answer brings the question back at the next review; a right one clears it.
                const key = recallKey(q);
                void updateMeta("reviewMissed", (prev) => {
                  const rest = (prev ?? []).filter((x) => x !== key);
                  return j === q.answer ? rest : [...rest, key].slice(-20);
                });
              }}
              className={`pressable flex min-h-14 w-full items-center rounded-[var(--radius-card)] border-2 px-4 py-3 text-left font-semibold ${
                reveal && j === q.answer ? "border-tide bg-tide-soft" : reveal && picked === j ? "border-ember bg-surface" : "border-line bg-surface"
              }`}
            >
              {o}
            </button>
          );
        })}
      </div>
      {picked !== null && (
        <div className="anim-rise mt-4" role="status">
          <p className="font-semibold">{picked === q.answer ? "That's it." : "Not quite."}</p>
          <p className="mt-1">{q.why}</p>
          <Button
            full
            className="mt-5"
            onClick={() => {
              if (last) return onDone();
              setK(k + 1);
              setPicked(null);
            }}
          >
            {last ? "Done" : "Next question"}
          </Button>
        </div>
      )}
    </div>
  );
}

function ValuesInAction({ raw, onDone }: { raw: Raw; onDone: () => void }) {
  const mine = raw.meta.values?.ranked?.length ? raw.meta.values.ranked : VALUE_CARDS.slice(0, 6);
  const [value, setValue] = useState<string | null>(null);
  const [text, setText] = useState("");
  return (
    <div>
      <Tiles label="One thing that matters to you" options={mine} value={value} onChange={setValue} columns={2} />
      <div className="mt-4">
        <TextArea label="One small thing you did, or will do, today that fits it" value={text} onChange={setText} rows={2} />
      </div>
      <Button
        full
        className="mt-6"
        disabled={!value || !text.trim()}
        onClick={async () => {
          await updateMeta("practiceNotes", (p) => [...(p ?? []), { kind: "values", text: text.trim(), detail: value!, at: now() }]);
          onDone();
        }}
      >
        Save
      </Button>
    </div>
  );
}

const WHEN = ["Morning", "Afternoon", "Evening", "Late night"] as const;

function PlanActivity({ onDone }: { onDone: () => void }) {
  const [pick, setPick] = useState<string | null>(null);
  const [own, setOwn] = useState("");
  const [when, setWhen] = useState<(typeof WHEN)[number]>("Evening");
  const what = own.trim() || pick;
  return (
    <div>
      <Tiles label="Something you'd enjoy or feel good about" options={REPLACEMENTS} value={pick} onChange={setPick} columns={2} />
      <div className="mt-4">
        <TextInput label="Or your own" value={own} onChange={setOwn} />
      </div>
      <div className="mt-4">
        <Segmented label="When tomorrow" options={WHEN.map((w) => ({ value: w, label: w }))} value={when} onChange={setWhen} />
      </div>
      <Button
        full
        className="mt-6"
        disabled={!what}
        onClick={async () => {
          await updateMeta("practiceNotes", (p) => [...(p ?? []), { kind: "activity", text: what!, detail: when, at: now() }]);
          onDone();
        }}
      >
        Save the plan
      </Button>
    </div>
  );
}
