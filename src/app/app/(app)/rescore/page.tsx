"use client";
/** Monthly re-score in maintenance: PPCS-6 again, then the trend. */
import { useState } from "react";
import { PPCS6_CUTOFF } from "@content/ppcs6";
import { BackLink, ButtonLink, Card, Screen } from "@/components/ui";
import { PpcsForm } from "@/components/ppcs";
import { useAppData } from "@/components/shell";
import { saveScore } from "@/lib/actions";

export default function Rescore() {
  const { raw } = useAppData();
  const [score, setScore] = useState<number | null>(null);
  const [prev] = useState(() => [...raw.scores].sort((a, b) => a.at.localeCompare(b.at)).at(-1)?.score ?? null);
  if (score != null) {
    const diff = prev != null ? score - prev : null;
    return (
      <Screen className="pt-10 pb-16">
        <h1 className="font-display text-[1.75rem]">Score: {score}</h1>
        <Card className="mt-6">
          <p>
            {diff == null ? "Your first monthly score." : diff < 0 ? `Down ${-diff} since last time.` : diff === 0 ? "The same as last time." : `Up ${diff} since last time.`}{" "}
            {score >= PPCS6_CUTOFF ? `It's at or above the cut-off of ${PPCS6_CUTOFF}. A short return to one unit could help; the Learn tab will offer one.` : `Below the cut-off of ${PPCS6_CUTOFF}.`}
          </p>
        </Card>
        <ButtonLink href="/app/progress" tone="secondary" full className="mt-6">
          See the trend
        </ButtonLink>
        <ButtonLink href="/app/course" full className="mt-3">
          Done
        </ButtonLink>
      </Screen>
    );
  }
  return (
    <Screen className="pt-4 pb-16">
      <BackLink href="/app/course" />
      <div className="mt-4">
        <PpcsForm
          period="Thinking about the last month, how often did these apply to you?"
          onDone={async (answers, s) => {
            await saveScore("monthly", answers, s);
            setScore(s);
          }}
        />
      </div>
    </Screen>
  );
}
