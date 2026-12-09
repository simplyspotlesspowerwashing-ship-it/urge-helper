"use client";
/**
 * Course runner. Runs the current unit: sessions (one or two merged, optionally split in two
 * 5-minute parts, with a folded weekly review on Light), practice days, apply days, weekly
 * reviews, targeted module reviews, and graduation.
 */
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import { CORE_EXERCISE, getModule, getSession, lessonParagraphs, PLACES, PRACTICE_WEEKS_TEXT, PRACTICE_WEEK_NAMES } from "@content/course";
import { hasProgram, programDay, sessionCount, type ProgramDay } from "@content/program";
import type { ModuleNumber } from "@content/types";
import { PPCS6_CUTOFF } from "@content/ppcs6";
import { BackLink, Button, ButtonLink, Card, Eyebrow, Progress, Screen, Segmented, TextArea, TextInput } from "@/components/ui";
import { ModuleScene } from "@/components/art";
import { Exercise } from "@/components/exercises";
import { PpcsForm } from "@/components/ppcs";
import { useAppData } from "@/components/shell";
import { completeUnit, markHalfDone, saveScore, saveWeeklyAnswers } from "@/lib/actions";
import { DAILY_LEVELS, unitTitle } from "@/lib/calendar";
import { setMeta } from "@/lib/db";
import { feedback } from "@/lib/feel";
import { weekNumbers } from "@/lib/review";
import { skill } from "@/lib/skills";
import type { Unit, UnitLog } from "@/lib/types";

type Step =
  | { t: "intro" }
  | { t: "lesson"; s: number }
  | { t: "check"; s: number }
  | { t: "exercise"; s: number }
  | { t: "mission"; s: number }
  | { t: "weekly" }
  | { t: "practiceIntro" }
  | { t: "practice" }
  | { t: "recap" }
  | { t: "reflection" }
  | { t: "faith" }
  | { t: "rating" }
  | { t: "split" };

function stepsFor(unit: Unit, half: boolean, split: boolean, faith: boolean): Step[] {
  switch (unit.kind) {
    case "session": {
      const sessions = unit.sessions ?? [1];
      const m = unit.module as ModuleNumber;
      if (hasProgram(m)) {
        // A full program day: lesson cards, recall question, exercise, today's mission, reflection.
        const s = sessions[0];
        const out: Step[] = [{ t: "lesson", s }, { t: "check", s }, { t: "exercise", s }, { t: "mission", s }, { t: "reflection" }];
        if (faith && s === sessionCount(m)) out.push({ t: "faith" });
        out.push({ t: "rating" });
        return out;
      }
      const lessonsAndEx: Step[] = sessions.flatMap((s) => [{ t: "lesson", s } as Step, { t: "exercise", s } as Step]);
      const last = sessions.at(-1)!;
      const closing: Step[] = [{ t: "reflection" }];
      if (faith && (last === 5 || (unit.module === 5 && last === 6))) closing.push({ t: "faith" });
      closing.push({ t: "rating" });
      const head: Step[] = unit.foldedReview ? [{ t: "weekly" }] : [];
      if (split && sessions.length === 1) {
        // 5-minute days: part 1 is the lesson, part 2 the exercise and reflection.
        return half ? [lessonsAndEx[1], ...closing] : [...head, lessonsAndEx[0], { t: "split" }];
      }
      return [...head, ...lessonsAndEx, ...closing];
    }
    case "practice":
      return [{ t: "practiceIntro" }, { t: "practice" }, { t: "rating" }];
    case "targeted":
      return [{ t: "recap" }, { t: "practice" }, { t: "rating" }];
    case "review":
      return [{ t: "weekly" }];
    default:
      return [];
  }
}

