"use client";
/** PPCS-6 retake, one item per screen. Used at graduation and in the monthly re-score. */
import { useState } from "react";
import { PPCS6_ITEMS, PPCS6_PERIOD, PPCS6_SCALE, scorePPCS6 } from "@content/ppcs6";
import { Button, Progress, Tiles } from "./ui";

export function PpcsForm({ onDone, period = PPCS6_PERIOD }: { onDone: (answers: number[], score: number) => void | Promise<void>; period?: string }) {
  const [answers, setAnswers] = useState<(number | null)[]>([null, null, null, null, null, null]);
  const [q, setQ] = useState(0);
  const [busy, setBusy] = useState(false);
  const pick = async (v: number) => {
    const next = answers.map((a, i) => (i === q ? v : a));
    setAnswers(next);
    if (q < 5) setTimeout(() => setQ(q + 1), 180);
    else {
      setBusy(true);
      const full = next as number[];
      await onDone(full, scorePPCS6(full));
    }
  };
  return (
    <div>
      <Progress value={q / 6} label={`Question ${q + 1} of 6`} />
      <p className="mt-4 text-sm text-muted">{period}</p>
      <h2 className="font-display mt-2 text-[1.375rem]">{PPCS6_ITEMS[q]}</h2>
      <div className="mt-4">
        <Tiles key={q} label={PPCS6_ITEMS[q]} options={PPCS6_SCALE.map((_, n) => n + 1)} value={answers[q]} onChange={pick} render={(n) => PPCS6_SCALE[n - 1]} />
      </div>
      {q > 0 && (
        <Button tone="quiet" className="mt-4" disabled={busy} onClick={() => setQ(q - 1)}>
          Previous question
        </Button>
      )}
    </div>
  );
}
