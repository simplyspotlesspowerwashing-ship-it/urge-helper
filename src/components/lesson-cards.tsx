"use client";
/**
 * Interactive lesson cards for program days. Guessing before learning (pretesting) and answering
 * from memory (retrieval practice) help lessons stick, so each card asks for a small action.
 * Right answers earn light; wrong ones cost nothing and still show the explanation.
 */
import Link from "next/link";
import { replyTo } from "@/lib/reply";
import { COMPANIONS, COMPANION_ANSWERS, COMPANION_ORDER, suggestCompanion, type CompanionId } from "@content/companions";
import { useEffect, useRef, useState } from "react";
import type { LessonCard, YoursSource } from "@content/program";
import { LIGHT, sceneMs, voiceFor, yoursFor } from "@content/program";
import { withBase } from "@/lib/base";
import { feedback } from "@/lib/feel";
import { updateMeta } from "@/lib/db";
import { ArrowCounterClockwise, Pause, Play, Sparkle, SpeakerHigh, SpeakerSlash } from "@phosphor-icons/react/dist/ssr";
import { WatchScene } from "./watch-scenes";
import { SHEETS, Worksheet } from "./worksheets";

export function LightIcon({ size = 18, className = "" }: { size?: number; className?: string }) {
  return <Sparkle size={size} weight="fill" color="var(--c-dawn)" className={className} aria-hidden />;
}

/** "+5" that pops in next to an answer. */
export function LightPop({ n }: { n: number }) {
  return (
    <span className="anim-pop ml-2 inline-flex items-center gap-1 rounded-full bg-dawn-soft px-2 py-0.5 text-[0.875rem] font-extrabold text-dawn-ink">
      <LightIcon size={14} />+{n}
    </span>
  );
}

type CardProps = { onReady: () => void; onLight: (n: number) => void };

export function LessonCardView({
  card,
  keyLine,
  active = true,
  mine,
  noteKey,
  note,
  notes,
  save,
  ...p
}: { card: LessonCard; keyLine: string; active?: boolean; mine?: YoursSource; noteKey?: string; note?: string; notes?: Record<string, { text: string }>; save?: boolean } & CardProps) {
  if (typeof card === "string") return <TextCard text={card} keyLine={keyLine} onReady={p.onReady} />;
  switch (card.t) {
    case "predict":
      return <PredictCard card={card} {...p} />;
    case "truefalse":
      return <TrueFalseCard card={card} {...p} />;
    case "flip":
      return <FlipCard card={card} onReady={p.onReady} />;
    case "stat":
      return <StatCard card={card} onReady={p.onReady} active={active} />;
    case "scene":
      return <SceneCard card={card} onReady={p.onReady} />;
    case "sort":
      return <SortCard card={card} {...p} />;
    case "try":
      return <TryCard card={card} onReady={p.onReady} active={active} />;
    case "yours":
      return <YoursCard card={card} mine={mine} onReady={p.onReady} />;
    case "think":
      return <ThinkCard card={card} noteKey={noteKey} saved={note} mine={mine} onReady={p.onReady} />;
    case "worksheet":
      return <WorksheetCard card={card} dry={save === false} onReady={p.onReady} />;
    case "watch":
      return <WatchCard card={card} notes={notes} save={save} active={active} {...p} />;
  }
}

/** A worksheet inside the lesson: the day's lead-in, then the worksheet itself. Saving one, or leaving it for later, moves the lesson on. */
function WorksheetCard({ card, dry, onReady }: { card: Extract<LessonCard, { t: "worksheet" }>; dry: boolean; onReady: () => void }) {
  const sheet = SHEETS.find((s) => s.id === card.sheet)!;
  const [later, setLater] = useState(false);
  return (
    <div data-lesson-worksheet={card.sheet}>
      <p className="text-[0.8125rem] font-extrabold tracking-wide text-tide-ink uppercase">Worksheet</p>
      <h2 className="font-display mt-1 text-[1.375rem] leading-tight">{sheet.title}</h2>
      <p className="mt-2 text-[1.0625rem]">{card.lead}</p>
      {dry && <p className="mt-2 text-[0.9375rem] text-muted">Preview: nothing you enter here is saved.</p>}
      <Worksheet kind={card.sheet} dry={dry} onSaved={onReady} />
      {later ? (
        <p className="mt-4 text-[0.9375rem] text-muted" role="status">
          It&apos;s waiting on the Worksheets page, under Me.
        </p>
      ) : (
        <button
          type="button"
          className="mt-4 min-h-11 px-1 text-[0.9375rem] font-semibold text-muted underline underline-offset-4"
          onClick={() => {
            setLater(true);
            onReady();
          }}
        >
          Do this later
        </button>
      )}
    </div>
  );
}