export default function SessionPage() {
  const { raw, d } = useAppData();
  const router = useRouter();
  // Freeze the unit when the page opens, so finishing it doesn't swap the screen underneath.
  const [unit] = useState(d.unit);
  const course = d.course;
  const [partTwo, setPartTwo] = useState(false);
  const half = !!unit && (partTwo || course?.halfDone === unit.id);
  const split = raw.settings.dailyMinutes === 5;
  const steps = useMemo(() => (unit ? stepsFor(unit, half, split, raw.settings.faith) : []), [unit, half, split, raw.settings.faith]);
  const [i, setI] = useState(0);
  const [reflection, setReflection] = useState("");
  const [faithText, setFaithText] = useState("");
  const [end, setEnd] = useState<null | { moduleDone: ModuleNumber | null }>(null);
  const [startedWithCanStart] = useState(d.canStart);
  const topRef = useRef<HTMLDivElement>(null);

  if (!course || !unit) {
    return (
      <Screen className="pt-6">
        <BackLink href="/course" />
        <p className="mt-6">No session is waiting right now.</p>
      </Screen>
    );
  }
  if (end) return <EndScreen moduleDone={end.moduleDone} unit={unit} />;
  if (!startedWithCanStart) {
    return (
      <Screen className="pt-6">
        <BackLink href="/course" />
        <h1 className="font-display mt-6 text-2xl">{d.paused ? "The course is paused." : "Done for today."}</h1>
        <p className="mt-2 text-muted">
          {d.paused
            ? "Resume it in Settings on the Me tab when you're ready."
            : DAILY_LEVELS === 1
              ? "Today's session is done. The next one opens tomorrow. Spacing it out is part of how it works."
              : `You've done ${DAILY_LEVELS} sessions today. The next one opens tomorrow.`}
        </p>
      </Screen>
    );
  }
  if (unit.kind === "apply") return <ApplyScreen unit={unit} />;
  if (unit.kind === "graduation") return <Graduation unitId={unit.id} />;

  const step = steps[i];
  const mod = unit.module as ModuleNumber;
  const place = PLACES[mod];
  const next = () => {
    setI((x) => Math.min(x + 1, steps.length - 1));
    requestAnimationFrame(() => {
      window.scrollTo({ top: 0 });
      topRef.current?.focus();
    });
  };
  const finish = async (rating: UnitLog["rating"]) => {
    const res = await completeUnit(unit.id, { rating, reflection: reflection.trim(), faith: faithText.trim() });
    feedback(res.moduleDone ? "milestone" : "done");
    setEnd({ moduleDone: res.moduleDone });
  };
  const title = unitTitle(unit, (m, n) => getSession(m, n).title);

  return (
    <Screen className="pt-4 pb-16">
      <div className="flex items-center justify-between">
        <BackLink href="/course">Save and leave</BackLink>
        <span className="text-sm text-muted">{place.place}</span>
      </div>
      <Progress value={(i + 1) / (steps.length + 1)} label={`${title}, step ${i + 1} of ${steps.length}`} />
      <div ref={topRef} tabIndex={-1} className="outline-none">
        {step.t === "lesson" &&
          (programDay(mod, step.s) ? (
            <DayLesson day={programDay(mod, step.s)!} onNext={next} />
          ) : (
            <Lesson module={mod} s={step.s} onNext={next} first={i === 0 || (unit.foldedReview && i === 1)} />
          ))}

        {step.t === "check" && <Check day={programDay(mod, step.s)!} onNext={next} />}

        {step.t === "mission" && <Mission day={programDay(mod, step.s)!} today={d.today} onNext={next} />}

        {step.t === "exercise" && (
          <ExerciseStep module={mod} s={step.s} onDone={next} raw={raw} />
        )}

        {step.t === "split" && (
          <div className="mt-10 text-center">
            <h1 className="font-display text-2xl">Part 1 done.</h1>
            <p className="mt-2 text-muted">Do the exercise now, or come back to it later today.</p>
            <Button
              full
              className="mt-8"
              onClick={async () => {
                await markHalfDone(unit.id);
                setPartTwo(true);
                setI(0);
              }}
            >
              Continue to part 2
            </Button>
            <Button
              tone="secondary"
              full
              className="mt-3"
              onClick={async () => {
                await markHalfDone(unit.id);
                router.push("/course");
              }}
            >
              Later today
            </Button>
          </div>
        )}

        {step.t === "weekly" && (
          <WeeklyReview
            folded={unit.kind === "session"}
            onDone={async () => {
              if (unit.kind === "review") await finish(null);
              else next();
            }}
          />
        )}

        {step.t === "practiceIntro" && (
          <div className="mt-6">
            <Eyebrow>{unit.practiceLabel ?? (PRACTICE_WEEK_NAMES[mod] ? `Practice week ${PRACTICE_WEEK_NAMES[mod]!.letter}: ${PRACTICE_WEEK_NAMES[mod]!.name}` : "Practice")}</Eyebrow>
            <h1 className="font-display text-[1.75rem]">{title}</h1>
            <p className="mt-4 text-[1.0625rem]">
              {unit.reason === "lapses"
                ? "A few slips close together. One more week on this part of the course, practicing the core exercise on fresh situations."
                : unit.reason === "profile"
                  ? "Extra practice, added for your plan."
                  : "Five minutes. Repeat this unit's core exercise on a new urge or day from your logs. Skills become automatic only after many calm repetitions."}
            </p>
            <details className="mt-4 text-muted">
              <summary className="min-h-12 cursor-pointer py-3">Why practice weeks</summary>
              <p>{PRACTICE_WEEKS_TEXT}</p>
            </details>
            <Button full className="mt-8" onClick={next}>
              Start
            </Button>
          </div>
        )}

        {step.t === "recap" && <Recap module={mod} reason={unit.reason} onNext={next} />}

        {step.t === "practice" && (
          <div className="mt-6">
            <Exercise kind={CORE_EXERCISE[mod]} raw={raw} onDone={next} repeat />
          </div>
        )}

        {step.t === "reflection" && (
          <div className="mt-8">
            <Eyebrow>Reflection</Eyebrow>
            <h2 className="font-display text-[1.375rem]">{getSession(mod, (unit.sessions ?? [1]).at(-1)!).reflection || "What will you take from this?"}</h2>
            <div className="mt-4">
              <TextArea label="One line is enough" value={reflection} onChange={setReflection} rows={2} />
            </div>
            <Button full className="mt-6" onClick={next}>
              {reflection.trim() ? "Save" : "Skip"}
            </Button>
          </div>
        )}

        {step.t === "faith" && (
          <div className="mt-8">
            <Eyebrow>Faith reflection</Eyebrow>
            <h2 className="font-display text-[1.375rem]">{getModule(mod).faith}</h2>
            <div className="mt-4">
              <TextArea label="Optional" value={faithText} onChange={setFaithText} rows={2} />
            </div>
            <Button full className="mt-6" onClick={next}>
              {faithText.trim() ? "Save" : "Skip"}
            </Button>
          </div>
        )}

        {step.t === "rating" && <Rating onPick={finish} />}
      </div>
    </Screen>
  );
}

