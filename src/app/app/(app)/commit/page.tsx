"use client";
/**
 * Commitment (SPEC.md "Commitment"): a written promise to practice, signed with your name,
 * for 2, 4 or 8 weeks. The promises are things this device can see, so a slip never breaks
 * it. Week by week, what was promised next to what was done.
 */
import { useState } from "react";
import {
  BackLink,
  Button,
  Card,
  Screen,
  Segmented,
  TextArea,
  TextInput,
  Toggle,
} from "@/components/ui";
import { useAppData } from "@/components/shell";
import { endCommitment, signCommitment } from "@/lib/actions";
import { formatDay } from "@/lib/appday";
import {
  COMMIT_WEEKS,
  commitmentDay,
  commitmentEnd,
  commitmentFinished,
  commitmentWeeks,
  promiseLines,
  type Commitment,
  type CommitmentWeek,
} from "@/lib/commitment";
import { feedback } from "@/lib/feel";

const short = { month: "short", day: "numeric" } as const;

export default function CommitPage() {
  const { raw, d } = useAppData();
  const c = raw.meta.commitment ?? null;
  const [editing, setEditing] = useState(false);

  if (!c || editing)
    return (
      <CommitForm
        prev={c}
        onDone={() => setEditing(false)}
        onCancel={c ? () => setEditing(false) : undefined}
      />
    );

  const weeks = commitmentWeeks(
    c,
    {
      eveningDays: d.evenings.map((e) => e.day),
      lessonDays: raw.unitLogs.map((l) => l.day),
      urgeDays: raw.reviews.map((r) => r.day),
    },
    d.today,
  );
  return (
    <Signed
      c={c}
      weeks={weeks}
      today={d.today}
      onChange={() => setEditing(true)}
    />
  );
}

function Signed({
  c,
  weeks,
  today,
  onChange,
}: {
  c: Commitment;
  weeks: CommitmentWeek[];
  today: string;
  onChange: () => void;
}) {
  const [ending, setEnding] = useState(false);
  const total = c.weeks * 7;
  const day = commitmentDay(c, today);
  const finished = commitmentFinished(c, today);
  const keptWeeks = weeks.filter((w) => w.daysSoFar === 7 && w.kept).length;

  return (
    <Screen className="pt-4 pb-40">
      <BackLink href="/app/me">Me</BackLink>
      <h1 className="font-display mt-2 text-[1.75rem]">My commitment</h1>

      {finished ? (
        <div data-commit-finished>
          <Card tint="tide" className="mt-4">
            <p className="font-display text-[1.375rem] leading-snug">
              You saw it through: {c.weeks} weeks.
            </p>
            <p className="mt-1 text-muted">
              {keptWeeks} of {c.weeks} weeks kept in full. Make a new one to
              keep going, or end this one.
            </p>
          </Card>
        </div>
      ) : (
        <div className="mt-4">
          <div className="flex items-baseline justify-between text-[0.9375rem] font-semibold">
            <span>
              Day {day} of {total}
            </span>
            <span className="text-muted">
              Ends {formatDay(commitmentEnd(c), short)}
            </span>
          </div>
          <div
            className="mt-2 h-2 overflow-hidden rounded-full bg-surface-2"
            aria-hidden
          >
            <div
              className="h-full rounded-full bg-tide"
              style={{ width: `${(day / total) * 100}%` }}
            />
          </div>
        </div>
      )}

      {/* The signed promise, laid out like a short letter. */}
      <article
        className="mt-5 rounded-[var(--radius-card)] border-2 border-line bg-surface p-6"
        data-commit-signed
      >
        <p className="text-muted">
          {formatDay(c.start, short)} to {formatDay(commitmentEnd(c), short)}
        </p>
        <p className="font-display mt-3 text-[1.25rem]">I commit to:</p>
        <ul className="mt-2 space-y-1.5">
          {promiseLines(c).map((l) => (
            <li key={l} className="flex gap-2 text-[1.0625rem]">
              <span aria-hidden className="text-tide-ink">
                —
              </span>
              {l}
            </li>
          ))}
        </ul>
        {c.why && (
          <>
            <p className="mt-4 text-[0.875rem] font-semibold text-muted">
              Because
            </p>
            <p className="text-[1.0625rem]">{c.why}</p>
          </>
        )}
        {c.ifSlip && (
          <>
            <p className="mt-4 text-[0.875rem] font-semibold text-muted">
              If I slip
            </p>
            <p className="text-[1.0625rem]">{c.ifSlip}</p>
          </>
        )}
        <div className="mt-6 border-t border-line pt-3">
          <p className="font-display text-[1.5rem] italic">{c.signature}</p>
          <p className="text-[0.875rem] text-muted">
            Signed{" "}
            {formatDay(c.start, {
              weekday: "long",
              month: "long",
              day: "numeric",
            })}
          </p>
        </div>
      </article>

      <h2 className="mt-8 text-[1.25rem]">Promised and done</h2>
      <p className="text-[0.9375rem] text-muted">
        A slip doesn&rsquo;t break this. It&rsquo;s about showing up.
      </p>
      <ol className="mt-3 space-y-3" data-commit-weeks>
        {weeks.map((w) => (
          <WeekRow key={w.n} c={c} w={w} />
        ))}
      </ol>

      <div className="mt-8 flex flex-col gap-2">
        <Button
          full
          tone={finished ? "primary" : "secondary"}
          onClick={onChange}
        >
          {finished ? "Make a new one" : "Change it"}
        </Button>
        {ending ? (
          <div className="flex gap-2">
            <Button full tone="quiet" onClick={() => setEnding(false)}>
              Keep it
            </Button>
            <Button full tone="ember" onClick={() => endCommitment()}>
              End it
            </Button>
          </div>
        ) : (
          <button
            type="button"
            className="min-h-12 font-semibold text-muted underline underline-offset-4"
            onClick={() => setEnding(true)}
          >
            {finished ? "Close it" : "End it early"}
          </button>
        )}
      </div>
    </Screen>
  );
}