function TextCard({ text, keyLine, onReady }: { text: string; keyLine: string; onReady: () => void }) {
  useEffect(onReady, [onReady]);
  const at = text.indexOf(keyLine);
  if (at < 0) return <p className="text-[1.125rem] leading-relaxed">{text}</p>;
  return (
    <p className="text-[1.125rem] leading-relaxed">
      {text.slice(0, at)}
      <span className="font-display mt-3 mb-3 block border-l-4 border-dawn py-1 pl-4 text-[1.3125rem] leading-snug" data-key-line>
        {keyLine}
      </span>
      {text.slice(at + keyLine.length)}
    </p>
  );
}

function Eyebrow({ children }: { children: string }) {
  return <p className="mb-2 text-[0.8125rem] font-extrabold text-tide-ink">{children}</p>;
}

function choiceClass(reveal: boolean, isAnswer: boolean, chosen: boolean) {
  return `pressable flex min-h-14 w-full items-center rounded-[var(--radius-card)] border-2 px-4 py-3 text-left font-semibold ${
    reveal && isAnswer ? "border-tide bg-tide-soft" : reveal && chosen ? "border-ember bg-surface" : "border-line bg-surface"
  }`;
}

function PredictCard({ card, onReady, onLight }: { card: Extract<LessonCard, { t: "predict" }> } & CardProps) {
  const [picked, setPicked] = useState<number | null>(null);
  const right = picked === card.answer;
  return (
    <div>
      <Eyebrow>Guess first</Eyebrow>
      <p className="font-display text-[1.3125rem] leading-snug">{card.q}</p>
      <div className="mt-4 space-y-3" role="radiogroup" aria-label={card.q}>
        {card.options.map((o, k) => (
          <button
            key={o}
            type="button"
            role="radio"
            aria-checked={picked === k}
            disabled={picked !== null}
            onClick={() => {
              setPicked(k);
              const ok = k === card.answer;
              feedback(ok ? "done" : "tap");
              if (ok) onLight(LIGHT.correct);
              onReady();
            }}
            className={choiceClass(picked !== null, k === card.answer, picked === k)}
          >
            {o}
          </button>
        ))}
      </div>
      {picked !== null && (
        <div className="anim-rise mt-4" role="status">
          <p className="font-semibold">
            {right ? "Good guess." : "Most people guess that. Here's what the research found."}
            {right && <LightPop n={LIGHT.correct} />}
          </p>
          <p className="mt-1 text-[1.0625rem]">{card.reveal}</p>
        </div>
      )}
    </div>
  );
}