function Lesson({ module, s, onNext, first }: { module: ModuleNumber; s: number; onNext: () => void; first?: boolean }) {
  const session = getSession(module, s);
  const paras = lessonParagraphs(session.lesson, session.keyLine);
  return (
    <article className="mt-6">
      {first && s === 1 && (
        <div className="mb-6 overflow-hidden rounded-[var(--radius-card)]">
          <ModuleScene module={module} />
        </div>
      )}
      <Eyebrow>
        Unit {module}, lesson {s}
      </Eyebrow>
      <h1 className="font-display text-[1.75rem] leading-tight">{session.title}</h1>
      <div className="mt-5 space-y-4 text-[1.0625rem] leading-relaxed">
        {paras.map((p, k) =>
          p.key ? (
            <p key={k} className="font-display border-l-4 border-dawn py-1 pl-4 text-[1.25rem] leading-snug">
              {p.text}
            </p>
          ) : (
            <p key={k}>{p.text}</p>
          ),
        )}
      </div>
      <Button full className="mt-8" onClick={onNext}>
        To the exercise
      </Button>
    </article>
  );
}

/** A program day's lesson: one card at a time, the key line set apart. */
function DayLesson({ day, onNext }: { day: ProgramDay; onNext: () => void }) {
  const [c, setC] = useState(0);
  const total = day.cards.length;
  const card = day.cards[c];
  const at = card.indexOf(day.keyLine);
  const last = c === total - 1;
  return (
    <article className="mt-6">
      {c === 0 && day.n === 1 && (
        <div className="mb-6 overflow-hidden rounded-[var(--radius-card)]">
          <ModuleScene module={day.module} />
        </div>
      )}
      <Eyebrow>
        Day {dayNumber(day)} · Unit {day.module}
      </Eyebrow>
      <h1 className="font-display text-[1.75rem] leading-tight">{day.title}</h1>
      <div key={c} className="anim-rise mt-5 min-h-[12rem] text-[1.125rem] leading-relaxed" aria-live="polite">
        {at >= 0 ? (
          <>
            {card.slice(0, at)}
            <span className="font-display mt-3 mb-3 block border-l-4 border-dawn py-1 pl-4 text-[1.3125rem] leading-snug">{day.keyLine}</span>
            {card.slice(at + day.keyLine.length)}
          </>
        ) : (
          card
        )}
      </div>
      <div className="mt-6 flex items-center justify-center gap-1.5" aria-label={`Card ${c + 1} of ${total}`}>
        {day.cards.map((_, k) => (
          <span key={k} className={`h-2 rounded-full transition-all ${k === c ? "w-6 bg-tide" : k < c ? "w-2 bg-tide/50" : "w-2 bg-line"}`} />
        ))}
      </div>
      {last && day.sources.length > 0 && (
        <p className="mt-6 text-[0.8125rem] text-muted">
          Based on: {day.sources.join("; ")}. Full list in{" "}
          <Link href="/science" className="underline underline-offset-2">
            The science
          </Link>
          .
        </p>
      )}
      <div className="mt-6 flex gap-3">
        {c > 0 && (
          <Button tone="secondary" onClick={() => setC(c - 1)}>
            Back
          </Button>
        )}
        <Button full onClick={() => (last ? onNext() : setC(c + 1))}>
          {last ? "Quick question" : "Next"}
        </Button>
      </div>
    </article>
  );
}