function WeekRow({ c, w }: { c: Commitment; w: CommitmentWeek }) {
  const started = w.daysSoFar > 0;
  const done = w.daysSoFar === 7;
  const status = !started
    ? "Not started"
    : done
      ? w.kept
        ? "Kept"
        : "Not all kept"
      : w.kept
        ? "On track"
        : "Behind";
  const color = !started
    ? "text-muted"
    : w.kept
      ? "text-tide-ink"
      : "text-ember";
  return (
    <li
      className="rounded-[var(--radius-card)] border-2 border-line p-4"
      data-week={w.n}
      data-status={status}
    >
      <div className="flex items-baseline justify-between gap-2">
        <p className="font-semibold">
          Week {w.n}{" "}
          <span className="font-normal text-muted">
            · {formatDay(w.start, short)}–{formatDay(w.end, short)}
          </span>
        </p>
        <p className={`text-[0.875rem] font-bold ${color}`}>{status}</p>
      </div>
      {started && (
        <dl className="mt-2 grid grid-cols-3 gap-2 text-center">
          {c.evenings && <Count label="Evenings" value={`${w.evenings}/7`} />}
          {c.lessonsPerWeek > 0 && (
            <Count
              label="Lessons"
              value={`${w.lessonDays}/${c.lessonsPerWeek}`}
            />
          )}
          {c.urgeFirst && <Count label="Urge tool" value={`${w.urgeUses}×`} />}
        </dl>
      )}
    </li>
  );
}

function Count({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-surface-2 py-2">
      <dt className="text-[0.75rem] font-semibold text-muted">{label}</dt>
      <dd className="font-display text-[1.125rem] tabular-nums">{value}</dd>
    </div>
  );
}

