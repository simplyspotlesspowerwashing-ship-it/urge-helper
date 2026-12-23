"use client";
/**
 * Course runner. Runs the current unit: sessions (one or two merged, optionally split in two
 * 5-minute parts, with a folded weekly review on Light), practice days, apply days, weekly
 * reviews, targeted module reviews, and graduation.
 */
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CORE_EXERCISE, getModule, getSession, lessonParagraphs, PLACES, PRACTICE_WEEKS_TEXT, PRACTICE_WEEK_NAMES } from "@content/course";
import { dayMinutes, hasProgram, isWeekEnd, LIGHT, practiceFor, programDay, programDayNumber, sessionCount, thinkQuestions, type DailyMinutes, type PracticeKind, type ProgramDay, type YoursSource } from "@content/program";
import type { ModuleNumber } from "@content/types";
import { PPCS6_CUTOFF } from "@content/ppcs6";
import { useAccount } from "@/components/account-sync";
import { accountsAvailable } from "@/lib/account";
import { BackLink, Button, ButtonLink, Card, Eyebrow, Progress, Screen, Segmented, TextArea, TextInput } from "@/components/ui";
import { Exercise } from "@/components/exercises";
import { LessonCardView, LightIcon, LightPop } from "@/components/lesson-cards";
import { PpcsForm } from "@/components/ppcs";
import { PracticeBlock } from "@/components/practice-block";
import { KeepLearning } from "@/components/keep-learning";
import { CalendarReminder } from "@/components/calendar-reminder";
import { useAppData } from "@/components/shell";
import { awardLight, completeUnit, markHalfDone, openChest, saveScore, saveWeeklyAnswers, setMissionDone, skipMissionFollowUp } from "@/lib/actions";
import { DAILY_LEVELS, unitTitle } from "@/lib/calendar";
import { findInsight } from "@/lib/trends";
import type { ChestReward } from "@/lib/rewards";
import { setMeta, updateMeta } from "@/lib/db";
import { Check as CheckMark, ShieldCheck, Sparkle, TreasureChest } from "@phosphor-icons/react/dist/ssr";
import { feedback } from "@/lib/feel";
import { weekNumbers } from "@/lib/review";
import { skill } from "@/lib/skills";
import type { Unit, UnitLog } from "@/lib/types";

type Step =
  | { t: "intro" }
  | { t: "followup" }
  | { t: "lesson"; s: number }
  | { t: "check"; s: number }
  | { t: "exercise"; s: number }
  | { t: "mission"; s: number }
  | { t: "block"; s: number; k: PracticeKind; idx: number; of: number }
  | { t: "weekly" }
  | { t: "practiceIntro" }
  | { t: "practice" }
  | { t: "recap" }
  | { t: "reflection" }
  | { t: "faith" }
  | { t: "rating" }
  | { t: "split" };

