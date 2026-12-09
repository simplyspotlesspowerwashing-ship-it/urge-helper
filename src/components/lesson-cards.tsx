"use client";
/**
 * Interactive lesson cards for program days. Guessing before learning (pretesting) and answering
 * from memory (retrieval practice) help lessons stick, so each card asks for a small action.
 * Right answers earn light; wrong ones cost nothing and still show the explanation.
 */
import { useEffect, useState } from "react";
import type { LessonCard } from "@content/program";
import { LIGHT } from "@content/program";
import { feedback } from "@/lib/feel";

export function LightIcon({ size = 18, className = "" }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden className={className}>
      <path d="M12 1.5c.6 5.6 4.9 9.9 10.5 10.5-5.6.6-9.9 4.9-10.5 10.5-.6-5.6-4.9-9.9-10.5-10.5C7.1 11.4 11.4 7.1 12 1.5z" fill="var(--c-dawn)" />
    </svg>
  );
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

export function LessonCardView({ card, keyLine, active = true, ...p }: { card: LessonCard; keyLine: string; active?: boolean } & CardProps) {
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
  return <p className="mb-2 text-[0.8125rem] font-extrabold tracking-wider text-tide-ink uppercase">{children}</p>;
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
      <p className="mt-3 text-[0.8125rem] text-muted">Source: {card.source}</p>
    </div>
  );
}