/** Day number across the program, counting the units written as daily sessions before this one. */
function dayNumber(day: ProgramDay): number {
  let n = 0;
  for (let m = 1; m < day.module; m++) n += sessionCount(m as ModuleNumber);
  return n + day.n;
}

/** One recall question: answering from memory is what makes a lesson stick. */
function Check({ day, onNext }: { day: ProgramDay; onNext: () => void }) {
  const [picked, setPicked] = useState<number | null>(null);
  const right = picked === day.check.answer;
  return (
    <div className="mt-6">
      <Eyebrow>Quick question</Eyebrow>
      <h2 className="font-display text-[1.5rem] leading-snug">{day.check.q}</h2>
      <div className="mt-5 space-y-3" role="radiogroup" aria-label={day.check.q}>
        {day.check.options.map((o, k) => {
          const chosen = picked === k;
          const isAnswer = k === day.check.answer;
          const reveal = picked !== null;
          return (
            <button
              key={o}
              type="button"
              role="radio"
              aria-checked={chosen}
              disabled={reveal}
              onClick={() => {
                setPicked(k);
                feedback(k === day.check.answer ? "done" : "tap");
              }}
              className={`pressable flex min-h-14 w-full items-center rounded-[var(--radius-card)] border-2 px-4 py-3 text-left font-semibold ${
                reveal && isAnswer ? "border-tide bg-tide-soft" : reveal && chosen ? "border-ember bg-surface" : "border-line bg-surface"
              }`}
            >
              {o}
            </button>
          );
        })}
      </div>
      {picked !== null && (
        <div className="anim-rise mt-5" role="status">
          <p className="font-semibold">{right ? "That's it." : "Not quite."}</p>
          <p className="mt-1">{day.check.why}</p>
          <Button full className="mt-6" onClick={onNext}>
            To the exercise
          </Button>
        </div>
      )}
    </div>
  );
}