function stepsFor(unit: Unit, half: boolean, split: boolean, faith: boolean, followUp = false, minutes: DailyMinutes = 5): Step[] {
  switch (unit.kind) {
    case "session": {
      const sessions = unit.sessions ?? [1];
      const m = unit.module as ModuleNumber;
      if (hasProgram(m)) {
        // A full program day: lesson cards, recall question, exercise, today's mission, reflection.
        const s = sessions[0];
        // The introduction: the lesson and one question, then straight on to Day 1.
        if (s === 0) return [{ t: "lesson", s }, { t: "check", s }, { t: "rating" }];
        // Extra practice blocks for the time the user chose (10 or 20 minutes), after the exercise.
        const blocks = practiceFor(s, minutes, m);
        const practice: Step[] = blocks.map((k, j) => ({ t: "block", s, k, idx: j + 1, of: blocks.length }));
        const out: Step[] = [
          ...(followUp ? [{ t: "followup" } as Step] : []),
          { t: "lesson", s },
          { t: "check", s },
          { t: "exercise", s },
          ...practice,
          { t: "mission", s },
          { t: "reflection" },
        ];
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

const PROGRESS_KEY = "uh-session-progress";
type SavedProgress = { unitId: string; day: string; i: number; earned: number; alreadySaved: number; minutes?: DailyMinutes; card?: number };

/** Your place in an unfinished day, kept until you finish it, whichever day you come back. */
function readProgress(unitId: string | undefined): SavedProgress | null {
  if (!unitId || typeof window === "undefined") return null;
  try {
    const p = JSON.parse(localStorage.getItem(PROGRESS_KEY) ?? "null") as SavedProgress | null;
    return p && p.unitId === unitId ? p : null;
  } catch {
    return null;
  }
}

export default function SessionPage() {
  // A new key starts a fresh run, e.g. going from the introduction straight into Day 1.
  const [run, setRun] = useState(0);
  const router = useRouter();
  return (
    <Suspense>
      <SessionRun
        key={run}
        onAgain={() => {
          router.replace("/app/session");
          setRun((r) => r + 1);
          window.scrollTo({ top: 0 });
        }}
      />
    </Suspense>
  );
}

function SessionRun({ onAgain }: { onAgain: () => void }) {
  const { raw, d } = useAppData();
  const router = useRouter();
  // Freeze the unit when the page opens, so finishing it doesn't swap the screen underneath.
  // Tester mode can open any unit with ?unit=<id>; anything but the next unit is a preview.
  const wanted = useSearchParams().get("unit");
  const [unit] = useState(() => {
    const u = d.tester && wanted ? d.course?.units.find((x) => x.id === wanted) : undefined;
    return u ?? d.unit;
  });
  // Fixed at open: once the unit is saved, the next unit becomes current.
  const [preview] = useState(() => !!unit && unit.id !== d.unit?.id);
  const course = d.course;
  // Leaving mid-session keeps your place, down to the card, until the day is finished.
  const [saved] = useState(() => (preview ? null : readProgress(unit?.id)));
  const [partTwo, setPartTwo] = useState(false);
  const half = !!unit && (partTwo || course?.halfDone === unit.id);
  // The split 5-minute mode is retired: program days take about three minutes.
  const split = false;
  // Ask about the last mission once, at the start of the next program day.
  const [askFollowUp] = useState(() => {
    const m = raw.meta.mission;
    return !preview && !saved && !!m && m.day !== d.today && !m.done && !m.followedUp;
  });
  // Fixed at open (or taken from the saved place), so changing it in Settings can't shift the steps.
  const [minutes] = useState<DailyMinutes>(() => saved?.minutes ?? raw.settings.dailyMinutes ?? 10);
  const steps = useMemo(
    () => (unit ? stepsFor(unit, half, split, raw.settings.faith, askFollowUp, minutes) : []),
    [unit, half, split, raw.settings.faith, askFollowUp, minutes],
  );
  // Light earned so far in this session; saved when the session is finished.
  const [earned, setEarned] = useState(saved?.earned ?? 0);
  // Part of it may already be saved (the mission follow-up saves its own light at once).
  const [alreadySaved, setAlreadySaved] = useState(saved?.alreadySaved ?? 0);
  const addLight = useCallback((n: number, saved = false) => {
    setEarned((x) => x + n);
    if (saved) setAlreadySaved((x) => x + n);
  }, []);
  const [i, setI] = useState(() => Math.min(saved?.i ?? 0, Math.max(steps.length - 1, 0)));
  const [card, setCard] = useState(() => saved?.card ?? 0);
  useEffect(() => {
    if (!unit || preview || (i === 0 && card === 0)) return;
    localStorage.setItem(PROGRESS_KEY, JSON.stringify({ unitId: unit.id, day: d.today, i, earned, alreadySaved, minutes, card } satisfies SavedProgress));
  }, [unit, preview, i, earned, alreadySaved, d.today, minutes, card]);
  const [reflection, setReflection] = useState("");
  const [faithText, setFaithText] = useState("");
  const [end, setEnd] = useState<null | { moduleDone: ModuleNumber | null; gained: number }>(null);
  const [startedWithCanStart] = useState(d.canStart || preview);
  const topRef = useRef<HTMLDivElement>(null);

  if (!course || !unit) {
    return (
      <Screen className="pt-6">
        <BackLink href="/app/course" />
        <p className="mt-6">No session is waiting right now.</p>
      </Screen>
    );
  }
  if (end) return <EndScreen moduleDone={end.moduleDone} unit={unit} gained={end.gained} preview={preview} onAgain={onAgain} />;
  if (!startedWithCanStart) {
    return (
      <Screen className="pt-6">
        <BackLink href="/app/course" />
        <h1 className="font-display mt-6 text-2xl">{d.paused ? "The course is paused." : "Done for today."}</h1>
        <p className="mt-2 text-muted">
          {d.paused
            ? "Resume it in Settings (the gear on the Me tab) when you're ready."
            : DAILY_LEVELS === 1
              ? "Today's session is done. The next one opens tomorrow. Spacing it out is part of how it works."
              : `You've done ${DAILY_LEVELS} sessions today. The next one opens tomorrow.`}
        </p>
        {!d.paused && <KeepLearning module={(unit.module ?? 1) as ModuleNumber} />}
      </Screen>
    );
  }
  if (unit.kind === "apply") return <ApplyScreen unit={unit} />;
  if (unit.kind === "graduation") return <Graduation unitId={unit.id} />;

  const step = steps[i];
  const mod = unit.module as ModuleNumber;
  const isProgram = unit.kind === "session" && !!mod && hasProgram(mod);
  const place = PLACES[mod];
  const next = () => {
    setI((x) => Math.min(x + 1, steps.length - 1));
    requestAnimationFrame(() => {
      window.scrollTo({ top: 0 });
      topRef.current?.focus();
    });
  };
  const jump = (to: number) => {
    if (to < 0) return next();
    setI(to);
    requestAnimationFrame(() => {
      window.scrollTo({ top: 0 });
      topRef.current?.focus();
    });
  };
  const finish = async (rating: UnitLog["rating"]) => {
    if (preview) {
      // Tester preview: nothing is saved.
      setEnd({ moduleDone: null, gained: isProgram ? LIGHT.session + earned : 0 });
      return;
    }
    localStorage.removeItem(PROGRESS_KEY);
    const res = await completeUnit(unit.id, { rating, reflection: reflection.trim(), faith: faithText.trim() });
    // Light for showing up, plus what was earned on the way. Nothing here depends on clean days.
    const gained = isProgram ? LIGHT.session + earned : 0;
    if (gained - alreadySaved > 0) await awardLight(gained - alreadySaved);
    feedback(res.moduleDone ? "milestone" : "done");
    window.dispatchEvent(new Event("uh-backup-now"));
    setEnd({ moduleDone: res.moduleDone, gained });
  };
  const title = unitTitle(unit, (m, n) => getSession(m, n).title);

  return (
    <Screen className="pt-4 pb-16">
      <div className="flex items-center justify-between">
        <BackLink href="/app/course">Save and leave</BackLink>
        {isProgram ? (
          <span className="flex items-center gap-1 font-extrabold text-dawn-ink" aria-label={`${earned} light earned this session`}>
            <LightIcon size={16} />
            <span key={earned} className={earned ? "anim-pop" : ""}>
              {earned}
            </span>
          </span>
        ) : (
          <span className="text-sm text-muted">{place.place}</span>
        )}
      </div>
      <Progress value={(i + 1) / (steps.length + 1)} label={`${title}, step ${i + 1} of ${steps.length}`} />
      <div ref={topRef} tabIndex={-1} className="outline-none">
        {step.t === "lesson" &&
          (programDay(mod, step.s) ? (
            <DayLesson day={programDay(mod, step.s)!} mine={raw.meta} notes={raw.meta.thinkNotes} save={!preview} startAt={card} onCard={setCard} onNext={next} onLight={addLight} />
          ) : (
            <Lesson module={mod} s={step.s} onNext={next} />
          ))}

        {step.t === "followup" && raw.meta.mission && <FollowUp mission={raw.meta.mission} onNext={next} onLight={addLight} />}

        {step.t === "check" && <Check day={programDay(mod, step.s)!} onNext={next} onLight={addLight} />}

        {step.t === "mission" && <Mission day={programDay(mod, step.s)!} today={d.today} onNext={next} save={!preview} />}

        {step.t === "exercise" && (
          <ExerciseStep module={mod} s={step.s} onDone={next} raw={raw} />
        )}

        {step.t === "block" && (
          <PracticeBlock
            key={`${step.s}-${step.idx}`}
            kind={step.k}
            dayN={step.s}
            module={mod}
            index={step.idx}
            of={step.of}
            raw={raw}
            onLight={addLight}
            onDone={next}
            onSkip={next}
            onSkipAll={step.idx < step.of ? () => jump(steps.findIndex((x) => x.t === "mission")) : undefined}
          />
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
                router.push("/app/course");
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

function Lesson({ module, s, onNext }: { module: ModuleNumber; s: number; onNext: () => void }) {
  const session = getSession(module, s);
  const paras = lessonParagraphs(session.lesson, session.keyLine);
  return (
    <article className="mt-6">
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

/**
 * A program day's lesson: one card at a time. Text cards set the key line apart; interactive
 * cards (guess first, true or false, flip, a number from the research) unlock Next once done.
 * All cards stay mounted, so going Back shows what was already answered.
 */
function DayLesson({
  day,
  mine,
  notes,
  save = true,
  startAt = 0,
  onCard,
  onNext,
  onLight,
}: {
  day: ProgramDay;
  mine?: YoursSource;
  notes?: Record<string, { text: string; at?: string }>;
  /** Off in a tester preview: written answers aren't kept. */
  save?: boolean;
  startAt?: number;
  onCard?: (c: number) => void;
  onNext: () => void;
  onLight: (n: number) => void;
}) {
  // Coming back to a saved place: open on that card, with the cards before it already passed.
  const [c, setCRaw] = useState(() => Math.min(startAt, day.cards.length - 1));
  const setC = (k: number) => {
    setCRaw(k);
    onCard?.(k);
  };
  const [ready, setReady] = useState<Set<number>>(() => new Set(Array.from({ length: Math.min(startAt, day.cards.length - 1) }, (_, k) => k)));
  const id = `m${day.module}s${day.n}`;
  const total = day.cards.length;
  const last = c === total - 1;
  const readyFns = useMemo(
    () => day.cards.map((_, k) => () => setReady((r) => (r.has(k) ? r : new Set(r).add(k)))),
    [day.cards],
  );
  return (
    <article className="mt-6">
      <Eyebrow>
        {day.n === 0 ? "Introduction" : <>Day {dayNumber(day)} · Week {weekOf(day)} · {isWeekEnd(day) ? "Review" : `Unit ${day.module}`}</>}
      </Eyebrow>
      <h1 className="font-display text-[1.75rem] leading-tight">{day.title}</h1>
      {day.n > 0 && (
        <p className="mt-1 text-[0.875rem] text-muted" data-day-minutes>
          About {Math.round(dayMinutes(day))} minutes · your place saves as you go
        </p>
      )}
      {save && day.n > 0 && c === 0 && <LastAnswer day={day} notes={notes} />}
      <div className="mt-5 min-h-[12rem]" aria-live="polite">
        {day.cards.map((card, k) => (
          <div key={k} hidden={k !== c} className="anim-rise" data-card={k}>
            <LessonCardView card={card} keyLine={day.keyLine} active={k === c} mine={mine} noteKey={save ? noteKey(card, `${id}c${k}`) : undefined} note={save ? notes?.[noteKey(card, `${id}c${k}`)]?.text : undefined} notes={save ? notes : undefined} save={save} onReady={readyFns[k]} onLight={onLight} />
          </div>
        ))}
      </div>
      <div className="mt-6 flex items-center justify-center gap-1.5" aria-label={`Card ${c + 1} of ${total}`}>
        {day.cards.map((_, k) => (
          <span key={k} className={`h-2 rounded-full transition-all ${k === c ? "w-6 bg-tide" : k < c ? "w-2 bg-tide/50" : "w-2 bg-line"}`} />
        ))}
      </div>
      {last && day.sources.length > 0 && (
        <p className="mt-6 text-[0.8125rem] text-muted">
          Based on published research. Sources are in{" "}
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
        <Button
          full
          disabled={!ready.has(c)}
          onClick={() => {
            if (last) return onNext();
            setC(c + 1);
            window.scrollTo({ top: 0 });
          }}
        >
          {last ? "Quick question" : "Next"}
        </Button>
      </div>
    </article>
  );
}

/**
 * Your answers come back: the start of a day quotes the latest thing you wrote in an earlier
 * lesson, so each day picks up from your own words rather than starting cold.
 */
function LastAnswer({ day, notes }: { day: ProgramDay; notes?: Record<string, { text: string; at?: string }> }) {
  const here = new Set(day.cards.flatMap((c, k) => (typeof c !== "string" && c.t === "think" ? [c.id ?? `m${day.module}s${day.n}c${k}`] : [])));
  const qs = new Map(thinkQuestions().map((q) => [q.key, q]));
  const last = Object.entries(notes ?? {})
    .filter(([k, v]) => !here.has(k) && qs.has(k) && v.text?.trim())
    .sort((a, b) => (b[1].at ?? "").localeCompare(a[1].at ?? ""))[0];
  if (!last) return null;
  const q = qs.get(last[0])!;
  return (
    <div className="mt-4 rounded-[var(--radius-card)] bg-dawn-soft p-4" data-last-answer>
      <p className="text-[0.8125rem] font-extrabold text-dawn-ink">Last time, you wrote</p>
      <p className="mt-1 text-[0.9375rem] text-muted">{q.q}</p>
      <p className="mt-1 text-[1.0625rem]">“{last[1].text}”</p>
      <p className="mt-1 text-[0.9375rem]">Keep it in mind as you go through today.</p>
    </div>
  );
}

/** Written answers are kept by the card's id, so later lessons can bring them back. */
function noteKey(card: ProgramDay["cards"][number], fallback: string): string {
  return typeof card !== "string" && card.t === "think" && card.id ? card.id : fallback;
}

function weekOf(day: ProgramDay): number {
  return Math.ceil(dayNumber(day) / 7);
}

/** What to say back after "How did it go?" / "What got in the way?". Each answer gets a concrete next step. */
const WENT: Record<string, string> = {
  "It helped": "Good. Something that worked once is worth keeping. It can go into your plan.",
  "Harder than I thought": "That's normal for something new. Doing it while it's hard is the part that builds the skill.",
  "Didn't make a difference": "That's useful to know. Not every tool fits everyone. Keep the ones that work and drop the rest.",
};
const BLOCKED: Record<string, string> = {
  Forgot: "Tie it to something you already do every day: after brushing your teeth, or when you plug in your phone. A cue you already have beats a reminder you'll ignore.",
  "No chance to": "Fair. Try it at the next chance that comes up today, alongside the new mission.",
  "Didn't feel like it": "That's the habit talking: small things feel pointless right before they help. Do the smallest version, for one minute.",
  "Didn't fit my life": "Change it so it fits. The point is the idea behind it, not the exact steps.",
};

/** Yesterday's (or the last) mission, asked about once. Yes earns light; "Not yet" costs nothing. */
function FollowUp({ mission, onNext, onLight }: { mission: NonNullable<ReturnType<typeof useAppData>["raw"]["meta"]["mission"]>; onNext: () => void; onLight: (n: number, saved?: boolean) => void }) {
  const [answer, setAnswer] = useState<null | "yes" | "no">(null);
  const [how, setHow] = useState<string | null>(null);
  const [gained, setGained] = useState(false);
  const opts = answer === "yes" ? WENT : BLOCKED;
  return (
    <div className="mt-6" data-followup>
      <Eyebrow>Your last mission</Eyebrow>
      <Card tint="dawn" className="mt-2">
        <h2 className="font-display text-[1.375rem] leading-snug">{mission.title}</h2>
        <p className="mt-1 text-[0.9375rem]">{mission.detail}</p>
      </Card>
      {answer === null ? (
        <>
          <h3 className="font-display mt-6 text-[1.25rem]">Did you do it?</h3>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <Button
              onClick={async () => {
                setAnswer("yes");
                feedback("done");
                // Saved at once (and only once), and shown in this session's running total.
                const rewarded = await setMissionDone(true);
                if (rewarded) {
                  onLight(LIGHT.mission, true);
                  setGained(true);
                }
              }}
            >
              Yes
            </Button>
            <Button
              tone="secondary"
              onClick={async () => {
                setAnswer("no");
                await skipMissionFollowUp();
              }}
            >
              Not yet
            </Button>
          </div>
        </>
      ) : (
        <div className="anim-rise mt-6" role="status">
          {answer === "yes" && (
            <p className="text-[1.0625rem] font-semibold">
              Doing it in real life is where the change happens.
              {gained && <LightPop n={LIGHT.mission} />}
            </p>
          )}
          <h3 className="font-display mt-4 text-[1.25rem]">{answer === "yes" ? "How did it go?" : "What got in the way?"}</h3>
          <div className="mt-3 grid gap-2">
            {Object.keys(opts).map((k) => (
              <button
                key={k}
                type="button"
                aria-pressed={how === k}
                onClick={async () => {
                  setHow(k);
                  await updateMeta("mission", (m) => (m ? { ...m, outcome: k } : m!));
                }}
                className={`pressable min-h-12 rounded-[var(--radius-card)] border-2 px-4 py-2 text-left font-semibold ${how === k ? "border-tide bg-tide text-on-tide" : "border-line bg-surface"}`}
              >
                {k}
              </button>
            ))}
          </div>
          {how && <p className="anim-rise mt-4 text-[1.0625rem]">{opts[how]}</p>}
          <Button full className="mt-6" disabled={!how} onClick={onNext}>
            Today&rsquo;s lesson
          </Button>
        </div>
      )}
    </div>
  );
}

/** Day number across the program, counting the units written as daily sessions before this one. */
function dayNumber(day: ProgramDay): number {
  return programDayNumber(day.module, day.n);
}

/** One recall question: answering from memory is what makes a lesson stick. */
function Check({ day, onNext, onLight }: { day: ProgramDay; onNext: () => void; onLight: (n: number) => void }) {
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
                if (k === day.check.answer) onLight(LIGHT.correct);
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
          <p className="font-semibold">
            {right ? "That's it." : "Not quite."}
            {right && <LightPop n={LIGHT.correct} />}
          </p>
          <p className="mt-1">{day.check.why}</p>
          <Button full className="mt-6" onClick={onNext}>
            {day.n === 0 ? "Continue" : "To the exercise"}
          </Button>
        </div>
      )}
    </div>
  );
}

/** Today's mission: one thing to try in real life before tomorrow. Shown on the Me tab until done. */
function Mission({ day, today, onNext, save }: { day: ProgramDay; today: string; onNext: () => void; save: boolean }) {
  return (
    <div className="mt-6">
      <Eyebrow>Today&rsquo;s mission</Eyebrow>
      <Card tint="dawn" className="mt-2">
        <h2 className="font-display text-[1.5rem] leading-snug">{day.mission.title}</h2>
        <p className="mt-2 text-[1.0625rem]">{day.mission.detail}</p>
      </Card>
      <p className="mt-3 text-[0.9375rem] text-muted">It stays at the top of Learn and Me today. Tick it off when it&rsquo;s done for +{LIGHT.mission} light. Your next lesson starts by asking how it went.</p>
      <Button
        full
        className="mt-6"
        onClick={async () => {
          if (save) await setMeta("mission", { id: `m${day.module}s${day.n}`, day: today, title: day.mission.title, detail: day.mission.detail, done: false });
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
    <div className="mt-6" data-step="exercise">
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
      <BackLink href="/app/course" />
      <div className="mt-6">
        <Eyebrow>Apply day · {PLACES[m.n].place}</Eyebrow>
        <h1 className="font-display text-[1.75rem]">Today&rsquo;s real-world task</h1>
        <Card className="mt-6" tint="dawn">
          <p className="text-[1.125rem]">{m.applyDay.charAt(0).toUpperCase() + m.applyDay.slice(1)}</p>
        </Card>
        <p className="mt-4 text-muted">Confirm it in tonight&rsquo;s evening check-in. That completes the day.</p>
        <ButtonLink href="/app/course" full className="mt-8">
          Got it
        </ButtonLink>
      </div>
    </Screen>
  );
}

function EndScreen({ moduleDone, unit, gained, preview, onAgain }: { moduleDone: ModuleNumber | null; unit: Unit; gained: number; preview: boolean; onAgain: () => void }) {
  const { d, raw } = useAppData();
  const day = unit.kind === "session" && unit.module && hasProgram(unit.module) ? programDay(unit.module, unit.sessions?.[0] ?? 1) : undefined;
  if (preview) {
    return (
      <Screen className="pt-16 pb-16 text-center">
        <Eyebrow>Tester preview</Eyebrow>
        <h1 className="font-display text-[2rem]">{day ? (day.n === 0 ? "Introduction" : `Day ${dayNumber(day)}`) : "Level"} previewed.</h1>
        <p className="mt-2 text-muted">Nothing was saved. This run would have earned {gained} light.</p>
        <ButtonLink href="/app/course" full className="mt-10">
          Back to the path
        </ButtonLink>
      </Screen>
    );
  }
  if (day) return <ProgramEnd day={day} unit={unit} gained={gained} moduleDone={moduleDone} onAgain={onAgain} />;
  if (moduleDone) {
    const p = PLACES[moduleDone];
    const nextPlace = d.unit?.module && d.unit.module !== moduleDone ? PLACES[d.unit.module as ModuleNumber] : null;
    return (
      <Screen className="pt-8 pb-16 text-center">
        <Eyebrow>Unit complete</Eyebrow>
        <h1 className="font-display text-[2rem]">{p.place}</h1>
        <p className="mt-2 text-muted">{getModule(moduleDone).title}. {p.idea}.</p>
        {nextPlace && <p className="mt-6">Next stop: {nextPlace.place}.</p>}
        <ButtonLink href="/app/course" tone="secondary" full className="mt-8">
          See the path
        </ButtonLink>
        <ButtonLink href="/app/course" full className="mt-3">
          Done
        </ButtonLink>
      </Screen>
    );
  }
  return (
    <Screen className="pt-16 pb-16 text-center">
      <span className="anim-rise mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-tide text-on-tide" aria-hidden>
        <CheckMark size={40} weight="bold" />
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
      <ButtonLink href="/app/course" full className="mt-10">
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
        <BackLink href="/app/course" />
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
          router.replace("/app/course");
        }}
      >
        Enter maintenance
      </Button>
    </Screen>
  );
}



/** Count up from 0 to n, once. */
function useCountUp(n: number, ms = 900): number {
  const [v, setV] = useState(0);
  useEffect(() => {
    let raf = 0;
    const t0 = performance.now();
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const step = (t: number) => {
      const p = reduce ? 1 : Math.min(1, (t - t0) / ms);
      setV(Math.round(n * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [n, ms]);
  return v;
}

/**
 * End of a program day: light earned (animated), the streak, the weekly chest on days 7 and 14,
 * and tomorrow's teaser. Rewards follow practice only; nothing here depends on clean days.
 */
function ProgramEnd({ day, unit, gained, moduleDone, onAgain }: { day: ProgramDay; unit: Unit; gained: number; moduleDone: ModuleNumber | null; onAgain: () => void }) {
  const { raw, d } = useAppData();
  const shown = useCountUp(gained);
  const tomorrow = programDay(day.module, day.n + 1);
  const nextModule = !tomorrow && d.unit?.module && d.unit.module !== day.module ? (d.unit.module as ModuleNumber) : null;
  const weekEnd = isWeekEnd(day);
  const [chestOpenedBefore] = useState(() => (raw.meta.chests ?? []).includes(unit.id));
  const account = useAccount();
  return (
    <Screen className="pt-10 pb-16 text-center">
      {!moduleDone && (
        <span className="anim-pop mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-tide text-on-tide" aria-hidden>
          <CheckMark size={40} weight="bold" />
        </span>
      )}
      {moduleDone && <Eyebrow>Unit complete · {PLACES[moduleDone].place}</Eyebrow>}
      <h1 className="font-display mt-4 text-[2rem]">{day.n === 0 ? "Introduction done." : `Day ${dayNumber(day)} done.`}</h1>
      <p className="mt-1 text-muted">{d.streak > 0 ? `${d.streak} ${d.streak === 1 ? "day" : "days"} of practice in a row.` : "Practice logged."}</p>

      <div className="mt-6 grid grid-cols-2 gap-3 text-left">
        <div className="rounded-[var(--radius-card)] bg-dawn-soft p-4">
          <p className="text-[0.8125rem] font-bold text-dawn-ink">Light earned</p>
          <p className="font-display mt-1 flex items-center gap-1.5 text-[2rem] leading-none text-dawn-ink" aria-label={`${gained} light`}>
            <LightIcon size={24} />+{shown}
          </p>
        </div>
        <div className="rounded-[var(--radius-card)] bg-surface p-4">
          <p className="text-[0.8125rem] font-bold text-muted">Total</p>
          <p className="font-display mt-1 text-[2rem] leading-none">{d.light}</p>
          {d.shields > 0 && (
            <p className="mt-1 text-[0.8125rem] text-muted">
              {d.shields} streak {d.shields === 1 ? "shield" : "shields"}
            </p>
          )}
        </div>
      </div>

      {weekEnd && !chestOpenedBefore && <Chest unitId={unit.id} week={weekOf(day)} />}

      {day.n > 0 && raw.meta.mission?.day === d.today && (
        <div data-end-mission className="mt-6">
        <Card tint="dawn" className="text-left">
          <p className="text-[0.8125rem] font-extrabold text-dawn-ink">Today&rsquo;s mission</p>
          <p className="font-display mt-1 text-[1.25rem] leading-snug">{raw.meta.mission.title}</p>
          <p className="mt-1 text-[0.9375rem]">{raw.meta.mission.detail}</p>
          <p className="mt-2 text-[0.8125rem] text-muted">It stays at the top of Learn today. Tick it off there when it&rsquo;s done for +{LIGHT.mission} light.</p>
        </Card>
        </div>
      )}


      {dayNumber(day) === 1 && day.n > 0 && !accountsAvailable() && (
        <p data-end-saved className="mt-6 text-[0.9375rem] text-muted">Your progress is saved on this phone as you go. Close the app any time and pick up where you left off.</p>
      )}
      {dayNumber(day) === 1 && day.n > 0 && (
        <div className="mt-4">
          <CalendarReminder defaultTime={raw.settings.eveningTime} />
        </div>
      )}
      {dayNumber(day) === 1 && day.n > 0 && accountsAvailable() && !account && (
        <div data-end-account className="mt-6">
        <Card tint="mist" className="text-left">
          <p className="text-[0.8125rem] font-extrabold text-tide-ink">Optional</p>
          <p className="font-display mt-1 text-[1.25rem] leading-snug">Save your progress</p>
          <p className="mt-1 text-[0.9375rem]">
            Create an account to back up what you&rsquo;ve done and keep it if you change phones or clear your browser. You can skip this; the app works the same without one.
          </p>
          <ButtonLink href="/app/account?from=day1" full tone="secondary" className="mt-4">
            Create an account
          </ButtonLink>
        </Card>
        </div>
      )}

      {day.n === 0 && tomorrow ? (
        <Card className="mt-6 text-left">
          <p className="text-[0.8125rem] font-extrabold text-tide-ink">Up next · Day 1</p>
          <p className="font-display mt-1 text-[1.25rem] leading-snug">{tomorrow.title}</p>
          <p className="mt-1 text-[0.9375rem]">{tomorrow.hook}</p>
        </Card>
      ) : tomorrow && (
        <Card className="mt-6 text-left">
          <p className="text-[0.8125rem] font-extrabold text-tide-ink">Tomorrow · Day {dayNumber(tomorrow)}</p>
          <p className="font-display mt-1 text-[1.25rem] leading-snug">{tomorrow.title}</p>
          <p className="mt-1 text-[0.9375rem]">{tomorrow.hook}</p>
        </Card>
      )}
      {nextModule && (
        <Card className="mt-6 text-left">
          <p className="text-[0.8125rem] font-extrabold text-tide-ink">Next stop</p>
          <p className="font-display mt-1 text-[1.25rem] leading-snug">{PLACES[nextModule].place}</p>
          <p className="mt-1 text-[0.9375rem]">{PLACES[nextModule].idea}.</p>
        </Card>
      )}
      {day.n === 0 && d.canStart ? (
        <>
          <Button full className="mt-8" onClick={onAgain}>
            Start Day 1
          </Button>
          <ButtonLink href="/app/course" full tone="quiet" className="mt-2">
            Later
          </ButtonLink>
        </>
      ) : (
        <>
          <p className="mt-4 text-[0.9375rem] text-muted">
            {d.canStart ? (d.tester ? "Tester mode: the next day is open now." : "The next session is open.") : "It opens tomorrow. Spacing it out is part of how it works."}
          </p>
          <ButtonLink href="/app/course" full className="mt-8">
            Continue
          </ButtonLink>
          {!d.canStart && (
            <div className="mt-3" data-end-explore>
              <ButtonLink href="/app/explore" full tone="secondary">
                Want more today? Keep going in Explore
              </ButtonLink>
            </div>
          )}
        </>
      )}
    </Screen>
  );
}

/** The weekly chest: tap, it shakes, it opens. Light (a variable amount), a streak shield if there's room, and a pattern from your check-ins when there is one. */
function Chest({ unitId, week }: { unitId: string; week: number }) {
  const { d, raw } = useAppData();
  const [stage, setStage] = useState<"closed" | "opening" | "open">("closed");
  const [reward, setReward] = useState<ChestReward | null>(null);
  const insight = useMemo(() => findInsight(d.mornings, d.evenings), [d.mornings, d.evenings]);
  return (
    <section className="mt-8 rounded-[var(--radius-card)] border-2 border-dawn bg-surface p-5" aria-label={`Week ${week} chest`}>
      <p className="text-[0.8125rem] font-extrabold text-dawn-ink">Week {week} complete</p>
      <div className={`mx-auto mt-3 w-32 ${stage === "closed" ? "anim-glow" : ""} ${stage === "opening" ? "anim-shake" : ""}`}>
        <ChestArt open={stage === "open"} />
      </div>
      {stage !== "open" ? (
        <Button
          full
          className="mt-4"
          disabled={stage === "opening"}
          onClick={async () => {
            setStage("opening");
            feedback("tap");
            const r = await openChest(unitId);
            setTimeout(() => {
              setReward(r);
              setStage("open");
              feedback("milestone");
            }, 1200);
          }}
        >
          Open your weekly chest
        </Button>
      ) : (
        <ul className="mt-4 space-y-2 text-left" role="status">
          {reward ? (
            <>
              <li className="anim-pop flex items-center gap-2 rounded-xl bg-dawn-soft px-4 py-3 font-bold text-dawn-ink">
                <LightIcon size={20} /> +{reward.light} light
              </li>
              {reward.shield && (
                <li className="anim-pop flex items-start gap-2 rounded-xl bg-tide-soft px-4 py-3" style={{ animationDelay: "250ms" }}>
                  <ShieldIcon />
                  <span>
                    <span className="font-bold">Streak shield</span>
                    <span className="block text-[0.9375rem]">Covers one missed day on its own. You hold {d.shields} of 2.</span>
                  </span>
                </li>
              )}
            </>
          ) : (
            <li className="text-muted">Already opened.</li>
          )}
          <li className="anim-pop rounded-xl bg-surface-2 px-4 py-3" style={{ animationDelay: "500ms" }}>
            <span className="font-bold">{insight ? "A pattern in your check-ins" : "Your week"}</span>
            <span className="block text-[0.9375rem]">
              {insight ? insight.text : `${d.practiceDays} practice ${d.practiceDays === 1 ? "day" : "days"} so far. A few more weeks of check-ins and your own patterns show up here.`}
            </span>
          </li>
        </ul>
      )}
    </section>
  );
}

function ShieldIcon() {
  return <ShieldCheck size={22} weight="fill" color="var(--c-tide)" className="mt-0.5 shrink-0" aria-hidden />;
}

function ChestArt({ open }: { open: boolean }) {
  return (
    <span className="relative mx-auto flex w-full justify-center" aria-hidden>
      {open && <Sparkle size={36} weight="fill" color="var(--c-dawn)" className="anim-pop absolute -top-3 right-2" />}
      <TreasureChest size={128} weight="duotone" color="var(--c-dawn-ink)" />
    </span>
  );
}