function CommitForm({
  prev,
  onDone,
  onCancel,
}: {
  prev: Commitment | null;
  onDone: () => void;
  onCancel?: () => void;
}) {
  const { raw } = useAppData();
  const [evenings, setEvenings] = useState(prev?.evenings ?? true);
  const [lessons, setLessons] = useState<Commitment["lessonsPerWeek"]>(
    prev?.lessonsPerWeek ?? 5,
  );
  const [urgeFirst, setUrgeFirst] = useState(prev?.urgeFirst ?? true);
  const [weeks, setWeeks] = useState<Commitment["weeks"]>(prev?.weeks ?? 4);
  const [why, setWhy] = useState(
    prev?.why ?? raw.meta.reasons?.[0] ?? raw.meta.valueCard ?? "",
  );
  const [ifSlip, setIfSlip] = useState(prev?.ifSlip ?? "");
  const [signature, setSignature] = useState("");
  const promises = promiseLines({
    evenings,
    lessonsPerWeek: lessons,
    urgeFirst,
  });
  const ready = promises.length > 0 && signature.trim().length > 0;

  return (
    <Screen className="pt-4 pb-40">
      <BackLink href="/app/me">Me</BackLink>
      <h1 className="font-display mt-2 text-[1.75rem]">
        {prev ? "A new commitment" : "Make a commitment"}
      </h1>
      <p className="text-muted">
        A promise to yourself, in writing. People keep plans they commit to out
        loud more often than ones they keep in their head. Pick what
        you&rsquo;ll do and for how long, then sign it.
      </p>
      {prev && (
        <p className="mt-2 text-[0.9375rem] text-muted">
          Signing this one replaces the current one and starts from today.
        </p>
      )}

      <Card className="mt-5 border-2 border-line">
        <h2 className="text-[1.125rem]">What I&rsquo;ll do</h2>
        <Toggle
          label="Check in every evening"
          checked={evenings}
          onChange={setEvenings}
        />
        <Segmented
          label="Lessons each week"
          value={lessons}
          onChange={setLessons}
          options={[
            { value: 0, label: "Not part of it" },
            { value: 3, label: "3 days" },
            { value: 5, label: "5 days" },
            { value: 7, label: "Every day" },
          ]}
        />
        <Toggle
          label="Open the Urge tool before acting on an urge"
          checked={urgeFirst}
          onChange={setUrgeFirst}
        />
        <p className="text-[0.875rem] text-muted">
          These are about showing up, not about a perfect record. A slip
          doesn&rsquo;t break your commitment.
        </p>
      </Card>

      <Card className="mt-4 border-2 border-line">
        <Segmented
          label="For how long"
          value={weeks}
          onChange={setWeeks}
          options={COMMIT_WEEKS.map((w) => ({ value: w, label: `${w} weeks` }))}
        />
        <TextArea
          label="Why I'm doing this"
          value={why}
          onChange={setWhy}
          maxLength={300}
          rows={2}
        />
        <TextArea
          label="If I slip, I'll…"
          value={ifSlip}
          onChange={setIfSlip}
          maxLength={300}
          rows={2}
          placeholder="Log it honestly, then do the next lesson the same day."
        />
      </Card>

      <Card className="mt-4 border-2 border-line">
        <TextInput
          label="Sign with your name or initials"
          value={signature}
          onChange={setSignature}
          maxLength={60}
          autoComplete="off"
        />
        <Button
          full
          disabled={!ready}
          onClick={async () => {
            await signCommitment({
              evenings,
              lessonsPerWeek: lessons,
              urgeFirst,
              weeks,
              why,
              ifSlip,
              signature,
            });
            feedback("milestone");
            onDone();
          }}
        >
          I commit
        </Button>
        {!promises.length && (
          <p className="mt-2 text-[0.875rem] text-muted">
            Pick at least one thing to do.
          </p>
        )}
        {onCancel && (
          <button
            type="button"
            className="mt-2 min-h-12 w-full font-semibold text-muted"
            onClick={onCancel}
          >
            Cancel
          </button>
        )}
      </Card>
    </Screen>
  );
}