/** Today's mission: one thing to try in real life before tomorrow. Shown on the Me tab until done. */
function Mission({ day, today, onNext }: { day: ProgramDay; today: string; onNext: () => void }) {
  return (
    <div className="mt-6">
      <Eyebrow>Today&rsquo;s mission</Eyebrow>
      <Card tint="dawn" className="mt-2">
        <h2 className="font-display text-[1.5rem] leading-snug">{day.mission.title}</h2>
        <p className="mt-2 text-[1.0625rem]">{day.mission.detail}</p>
      </Card>
      <p className="mt-3 text-[0.9375rem] text-muted">It stays on your Me tab today. Tick it off when it&rsquo;s done.</p>
      <Button
        full
        className="mt-6"
        onClick={async () => {
          await setMeta("mission", { id: `m${day.module}s${day.n}`, day: today, title: day.mission.title, detail: day.mission.detail, done: false });
          onNext();
        }}
      >
        Got it
      </Button>
    </div>
  );
}

function ExerciseStep({ module, s, onDone, raw }: { module: ModuleNumber; s: number; onDone: () => void; raw: ReturnType<typeof useAppData>["raw"] }) {
  const session = getSession(module, s);
  return (
    <div className="mt-6">
      <Eyebrow>Exercise</Eyebrow>
      <p className="text-[1.0625rem]">{session.exercise}</p>
      <div className="mt-4">
        <Exercise kind={session.kind} raw={raw} onDone={onDone} day={session.day} />
      </div>
    </div>
  );
}

function Recap({ module, reason, onNext }: { module: ModuleNumber; reason?: Unit["reason"]; onNext: () => void }) {
  const m = getModule(module);
  return (
    <div className="mt-6">
      <Eyebrow>Unit review</Eyebrow>
      <h1 className="font-display text-[1.75rem]">{m.title}</h1>
      <p className="mt-2 text-muted">
        {reason === "return" ? "A short return to the part of the course that fits what's been happening." : "A short review of the part of the course your recent slips point to."}
      </p>
      <ul className="mt-6 space-y-3">
        {[1, 2, 3, 4, 5].map((n) => {
          const s = getSession(module, n);
          return (
            <li key={n}>
              <Card>
                <p className="text-sm text-muted">{s.title}</p>
                <p className="font-display mt-1 text-lg">{s.keyLine}</p>
              </Card>
            </li>
          );
        })}
      </ul>
      <Button full className="mt-8" onClick={onNext}>
        Practice it once
      </Button>
    </div>
  );
}

function Rating({ onPick }: { onPick: (r: UnitLog["rating"]) => void | Promise<void> }) {
  const [busy, setBusy] = useState(false);
  const pick = async (r: UnitLog["rating"]) => {
    if (busy) return;
    setBusy(true);
    await onPick(r);
  };
  return (
    <div className="mt-10">
      <h2 className="font-display text-[1.375rem]">How useful was this?</h2>
      <div className="mt-4">
        <Segmented
          label="How useful was this?"
          hideLabel
          options={[
            { value: "useful" as const, label: "Useful" },
            { value: "somewhat" as const, label: "Somewhat" },
            { value: "not" as const, label: "Not really" },
          ]}
          value={null}
          onChange={pick}
        />
      </div>
      <Button tone="quiet" className="mt-2" disabled={busy} onClick={() => pick(null)}>
        Skip
      </Button>
    </div>
  );
}

