"use client";
/**
 * Interactive lesson cards for program days. Guessing before learning (pretesting) and answering
 * from memory (retrieval practice) help lessons stick, so each card asks for a small action.
 * Right answers earn light; wrong ones cost nothing and still show the explanation.
 */
import { useEffect, useState } from "react";
import type { LessonCard, YoursSource } from "@content/program";
import { LIGHT, yoursFor } from "@content/program";
import { feedback } from "@/lib/feel";
import { updateMeta } from "@/lib/db";
import { Sparkle } from "@phosphor-icons/react/dist/ssr";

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
  ...p
}: { card: LessonCard; keyLine: string; active?: boolean; mine?: YoursSource; noteKey?: string; note?: string } & CardProps) {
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
      return <ThinkCard card={card} noteKey={noteKey} saved={note} onReady={p.onReady} />;
  }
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
function ThinkCard({ card, noteKey, saved, onReady }: { card: Extract<LessonCard, { t: "think" }>; noteKey?: string; saved?: string; onReady: () => void }) {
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
        <div className="anim-rise mt-4 rounded-[var(--radius-card)] bg-tide-soft p-4" role="status">
          <p className="text-[0.8125rem] font-extrabold text-tide-ink">Another way to look at it</p>
          <p className="mt-1 text-[1.0625rem] leading-relaxed">{card.compare}</p>
          <button type="button" className="mt-2 text-[0.875rem] font-semibold text-muted underline underline-offset-2" onClick={() => setDone(false)}>
            Edit my answer
          </button>
        </div>
      )}
    </div>
  );
}
