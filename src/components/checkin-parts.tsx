"use client";
/** Pieces the three daily check-ins share: the closed screen and the screen that gives something back. */
import { useEffect, type ReactNode } from "react";
import { Button, ButtonLink, Card, Eyebrow, Screen } from "@/components/ui";
import { CheckinScene } from "@/components/art";
import { openWindow, opensNext, WINDOWS, type CheckinKind } from "@/lib/checkin-window";
import { feedback } from "@/lib/feel";

const NAME: Record<CheckinKind, string> = { morning: "morning", afternoon: "afternoon", evening: "evening" };

/** Outside its window: when it opens, and the one that is open now, if it isn't done yet. */
export function CheckinClosed({ kind, now, doneNow }: { kind: CheckinKind; now: Date; doneNow: boolean }) {
  const open = openWindow(now);
  return (
    <Screen>
      <CheckinScene kind={kind} />
      <div className="mt-6" data-checkin-closed={kind}>
        <h1 className="text-[1.625rem] leading-tight">The {NAME[kind]} check-in {opensNext(kind, now)}.</h1>
        <p className="mt-2 text-muted">
          It&apos;s open {WINDOWS[kind].label}, so it catches the day at the right moment.
        </p>
        <div className="mt-6 flex flex-col gap-3">
          {!doneNow && (
            <ButtonLink href={`/app/checkin/${open}`} full>
              Do the {NAME[open]} check-in
            </ButtonLink>
          )}
          <ButtonLink href="/app/me" tone={doneNow ? "primary" : "secondary"} full>
            Back to Me
          </ButtonLink>
        </div>
      </div>
    </Screen>
  );
}

/** After saving: what the answers add up to, then Done. */
export function CheckinResult({ kind, headline, lines, tally, gained, extra, onDone }: { kind: CheckinKind; headline: string; lines: string[]; tally: string; gained: number; extra?: ReactNode; onDone: () => void }) {
  useEffect(() => feedback("done"), []);
  return (
    <Screen>
      <CheckinScene kind={kind} />
      <div className="mt-6" role="status" data-checkin-result={kind} style={{ animation: "rise 260ms var(--ease-calm) both" }}>
        <h1 className="font-display text-[1.75rem] leading-tight">{headline}</h1>
        {gained > 0 && <p className="mt-1 font-semibold text-tide-ink">+{gained} light</p>}
        {lines.length > 0 && (
          <Card className="mt-5" tint="tide">
            <ul className="flex flex-col gap-3">
              {lines.map((l) => (
                <li key={l} className="text-[1.0625rem] leading-snug">
                  {l}
                </li>
              ))}
            </ul>
          </Card>
        )}
        {extra}
        <Card className="mt-4">
          <Eyebrow>This week</Eyebrow>
          <p className="text-[1.0625rem]">{tally}</p>
        </Card>
        <Button full className="mt-6" onClick={onDone}>
          Done
        </Button>
      </div>
    </Screen>
  );
}
