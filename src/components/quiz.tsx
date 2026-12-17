"use client";
/**
 * One question per screen, in the style of onboarding: a progress bar, a close button, a big
 * question, and answers that move on by themselves when tapped. Used by the check-ins.
 */
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { Progress } from "./ui";

export type QuizStep = {
  key: string;
  title: string;
  sub?: string;
  /** The answers. Call next() to move on (tiles do it on tap; free-text steps use a button). */
  body: (next: () => void) => ReactNode;
};

export function QuizFlow({ steps, exitHref = "/app/me", art }: { steps: QuizStep[]; exitHref?: string; art?: ReactNode }) {
  const [i, setI] = useState(0);
  const at = Math.min(i, steps.length - 1);
  const step = steps[at];
  const next = () => setTimeout(() => setI((x) => Math.min(x + 1, steps.length - 1)), 160);
  return (
    <div>
      <div className="flex items-center gap-3">
        <Link href={exitHref} aria-label="Close" className="-ml-2 flex min-h-12 min-w-12 items-center justify-center rounded-full text-2xl font-bold text-muted">
          ×
        </Link>
        <div className="flex-1">
          <Progress value={(at + 1) / steps.length} label={`Question ${at + 1} of ${steps.length}`} />
        </div>
      </div>
      {at === 0 && art && <div className="mt-5">{art}</div>}
      <div key={step.key} className="mt-6" style={{ animation: "rise 260ms var(--ease-calm) both" }}>
        <h1 className="text-[1.625rem] leading-tight">{step.title}</h1>
        {step.sub && <p className="mt-2 text-muted">{step.sub}</p>}
        <div className="mt-6">{step.body(next)}</div>
      </div>
      {at > 0 && (
        <button type="button" onClick={() => setI(at - 1)} className="mt-6 min-h-12 font-semibold text-tide-ink">
          ‹ Back
        </button>
      )}
    </div>
  );
}