function WeeklyReview({ folded, onDone }: { folded: boolean; onDone: () => void | Promise<void> }) {
  const { raw, d } = useAppData();
  const n = weekNumbers(raw, d.today);
  const [helped, setHelped] = useState("");
  const [inTheWay, setInTheWay] = useState("");
  const [change, setChange] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <div className="mt-6">
      <Eyebrow>{folded ? "Last week, briefly" : "Weekly review"}</Eyebrow>
      <h1 className="font-display text-[1.75rem]">Your week in numbers</h1>
      <dl className="mt-4 grid grid-cols-2 gap-3">
        <Num label="Check-ins done" value={n.checkins} />
        <Num label="Urges" value={n.urges} />
        <Num label="Average strength" value={n.avgStrength ?? "–"} />
        <Num label="Lapses" value={n.lapses} />
      </dl>
      <p className="mt-3 text-muted">{n.bestSkill ? `Worked best: ${n.bestSkill}.` : "No skill outcomes logged this week yet."}</p>
      <div className="mt-6 space-y-4">
        <TextInput label="What helped most this week?" value={helped} onChange={setHelped} />
        <TextInput label="What got in the way?" value={inTheWay} onChange={setInTheWay} />
        <TextInput label="What's one change for next week?" value={change} onChange={setChange} hint="It shows up on the Me tab next Monday." />
      </div>
      <Button
        full
        className="mt-8"
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          if (helped.trim() || inTheWay.trim() || change.trim()) await saveWeeklyAnswers({ helped: helped.trim(), inTheWay: inTheWay.trim(), change: change.trim() });
          await onDone();
          setBusy(false);
        }}
      >
        {folded ? "Continue" : "Finish the review"}
      </Button>
    </div>
  );
}

function Num({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="rounded-[var(--radius-card)] bg-surface p-4">
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="font-display text-3xl">{value}</dd>
    </div>
  );
}

function ApplyScreen({ unit }: { unit: Unit }) {
  const m = getModule(unit.module as ModuleNumber);
  return (
    <Screen className="pt-4 pb-16">
      <BackLink href="/course" />
      <div className="mt-6">
        <Eyebrow>Apply day · {PLACES[m.n].place}</Eyebrow>
        <h1 className="font-display text-[1.75rem]">Today&rsquo;s real-world task</h1>
        <Card className="mt-6" tint="dawn">
          <p className="text-[1.125rem]">{m.applyDay.charAt(0).toUpperCase() + m.applyDay.slice(1)}</p>
        </Card>
        <p className="mt-4 text-muted">Confirm it in tonight&rsquo;s evening check-in. That completes the day.</p>
        <ButtonLink href="/course" full className="mt-8">
          Got it
        </ButtonLink>
      </div>
    </Screen>
  );
}

function EndScreen({ moduleDone, unit }: { moduleDone: ModuleNumber | null; unit: Unit }) {
  const { d } = useAppData();
  if (moduleDone) {
    const p = PLACES[moduleDone];
    const nextPlace = d.unit?.module && d.unit.module !== moduleDone ? PLACES[d.unit.module as ModuleNumber] : null;
    return (
      <Screen className="pt-8 pb-16 text-center">
        <div className="anim-fade overflow-hidden rounded-[var(--radius-card)]">
          <ModuleScene module={moduleDone} />
        </div>
        <Eyebrow>Unit complete</Eyebrow>
        <h1 className="font-display text-[2rem]">{p.place}</h1>
        <p className="mt-2 text-muted">{getModule(moduleDone).title}. {p.idea}.</p>
        {nextPlace && <p className="mt-6">Next stop: {nextPlace.place}.</p>}
        <ButtonLink href="/course" tone="secondary" full className="mt-8">
          See the path
        </ButtonLink>
        <ButtonLink href="/course" full className="mt-3">
          Done
        </ButtonLink>
      </Screen>
    );
  }
  return (
    <Screen className="pt-16 pb-16 text-center">
      <span className="anim-rise mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-tide text-on-tide" aria-hidden>
        <svg viewBox="0 0 24 24" className="h-10 w-10">
          <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      <h1 className="font-display mt-6 text-[2rem]">{unit.kind === "review" ? "Review done." : unit.kind === "session" && unit.module && hasProgram(unit.module) ? `Day ${unit.sessions?.[0] ?? ""} done.` : "Session done."}</h1>
      <p className="mt-2 text-muted">
        {d.streak > 0 ? `${d.streak} ${d.streak === 1 ? "day" : "days"} of practice in a row.` : "Practice logged."}
      </p>
      {d.unit && !d.paused && (
        <p className="mt-4 text-[0.9375rem]">
          {d.canStart ? "The next session is open if you want to keep going." : "That's today's session done. The next one opens tomorrow."}
        </p>
      )}
      <ButtonLink href="/course" full className="mt-10">
        Continue
      </ButtonLink>
    </Screen>
  );
}

