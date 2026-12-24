"use client";
/**
 * Log an urge as it happens: one tap on its strength. The day's count and strongest fill the
 * evening check-in, so it reflects the day rather than what's remembered at night. At 8 or more,
 * the urge helper comes first.
 */
import { useEffect, useState } from "react";
import { BackLink, ButtonLink, Card, PageTitle, Screen } from "@/components/ui";
import { useAppData } from "@/components/shell";
import { logUrge } from "@/lib/actions";
import { feedback } from "@/lib/feel";
import { LETTER_AT, urgesOn } from "@/lib/urge-log";

export default function LogUrge() {
  const { raw, d } = useAppData();
  const [saved, setSaved] = useState<{ strength: number; at: Date } | null>(null);
  // Routes keep their state when you leave and come back; each visit starts at the strength buttons.
  useEffect(() => () => setSaved(null), []);
  const today = urgesOn(raw.meta.urgeLogs ?? [], raw.reviews, d.today);

  if (saved) {
    const high = saved.strength >= LETTER_AT;
    return (
      <Screen>
        <div role="status" data-urge-logged>
          <PageTitle>Logged: {saved.strength} out of 10</PageTitle>
          <p className="-mt-4 text-muted">
            {saved.at.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })}. {today.count === 1 ? "Your first logged urge today." : `${today.count} urges today so far.`} It goes into tonight&apos;s
            check-in for you.
          </p>
        </div>
        {high ? (
          <Card tint="dawn" className="mt-6" as="div">
            <p>That&apos;s a strong one. Open the urge helper now and ride it out with it.</p>
            <ButtonLink href="/app/urge" full className="mt-4">
              Open the urge helper
            </ButtonLink>
          </Card>
        ) : (
          <ButtonLink href="/app/urge" tone="secondary" full className="mt-6">
            Open the urge helper
          </ButtonLink>
        )}
        <ButtonLink href="/app/me" tone="quiet" full className="mt-3">
          Done
        </ButtonLink>
      </Screen>
    );
  }

  return (
    <Screen>
      <BackLink href="/app/me">Me</BackLink>
      <PageTitle sub="How strong is it right now? One tap saves it. Noticing and naming an urge as it happens is a skill in its own right.">Log an urge</PageTitle>
      <div role="group" aria-label="Urge strength" className="grid grid-cols-5 gap-2" data-urge-log>
        {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
          <button
            key={n}
            type="button"
            className={`min-h-14 rounded-2xl border-2 text-[1.25rem] font-extrabold ${n >= LETTER_AT ? "border-ember/40 bg-ember/10" : "border-line bg-surface"}`}
            onClick={async () => {
              const at = new Date();
              await logUrge(n, at);
              feedback("done");
              setSaved({ strength: n, at });
            }}
          >
            {n}
          </button>
        ))}
      </div>
      <div className="mt-2 flex justify-between text-[0.8125rem] text-muted">
        <span>1 barely there</span>
        <span>10 overwhelming</span>
      </div>
      {today.count > 0 && (
        <p className="mt-6 text-[0.9375rem] text-muted" data-urge-today>
          Today so far: {today.count} {today.count === 1 ? "urge" : "urges"}, strongest {today.strongest}.
        </p>
      )}
    </Screen>
  );
}