function TrueFalseCard({ card, onReady, onLight }: { card: Extract<LessonCard, { t: "truefalse" }> } & CardProps) {
  const [answers, setAnswers] = useState<(boolean | null)[]>(() => card.items.map(() => null));
  return (
    <div>
      <Eyebrow>True or false?</Eyebrow>
      <ul className="space-y-4">
        {card.items.map((it, k) => {
          const a = answers[k];
          const ok = a === it.true;
          return (
            <li key={it.s} className="rounded-[var(--radius-card)] border-2 border-line bg-surface p-4">
              <p className="font-semibold">{it.s}</p>
              {a === null ? (
                <div className="mt-3 grid grid-cols-2 gap-2">
                  {([true, false] as const).map((v) => (
                    <button
                      key={String(v)}
                      type="button"
                      className="pressable min-h-12 rounded-xl border-2 border-line bg-bg font-bold"
                      onClick={() => {
                        const next = answers.map((x, i) => (i === k ? v : x));
                        setAnswers(next);
                        const good = v === it.true;
                        feedback(good ? "done" : "tap");
                        if (good) onLight(LIGHT.correct);
                        if (next.every((x) => x !== null)) onReady();
                      }}
                    >
                      {v ? "True" : "False"}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="anim-rise mt-2" role="status">
                  <p className={`font-bold ${ok ? "text-tide-ink" : "text-ember"}`}>
                    {ok ? "Right" : "Not quite"}: {it.true ? "true" : "false"}.{ok && <LightPop n={LIGHT.correct} />}
                  </p>
                  <p className="mt-1 text-[0.9875rem]">{it.why}</p>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function FlipCard({ card, onReady }: { card: Extract<LessonCard, { t: "flip" }>; onReady: () => void }) {
  const [flipped, setFlipped] = useState<boolean[]>(() => card.items.map(() => false));
  return (
    <div>
      <Eyebrow>Tap to flip</Eyebrow>
      <p className="font-display text-[1.25rem] leading-snug">{card.prompt}</p>
      <ul className={`mt-4 grid gap-3 ${card.items.length > 3 ? "grid-cols-2" : "grid-cols-1"}`}>
        {card.items.map((it, k) => (
          <li key={it.front} className="flip" data-flipped={flipped[k]}>
            <button
              type="button"
              aria-pressed={flipped[k]}
              aria-label={flipped[k] ? `${it.front}: ${it.back}` : `${it.front}. Tap to flip`}
              className="flip-inner min-h-28 w-full text-left"
              onClick={() => {
                const next = flipped.map((x, i) => (i === k ? !x : x));
                setFlipped(next);
                feedback("tap");
                if (next.every(Boolean)) onReady();
              }}
            >
              <span className="flip-face flex min-h-28 flex-col justify-between rounded-[var(--radius-card)] border-2 border-line bg-surface p-4 font-bold">
                {it.front}
                <span className="text-[0.8125rem] font-semibold text-muted" aria-hidden>
                  Tap ↻
                </span>
              </span>
              <span className="flip-face flip-back flex items-center rounded-[var(--radius-card)] bg-tide-soft p-4 text-[0.9875rem] leading-snug font-semibold">{it.back}</span>
            </button>
          </li>
        ))}
      </ul>
      {!flipped.every(Boolean) && <p className="mt-3 text-[0.875rem] text-muted">Flip all {card.items.length} to go on.</p>}
    </div>
  );
}

/** Counts up the first time it comes into view. */
function StatCard({ card, onReady, active }: { card: Extract<LessonCard, { t: "stat" }>; onReady: () => void; active: boolean }) {
  const decimals = Number.isInteger(card.value) ? 0 : 1;
  const [shown, setShown] = useState(0);
  useEffect(onReady, [onReady]);
  const [seen, setSeen] = useState(active);
  if (active && !seen) setSeen(true);
  useEffect(() => {
    if (!seen) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t0 = performance.now();
    let raf = 0;
    const step = (t: number) => {
      const p = reduce ? 1 : Math.min(1, (t - t0) / 900);
      setShown(card.value * (1 - Math.pow(1 - p, 3)));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [card.value, seen]);
  return (
    <div className="rounded-[var(--radius-card)] bg-dawn-soft p-5">
      <Eyebrow>From the research</Eyebrow>
      <p className="font-display text-[3.5rem] leading-none text-dawn-ink" aria-label={`${card.value}${card.suffix ?? ""}`}>
        {shown.toFixed(decimals)}
        {card.suffix}
      </p>
      <p className="mt-3 text-[1.0625rem] leading-relaxed">{card.label}</p>
    </div>
  );
}

/** A moment to step into. Every path can be opened; nothing is scored. */
function SceneCard({ card, onReady }: { card: Extract<LessonCard, { t: "scene" }>; onReady: () => void }) {
  const [open, setOpen] = useState<number[]>([]);
  return (
    <div>
      <Eyebrow>Your move</Eyebrow>
      <p className="rounded-[var(--radius-card)] bg-mist-soft p-4 text-[1.0625rem] leading-relaxed">{card.setup}</p>
      <p className="font-display mt-4 text-[1.25rem] leading-snug">{card.q}</p>
      <ul className="mt-4 space-y-3">
        {card.options.map((o, k) => {
          const shown = open.includes(k);
          return (
            <li key={o.text}>
              <button
                type="button"
                aria-expanded={shown}
                onClick={() => {
                  if (shown) return;
                  setOpen([...open, k]);
                  feedback("tap");
                  onReady();
                }}
                className={`pressable flex min-h-14 w-full items-center rounded-[var(--radius-card)] border-2 px-4 py-3 text-left font-semibold ${
                  shown ? (k === open[0] ? "border-tide bg-tide-soft" : "border-line bg-tide-soft/40") : "border-line bg-surface"
                }`}
              >
                {o.text}
              </button>
              {shown && (
                <p className="anim-rise mt-2 px-1 text-[1rem] leading-relaxed" role="status">
                  {o.then}
                </p>
              )}
            </li>
          );
        })}
      </ul>
      {open.length > 0 && open.length < card.options.length && <p className="mt-3 text-[0.875rem] text-muted">Tap the others to see where they lead.</p>}
    </div>
  );
}

/** Put each example in one of two groups, one at a time, then see them all. */
function SortCard({ card, onReady, onLight }: { card: Extract<LessonCard, { t: "sort" }> } & CardProps) {
  const [put, setPut] = useState<(0 | 1)[]>([]);
  const i = put.length;
  const done = i >= card.items.length;
  const last = i > 0 ? card.items[i - 1] : null;
  const lastOk = last ? put[i - 1] === last.g : false;
  return (
    <div>
      <Eyebrow>Sort them</Eyebrow>
      <p className="font-display text-[1.25rem] leading-snug">{card.prompt}</p>
      {!done ? (
        <div className="mt-4">
          <p className="text-[0.8125rem] font-bold text-muted">
            {i + 1} of {card.items.length}
          </p>
          <p key={i} className="anim-rise mt-1 rounded-[var(--radius-card)] border-2 border-line bg-surface p-4 text-[1.0625rem] font-semibold">
            {card.items[i].s}
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {card.groups.map((g, k) => (
              <button
                key={g}
                type="button"
                data-sort-group={k}
                className="pressable min-h-14 rounded-xl border-2 border-tide bg-bg px-2 font-bold"
                onClick={() => {
                  const ok = card.items[i].g === k;
                  feedback(ok ? "done" : "tap");
                  if (ok) onLight(LIGHT.correct);
                  const next = [...put, k as 0 | 1];
                  setPut(next);
                  if (next.length === card.items.length) onReady();
                }}
              >
                {g}
              </button>
            ))}
          </div>
          {last && (
            <p key={`f${i}`} className="anim-rise mt-3 text-[0.9375rem]" role="status">
              <span className={`font-bold ${lastOk ? "text-tide-ink" : "text-ember"}`}>{lastOk ? "Yes." : `That one's ${card.groups[last.g].toLowerCase()}.`}</span> {last.why}
              {lastOk && <LightPop n={LIGHT.correct} />}
            </p>
          )}
        </div>
      ) : (
        <ul className="anim-rise mt-4 space-y-2" role="status">
          {card.items.map((it, k) => (
            <li key={it.s} className="rounded-xl bg-surface p-3">
              <p className="font-semibold">
                {it.s} <span className="text-tide-ink">→ {card.groups[it.g]}</span>
              </p>
              <p className="mt-1 text-[0.9375rem] text-muted">{put[k] === it.g ? it.why : `You said ${card.groups[put[k]].toLowerCase()}. ${it.why}`}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** A short experiment to do right now, with a timer and an optional tap counter. */
function TryCard({ card, onReady, active }: { card: Extract<LessonCard, { t: "try" }>; onReady: () => void; active: boolean }) {
  const [stage, setStage] = useState<"ready" | "running" | "done">("ready");
  const [left, setLeft] = useState(card.seconds);
  const [n, setN] = useState(0);
  const finish = () => {
    setStage("done");
    onReady();
  };
  useEffect(() => {
    if (stage !== "running" || !active) return;
    const id = setTimeout(() => {
      if (left > 1) return setLeft(left - 1);
      setLeft(0);
      setStage("done");
      feedback("done");
      onReady();
    }, 1000);
    return () => clearTimeout(id);
  }, [stage, left, active, onReady]);
  return (
    <div>
      <Eyebrow>Try it now</Eyebrow>
      <p className="font-display text-[1.3125rem] leading-snug">{card.title}</p>
      <p className="mt-2 text-[1.0625rem] leading-relaxed">{card.steps}</p>
      {stage === "ready" && (
        <div className="mt-5 flex gap-3">
          <button type="button" className="pressable min-h-14 flex-1 rounded-full bg-tide px-5 font-extrabold text-white" onClick={() => setStage("running")}>
            Start · {card.seconds} seconds
          </button>
          <button type="button" className="pressable min-h-14 rounded-full border-2 border-line px-5 font-bold" onClick={finish}>
            Skip
          </button>
        </div>
      )}
      {stage === "running" && (
        <div className="mt-5">
          <div className="h-3 overflow-hidden rounded-full bg-line" aria-hidden>
            <div className="h-full rounded-full bg-tide transition-[width] duration-1000 ease-linear" style={{ width: `${(1 - (left - 1) / card.seconds) * 100}%` }} />
          </div>
          <p className="mt-2 text-center font-bold tabular-nums" aria-hidden>
            {left}s
          </p>
          <span className="sr-only">{left % 10 === 0 ? `${left} seconds left` : ""}</span>
          {card.counter && (
            <button
              type="button"
              className="pressable mt-3 flex min-h-24 w-full flex-col items-center justify-center rounded-[var(--radius-card)] border-2 border-dawn bg-dawn-soft font-extrabold"
              onClick={() => {
                setN((x) => x + 1);
                feedback("tap");
              }}
            >
              <span className="font-display text-[2.25rem] leading-none text-dawn-ink">{n}</span>
              <span className="mt-1">{card.counter}</span>
            </button>
          )}
          <button type="button" className="mt-3 w-full text-center text-[0.9375rem] font-semibold text-muted underline underline-offset-2" onClick={finish}>
            Stop early
          </button>
        </div>
      )}
      {stage === "done" && (
        <p className="anim-rise mt-5 rounded-[var(--radius-card)] bg-tide-soft p-4 text-[1.0625rem] leading-relaxed" role="status">
          {card.after.replace("{n}", String(n))}
        </p>
      )}
    </div>
  );
}

/** Their own earlier answers, brought back into today's lesson. */
function YoursCard({ card, mine, onReady }: { card: Extract<LessonCard, { t: "yours" }>; mine?: YoursSource; onReady: () => void }) {
  useEffect(onReady, [onReady]);
  const lines = yoursFor(mine, card.from);
  if (!lines.length)
    return (
      <div>
        <Eyebrow>Make it yours</Eyebrow>
        <p className="text-[1.125rem] leading-relaxed">{card.fallback}</p>
      </div>
    );
  return (
    <div>
      <Eyebrow>From your own answers</Eyebrow>
      <p className="text-[1.125rem] leading-relaxed">{card.lead}</p>
      <ul className="mt-3 space-y-2">
        {lines.map((l) => (
          <li key={l} className="font-display rounded-[var(--radius-card)] border-l-4 border-dawn bg-dawn-soft px-4 py-3 text-[1.125rem] leading-snug">
            {l}
          </li>
        ))}
      </ul>
      <p className="mt-3 text-[1.0625rem] leading-relaxed">{card.then}</p>
    </div>
  );
}

/** Fewest words that count as thinking it through. */
export const THINK_MIN_WORDS = 4;

/**
 * Think it through: write an answer about your own life, then compare it with another way to see
 * it. Not scored. The answer is saved at once, so leaving and coming back keeps it.
 */
function ThinkCard({ card, noteKey, saved, mine, onReady }: { card: Extract<LessonCard, { t: "think" }>; noteKey?: string; saved?: string; mine?: YoursSource; onReady: () => void }) {
  const [text, setText] = useState(saved ?? "");
  const [done, setDone] = useState(!!saved);
  useEffect(() => {
    if (saved) onReady();
  }, [saved, onReady]);
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  const id = `think-${noteKey ?? card.q.slice(0, 12)}`;
  return (
    <div>
      <Eyebrow>Think it through</Eyebrow>
      <label htmlFor={id} className="font-display block text-[1.3125rem] leading-snug">
        {card.q}
      </label>
      {card.hint && <p className="mt-2 text-[0.9375rem] text-muted">{card.hint}</p>}
      <textarea
        id={id}
        value={text}
        onChange={(e) => setText(e.target.value)}
        readOnly={done}
        rows={4}
        className="mt-3 w-full rounded-[var(--radius-card)] border-2 border-line bg-surface p-3 text-[1.0625rem] leading-relaxed focus:border-tide focus:outline-none"
        placeholder="Write it in your own words."
      />
      {!done ? (
        <div className="mt-3 flex items-center justify-between gap-3">
          <p className="text-[0.875rem] text-muted">{words < THINK_MIN_WORDS ? "A sentence or two is enough." : "Ready when you are."}</p>
          <button
            type="button"
            disabled={words < THINK_MIN_WORDS}
            className="pressable min-h-12 rounded-full bg-tide px-5 font-extrabold text-white disabled:opacity-40"
            onClick={async () => {
              setDone(true);
              feedback("done");
              onReady();
              if (noteKey) await updateMeta("thinkNotes", (prev) => ({ ...(prev ?? {}), [noteKey]: { text: text.trim(), at: new Date().toISOString() } }));
            }}
          >
            Save my answer
          </button>
        </div>
      ) : (
        <div className="anim-rise mt-4 flex flex-col gap-3" role="status">
          <ReplyBox text={text} />
          <div className="rounded-[var(--radius-card)] bg-surface-2 p-4">
            <p className="text-[0.8125rem] font-extrabold text-tide-ink">Another way to look at it</p>
            <p className="mt-1 text-[1.0625rem] leading-relaxed">{card.compare}</p>
          </div>
          {card.id && COMPANION_ANSWERS[card.id] && <CompanionAnswers id={card.id} mine={mine} />}
          <button type="button" className="self-start text-[0.875rem] font-semibold text-muted underline underline-offset-2" onClick={() => setDone(false)}>
            Edit my answer
          </button>
        </div>
      )}
    </div>
  );
}

/** A reply to what they wrote (src/lib/reply.ts), worked out on the device. */
function ReplyBox({ text }: { text: string }) {
  const r = replyTo(text);
  return (
    <div className="rounded-[var(--radius-card)] bg-tide-soft p-4" data-reply>
      <p className="text-[0.8125rem] font-extrabold text-tide-ink">About what you wrote</p>
      {r.lines.map((l) => (
        <p key={l} className="mt-1 text-[1.0625rem] leading-relaxed">
          {l}
        </p>
      ))}
      {r.crisis && (
        <Link href="/app/help?from=think" className="mt-2 inline-flex min-h-12 items-center font-extrabold text-tide-ink underline underline-offset-2">
          Open Help
        </Link>
      )}
    </div>
  );
}

/**
 * How four made-up companions answered the same question (content/companions.ts). The one most
 * like you (from setup, or the one you last picked) shows first; tap a name to read another.
 */
function CompanionAnswers({ id, mine }: { id: string; mine?: YoursSource }) {
  const first = (COMPANION_ORDER as string[]).includes(mine?.companion ?? "") ? (mine!.companion as CompanionId) : suggestCompanion(mine?.intake?.risk);
  const [who, setWho] = useState<CompanionId>(first);
  const answers = COMPANION_ANSWERS[id];
  return (
    <div className="rounded-[var(--radius-card)] border-2 border-line p-4" data-companions>
      <p className="text-[0.8125rem] font-extrabold text-tide-ink">How others answered</p>
      <p className="text-[0.8125rem] text-muted">Made-up people, written to show different ways into the same question.</p>
      <div className="mt-2 flex flex-wrap gap-2" role="tablist" aria-label="Companions">
        {COMPANION_ORDER.map((c) => (
          <button
            key={c}
            type="button"
            role="tab"
            aria-selected={who === c}
            onClick={() => {
              setWho(c);
              void updateMeta("companion", () => c);
            }}
            className={`min-h-11 rounded-full px-4 text-[0.9375rem] font-bold ${who === c ? "bg-tide text-white" : "bg-surface-2 text-text"}`}
          >
            {COMPANIONS[c].name}
          </button>
        ))}
      </div>
      <p className="mt-2 text-[0.875rem] text-muted">{COMPANIONS[who].line}</p>
      <p className="mt-1 text-[1.0625rem] leading-relaxed">“{answers[who]}”</p>
    </div>
  );
}

type WatchCardT = Extract<LessonCard, { t: "watch" }>;

/** Where you got to in a video, kept on this device so leaving and coming back doesn't restart it. */
type WatchSaved = { reached: number; done: boolean; asked: Record<number, number> };
const watchKey = (title: string) => `uh-watch:${title}`;
const VOICE_KEY = "uh-watch-voice";
function readWatch(title: string): WatchSaved {
  try {
    const v = JSON.parse(localStorage.getItem(watchKey(title)) ?? "null") as Partial<WatchSaved> | null;
    if (v && typeof v.reached === "number") return { reached: v.reached, done: !!v.done, asked: v.asked ?? {} };
  } catch {
    // Storage blocked or bad JSON: start from the top.
  }
  return { reached: 0, done: false, asked: {} };
}
function writeWatch(title: string, v: WatchSaved) {
  try {
    localStorage.setItem(watchKey(title), JSON.stringify(v));
  } catch {
    // Storage blocked: the video still plays, it just won't resume.
  }
}

const clockOf = (ms: number) => {
  const s = Math.round(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

/**
 * A video lesson in the Edpuzzle style: captioned animated scenes that stop for questions and for
 * one written answer. The first time through it can't be skipped ahead; scenes already seen can
 * be replayed by tapping the bar. The scene before a stop stays on screen, dimmed, while you answer.
 */
export function WatchCard({
  card,
  notes,
  save = true,
  active = true,
  onReady,
  onLight,
}: { card: WatchCardT; notes?: Record<string, { text: string }>; save?: boolean; active?: boolean } & CardProps) {
  const steps = card.steps;
  const last = steps.length - 1;
  // Pick up where you left off. Lesson cards render only once the app's data has loaded on this device, so storage is there to read.
  const [init] = useState(() => readWatch(card.title));
  const [saved, setSaved] = useState<WatchSaved>(init);
  const [i, setI] = useState(() => (init.done ? last : Math.min(init.reached, last)));
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(init.done || init.reached > 0);
  const [elapsed, setElapsed] = useState(init.done ? Number.MAX_SAFE_INTEGER : 0);
  const [stopDone, setStopDone] = useState(() => {
    const s = steps[init.done ? last : Math.min(init.reached, last)];
    return "ask" in s ? init.asked[init.reached] !== undefined : "think" in s ? !!notes?.[s.think.id] : false;
  });
  // Leaving the card pauses the video.
  const [wasActive, setWasActive] = useState(active);
  if (wasActive !== active) {
    setWasActive(active);
    if (!active) setPlaying(false);
  }
  useEffect(() => {
    if (init.done) onReady();
  }, [init.done, onReady]);

  // The voice-over: on unless turned off, and the choice is remembered. Captions always show.
  const [voiceOn, setVoiceOn] = useState(() => {
    try {
      return localStorage.getItem(VOICE_KEY) !== "off";
    } catch {
      return true;
    }
  });
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audio = () => (audioRef.current ??= new Audio());
  /** Starts the line for step k from `fromMs`. Called straight from a tap too, which is what lets phones play sound. */
  const speak = (k: number, fromMs: number) => {
    const s = steps[k];
    const v = "say" in s ? voiceFor(s.say) : undefined;
    if (!v || !voiceOn) return;
    const a = audio();
    const src = withBase(`/voice/watch/${v.f}`);
    if (!a.src.endsWith(src)) a.src = src;
    if (fromMs >= v.ms) return;
    a.currentTime = fromMs / 1000;
    a.play().catch(() => {
      // Blocked or offline: the captions carry on without it.
    });
  };
  useEffect(() => () => audioRef.current?.pause(), []);

  const step = steps[i];
  const isSay = "say" in step;
  const stepMs = isSay ? sceneMs(step.say) : 0;
  const finished = saved.done && i === last && elapsed >= stepMs;

  const persist = (next: WatchSaved) => {
    setSaved(next);
    writeWatch(card.title, next);
  };

  const goTo = (k: number) => {
    setI(k);
    setElapsed(0);
    const s = steps[k];
    setStopDone(!("say" in s) && ("ask" in s ? saved.asked[k] !== undefined : !!notes?.[s.think.id]));
    if (k > saved.reached) persist({ ...saved, reached: k });
    if (!("say" in s)) setPlaying(false);
  };

  // The clock: runs only while playing, on a scene, with the card on screen.
  useEffect(() => {
    if (!playing || !isSay || !active) return;
    speak(i, elapsed);
    const t0 = performance.now() - elapsed;
    const id = window.setInterval(() => {
      const e = performance.now() - t0;
      if (e < stepMs) return setElapsed(e);
      window.clearInterval(id);
      if (i < last) goTo(i + 1);
      else {
        setElapsed(stepMs);
        setPlaying(false);
        if (!saved.done) persist({ ...saved, reached: last, done: true });
        onReady();
      }
    }, 100);
    return () => {
      window.clearInterval(id);
      audioRef.current?.pause();
    };
    // elapsed is read once at start; goTo/persist/speak close over the current state.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, isSay, active, i, stepMs, voiceOn]);

  // The scene on screen: this step's, or for a stop, the scene just before it.
  let sceneAt = i;
  while (sceneAt > 0 && !("say" in steps[sceneAt])) sceneAt--;
  const scene = steps[sceneAt];
  const art = "say" in scene ? scene.art : "title-night";
  // Two captions on one scene keep the same drawing rather than restarting it.
  let artStart = sceneAt;
  while (artStart > 0 && "say" in steps[artStart - 1] && (steps[artStart - 1] as { art: string }).art === art) artStart--;

  const durations = steps.map((s) => ("say" in s ? sceneMs(s.say) : 0));
  const total = durations.reduce((a, b) => a + b, 0);
  const now = durations.slice(0, i).reduce((a, b) => a + b, 0) + Math.min(elapsed, stepMs);
  // A tester preview (nothing saved) can jump anywhere; otherwise only back to what's been seen.
  const canSeek = (k: number) => saved.done || !save || k <= saved.reached;

  const play = () => {
    setStarted(true);
    if (finished) {
      goTo(0);
      speak(0, 0);
      setPlaying(true);
      return;
    }
    if (!playing && isSay) speak(i, elapsed);
    setPlaying((p) => !p);
  };

  return (
    <div data-watch={card.title} data-watch-voice={voiceOn && isSay ? (voiceFor(step.say)?.f ?? "") : ""}>
      <Eyebrow>Watch</Eyebrow>
      <div className="overflow-hidden rounded-[var(--radius-card)] border-2 border-line bg-surface">
        <div className={`relative aspect-[16/10] ${playing ? "" : "watch-paused"}`}>
          <div key={`${art}-${artStart}`} className={`h-full w-full transition-opacity ${!isSay ? "opacity-40" : ""}`}>
            <WatchScene art={art} title={card.title} />
          </div>
          {!started && (
            <button type="button" onClick={play} className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/10" aria-label={`Play: ${card.title}`}>
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-tide text-white shadow-lg">
                <Play size={30} weight="fill" aria-hidden />
              </span>
              <span className="rounded-full bg-white/90 px-3 py-1 text-[0.875rem] font-extrabold text-[#1C2630]">{clockOf(total)} of video · stops {steps.length - steps.filter((x) => "say" in x).length} times for you</span>
            </button>
          )}
          {!isSay && (
            <span className="absolute top-3 left-3 rounded-full bg-dawn px-3 py-1 text-[0.8125rem] font-extrabold text-white" data-watch-stop>
              {"ask" in step ? "Question" : "Your turn"}
            </span>
          )}
        </div>
        <div className="border-t border-line px-4 py-3">
          <p className="min-h-[3.5rem] text-[1.0625rem] leading-snug" aria-live="polite" data-watch-caption>
            {"say" in scene ? scene.say : ""}
          </p>
          <div className="mt-2 flex items-center gap-3">
            <button
              type="button"
              onClick={play}
              disabled={!isSay && !finished}
              aria-label={finished ? "Watch again" : playing ? "Pause" : "Play"}
              className="pressable flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-tide text-white disabled:opacity-40"
              data-watch-play
            >
              {finished ? <ArrowCounterClockwise size={20} weight="bold" aria-hidden /> : playing ? <Pause size={20} weight="fill" aria-hidden /> : <Play size={20} weight="fill" aria-hidden />}
            </button>
            <div className="flex h-11 flex-1 items-center gap-[3px]" aria-label="Video progress">
              {steps.map((s, k) =>
                "say" in s ? (
                  <button
                    key={k}
                    type="button"
                    disabled={!canSeek(k)}
                    onClick={() => {
                      setStarted(true);
                      goTo(k);
                      setPlaying(true);
                    }}
                    aria-label={`Scene ${steps.slice(0, k + 1).filter((x) => "say" in x).length}${canSeek(k) ? "" : ", not reached yet"}`}
                    className="relative h-11 min-w-0 cursor-pointer disabled:cursor-default"
                    style={{ flexGrow: durations[k], flexBasis: 0 }}
                  >
                    <span className="absolute inset-x-0 top-1/2 block h-1.5 -translate-y-1/2 overflow-hidden rounded-full bg-line">
                      <span className="block h-full bg-tide" style={{ width: `${k < i ? 100 : k > i ? 0 : Math.min(100, (elapsed / stepMs) * 100)}%` }} />
                    </span>
                  </button>
                ) : (
                  <span key={k} className={`h-3 w-3 shrink-0 rounded-full ${k < i || (k === i && stopDone) ? "bg-dawn" : k === i ? "bg-dawn ring-2 ring-dawn-soft" : "bg-line"}`} aria-hidden />
                ),
              )}
            </div>
            <span className="shrink-0 text-[0.8125rem] font-semibold text-muted tabular-nums">
              {clockOf(now)} / {clockOf(total)}
            </span>
            <button
              type="button"
              aria-pressed={voiceOn}
              aria-label={voiceOn ? "Voice on" : "Voice off"}
              className="pressable flex h-11 w-9 shrink-0 items-center justify-center text-muted"
              onClick={() => {
                const next = !voiceOn;
                setVoiceOn(next);
                try {
                  localStorage.setItem(VOICE_KEY, next ? "on" : "off");
                } catch {
                  // Not kept: it still applies to this video.
                }
                if (!next) audioRef.current?.pause();
              }}
            >
              {voiceOn ? <SpeakerHigh size={20} weight="bold" aria-hidden /> : <SpeakerSlash size={20} weight="bold" aria-hidden />}
            </button>
          </div>
        </div>
      </div>

      {!isSay && <StopIntoView key={`stop-${i}`} />}
      {"ask" in step && (
        <WatchAsk
          key={i}
          step={step}
          prior={saved.asked[i]}
          onAnswer={(k) => {
            if (saved.asked[i] === undefined && k === step.answer) onLight(LIGHT.correct);
            persist({ ...saved, asked: { ...saved.asked, [i]: k } });
            setStopDone(true);
          }}
        />
      )}
      {"think" in step && (
        <div className="anim-rise mt-4">
          <ThinkCard key={i} card={{ t: "think", ...step.think }} noteKey={save ? step.think.id : undefined} saved={save ? notes?.[step.think.id]?.text : undefined} onReady={() => setStopDone(true)} />
        </div>
      )}
      {!isSay && stopDone && (
        <button
          type="button"
          className="pressable anim-rise mt-4 flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-tide px-5 font-extrabold text-white"
          onClick={() => {
            goTo(i + 1);
            setPlaying(true);
          }}
        >
          <Play size={18} weight="fill" aria-hidden /> Keep watching
        </button>
      )}
      {finished && (
        <p className="anim-rise mt-3 text-center text-[0.9375rem] font-semibold text-muted" role="status" data-watch-done>
          Video done. Tap any part of the bar to see it again.
        </p>
      )}
    </div>
  );
}

/** When the video stops, bring what it's asking into view: on a phone it sits below the player. */
function StopIntoView() {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const t = window.setTimeout(() => ref.current?.nextElementSibling?.scrollIntoView({ behavior: "smooth", block: "center" }), 150);
    return () => window.clearTimeout(t);
  }, []);
  return <span ref={ref} hidden />;
}

function WatchAsk({ step, prior, onAnswer }: { step: Extract<WatchCardT["steps"][number], { ask: string }>; prior?: number; onAnswer: (k: number) => void }) {
  const [picked, setPicked] = useState<number | null>(prior ?? null);
  const right = picked === step.answer;
  return (
    <div className="anim-rise mt-4">
      <p className="font-display text-[1.25rem] leading-snug">{step.ask}</p>
      <div className="mt-3 space-y-3" role="radiogroup" aria-label={step.ask}>
        {step.options.map((o, k) => (
          <button
            key={o}
            type="button"
            role="radio"
            aria-checked={picked === k}
            disabled={picked !== null}
            onClick={() => {
              setPicked(k);
              feedback(k === step.answer ? "done" : "tap");
              onAnswer(k);
            }}
            className={choiceClass(picked !== null, k === step.answer, picked === k)}
          >
            {o}
          </button>
        ))}
      </div>
      {picked !== null && (
        <div className="anim-rise mt-3" role="status">
          <p className="font-semibold">
            {right ? "That's it." : "Not quite."}
            {right && prior === undefined && <LightPop n={LIGHT.correct} />}
          </p>
          <p className="mt-1 text-[1.0625rem]">{step.why}</p>
        </div>
      )}
    </div>
  );
}