function Graduation({ unitId }: { unitId: string }) {
  const { raw, d } = useAppData();
  const router = useRouter();
  const [stage, setStage] = useState<"intro" | "score" | "numbers" | "letter">("intro");
  const [score, setScore] = useState<number | null>(null);
  const intake = raw.scores.find((s) => s.kind === "intake")?.score ?? raw.meta.intake?.ppcsScore ?? null;
  const topSkills = d.ranked.filter((id) => d.stats[id].uses > 0).slice(0, 3);
  const letter = raw.meta.letter;

  if (stage === "intro")
    return (
      <Screen className="pt-8 pb-16">
        <BackLink href="/course" />
        <Eyebrow>{PLACES[6].place}</Eyebrow>
        <h1 className="font-display text-[1.75rem]">Graduation</h1>
        <p className="mt-4 text-[1.0625rem]">Six questions you answered on day one, once more. Then what changed, in numbers, and the letter you wrote to yourself.</p>
        <Button full className="mt-8" onClick={() => setStage("score")}>
          Start
        </Button>
      </Screen>
    );
  if (stage === "score")
    return (
      <Screen className="pt-8 pb-16">
        <PpcsForm
          onDone={async (answers, s) => {
            await saveScore("graduation", answers, s);
            setScore(s);
            setStage("numbers");
          }}
        />
      </Screen>
    );
  if (stage === "numbers")
    return (
      <Screen className="pt-8 pb-16">
        <h1 className="font-display text-[1.75rem]">What changed</h1>
        <dl className="mt-6 grid grid-cols-2 gap-3">
          <Num label="Score at the start" value={intake ?? "–"} />
          <Num label="Score now" value={score ?? "–"} />
          <Num label="Total clean days" value={d.totalClean} />
          <Num label="Practice days" value={d.practiceDays} />
          <Num label="Urges ridden out" value={d.urgesRidden} />
        </dl>
        <p className="mt-4 text-muted">
          Scores run from 6 to 42. {score != null && score < PPCS6_CUTOFF ? `${score} is below the cut-off of ${PPCS6_CUTOFF}.` : `The cut-off is ${PPCS6_CUTOFF}.`}
          {intake != null && score != null && intake > score ? ` Down ${intake - score} points since you started.` : ""}
        </p>
        {topSkills.length > 0 && (
          <Card className="mt-6">
            <p className="font-semibold">What worked best for you</p>
            <ol className="mt-2 list-decimal pl-5">
              {topSkills.map((id) => (
                <li key={id}>
                  {d.stats[id] && `${skill(id).name}: worked ${d.stats[id].successes} of ${d.stats[id].uses} times`}
                </li>
              ))}
            </ol>
          </Card>
        )}
        <Button full className="mt-8" onClick={() => setStage("letter")}>
          {letter ? "Open your letter" : "Continue"}
        </Button>
      </Screen>
    );
  return (
    <Screen className="pt-8 pb-16">
      {letter ? (
        <>
          <Eyebrow>Written {new Date(letter.at).toLocaleDateString(undefined, { month: "long", day: "numeric" })}</Eyebrow>
          <h1 className="font-display text-[1.75rem]">Your letter</h1>
          <Card className="mt-6" tint="dawn">
            <p className="text-[1.125rem] leading-relaxed whitespace-pre-line">{letter.text}</p>
          </Card>
        </>
      ) : (
        <h1 className="font-display text-[1.75rem]">The course is done.</h1>
      )}
      <p className="mt-6 text-muted">From here, lighter check-ins, a monthly booster, and the tools whenever you need them.</p>
      <Button
        full
        className="mt-8"
        onClick={async () => {
          if (letter) await setMeta("letter", { ...letter, openedAt: new Date().toISOString() });
          await completeUnit(unitId, { rating: null, reflection: "", faith: "" });
          router.replace("/course");
        }}
      >
        Enter maintenance
      </Button>
    </Screen>
  );
}


