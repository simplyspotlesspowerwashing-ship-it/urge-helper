"use client";
/**
 * Steps for the in-the-moment Urge tool, chosen for evidence (SPEC.md "Urge tool: evidence"):
 * - GuidedMove: short bouts of moderate-to-vigorous activity give the largest acute craving drop
 *   in the literature (IPD meta-analysis of 15 studies, SMD -1.91; tested on cigarette craving).
 * - PatternGame: cravings are built from mental imagery (Elaborated Intrusion theory), and a
 *   competing visuospatial task weakens them; 3 minutes of a visual puzzle game cut everyday
 *   cravings, sex included, in a week-long field study. Ours is an original memory grid.
 * - Picture: brief goal imagery (functional imagery), or the person's own reasons if they have them.
 * No reading-heavy screens, no typing, nothing that shames.
 */
import { useEffect, useState } from "react";
import { Button } from "@/components/ui";
import { Ring } from "@/components/wave";
import { feedback } from "@/lib/feel";
import { FUTURE_PROMPTS } from "@content/future";

/** Whole seconds since the component mounted. */
function useElapsed(set: (s: number) => void) {
  useEffect(() => {
    const start = Date.now();
    const t = setInterval(() => set(Math.floor((Date.now() - start) / 1000)), 250);
    return () => clearInterval(t);
  }, [set]);
}

const ROUNDS = [
  { title: "Squats", cue: "Steady and deep. As many as you can." },
  { title: "Push-ups", cue: "Against a wall or the floor. Keep going." },
  { title: "March fast", cue: "Knees high, or take the stairs." },
  { title: "Keep moving", cue: "Walk out of the room. Somewhere with light or people." },
];

/** Four 30-second rounds of movement. Can finish after the first minute; longer is better. */
export function GuidedMove({ onDone, roundSeconds = 30 }: { onDone: () => void; roundSeconds?: number }) {
  const [round, setRound] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  useElapsed(setElapsed);
  const r = ROUNDS[round];
  const nextRound = () => {
    feedback("tap");
    if (round + 1 >= ROUNDS.length) onDone();
    else setRound(round + 1);
  };
  return (
    <div className="flex flex-1 flex-col items-center text-center" data-step="move">
      <p className="text-sm font-semibold text-muted">
        Round {round + 1} of {ROUNDS.length}
      </p>
      <p className="font-display mt-2 text-[2.5rem] leading-none">{r.title}</p>
      <p className="mt-3 max-w-[22rem] text-[1.125rem] text-muted">{r.cue}</p>
      <div className="mt-8">
        <Ring key={round} seconds={roundSeconds} size={170} onDone={nextRound} />
      </div>
      <div className="mt-auto grid w-full gap-2 pt-8">
        <Button tone="secondary" full onClick={nextRound}>
          {round + 1 >= ROUNDS.length ? "Done" : "Next round"}
        </Button>
        {elapsed >= 60 && round + 1 < ROUNDS.length && (
          <Button tone="quiet" full onClick={onDone}>
            I&rsquo;m done moving
          </Button>
        )}
      </div>
    </div>
  );
}

const SIZE = 4;
const CELLS = SIZE * SIZE;
const SHOW_MS = 550;
const GAP_MS = 200;

function randomSequence(n: number): number[] {
  const out: number[] = [];
  while (out.length < n) {
    const c = Math.floor(Math.random() * CELLS);
    if (out[out.length - 1] !== c) out.push(c);
  }
  return out;
}

/**
 * A visual memory grid: squares light up one at a time, then you tap them back in order.
 * Right answers lengthen the pattern, a miss shortens it, so it stays hard enough to take
 * your whole visual attention. Runs for `seconds`, then finishes at the end of the round.
 */
export function PatternGame({ onDone, seconds = 120 }: { onDone: (best: number) => void; seconds?: number }) {
  const [len, setLen] = useState(3);
  const [best, setBest] = useState(0);
  const [seq, setSeq] = useState<number[]>(() => randomSequence(3));
  const [phase, setPhase] = useState<"show" | "input" | "right" | "wrong">("show");
  const [lit, setLit] = useState<number | null>(null);
  const [pos, setPos] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const timeUp = elapsed >= seconds;
  useElapsed(setElapsed);

  // Play the pattern.
  useEffect(() => {
    if (phase !== "show") return;
    const timers: ReturnType<typeof setTimeout>[] = [];
    seq.forEach((c, i) => {
      timers.push(setTimeout(() => setLit(c), 500 + i * (SHOW_MS + GAP_MS)));
      timers.push(setTimeout(() => setLit(null), 500 + i * (SHOW_MS + GAP_MS) + SHOW_MS));
    });
    timers.push(
      setTimeout(() => {
        setPos(0);
        setPhase("input");
      }, 500 + seq.length * (SHOW_MS + GAP_MS)),
    );
    return () => timers.forEach(clearTimeout);
  }, [phase, seq]);

  // After feedback, the next round (or the end once time is up).
  useEffect(() => {
    if (phase !== "right" && phase !== "wrong") return;
    const t = setTimeout(() => {
      if (timeUp) return onDone(best);
      const n = phase === "right" ? Math.min(9, len + 1) : Math.max(3, len - 1);
      setLen(n);
      setSeq(randomSequence(n));
      setPhase("show");
    }, 700);
    return () => clearTimeout(t);
  }, [phase]); // eslint-disable-line react-hooks/exhaustive-deps

  const tap = (c: number) => {
    if (phase !== "input") return;
    feedback("tap");
    if (c !== seq[pos]) {
      setPhase("wrong");
      return;
    }
    if (pos + 1 === seq.length) {
      setBest((b) => Math.max(b, seq.length));
      setPhase("right");
    } else setPos(pos + 1);
  };

  const status =
    phase === "show" ? "Watch the pattern" : phase === "input" ? `Tap them back in order (${pos}/${seq.length})` : phase === "right" ? "Got it. One longer." : "Close. One shorter.";

  return (
    <div className="flex flex-1 flex-col items-center" data-step="game">
      <p className="font-display text-center text-[1.5rem] leading-tight" aria-live="polite">
        {status}
      </p>
      <p className="mt-1 text-sm text-muted">Pattern of {seq.length}</p>
      <div className="mt-6 grid w-full max-w-[22rem] grid-cols-4 gap-2.5" role="group" aria-label="Memory grid">
        {Array.from({ length: CELLS }, (_, c) => {
          const on = lit === c;
          const flash = phase === "wrong" && c === seq[pos];
          return (
            <button
              key={c}
              type="button"
              aria-label={`Square ${Math.floor(c / SIZE) + 1}-${(c % SIZE) + 1}`}
              disabled={phase !== "input"}
              onClick={() => tap(c)}
              className={`aspect-square rounded-2xl border-2 transition-colors duration-150 ${
                on ? "border-tide bg-tide" : flash ? "border-dawn bg-dawn/40" : phase === "right" ? "border-tide/60 bg-tide/15" : "border-line bg-surface"
              } ${phase === "input" ? "active:bg-tide/40" : ""}`}
            />
          );
        })}
      </div>
      <div className="mt-6 h-1.5 w-full max-w-[22rem] overflow-hidden rounded-full bg-surface-2">
        <div className="h-full rounded-full bg-tide transition-[width] duration-300" style={{ width: `${Math.min(100, (elapsed / seconds) * 100)}%` }} />
      </div>
      <p className="mt-2 text-sm text-muted">{timeUp ? "Last round" : "Keep your eyes on the grid"}</p>
      {elapsed >= 60 && (
        <Button tone={timeUp ? "primary" : "quiet"} className="mt-4" onClick={() => onDone(best)}>
          {timeUp ? "Finish" : "I\u2019m done"}
        </Button>
      )}
    </div>
  );
}

/** Twenty seconds of goal imagery. Shown when the person has no reasons of their own yet. */
/**
 * Picture a good day 10 years from now, one prompt at a time (content/future.ts has the
 * evidence). Positive, personal and detailed, not about the urge itself.
 */
export function Picture({ onDone, seconds = 32 }: { onDone: () => void; seconds?: number }) {
  const [s, setS] = useState(0);
  useElapsed(setS);
  const per = seconds / FUTURE_PROMPTS.length;
  const prompt = FUTURE_PROMPTS[Math.min(FUTURE_PROMPTS.length - 1, Math.floor(s / per))];
  return (
    <div className="flex flex-1 flex-col items-center justify-center text-center" data-step="picture">
      <p className="text-sm font-semibold tracking-[0.1em] text-muted uppercase">Picture 10 years from now</p>
      <p key={prompt} className="anim-fade font-display mt-3 max-w-[24rem] text-[1.75rem] leading-snug" aria-live="polite">
        {prompt}
      </p>
      <p className="mt-4 max-w-[24rem] text-[1.0625rem] text-muted">Fill in the details. Hold the picture.</p>
      <div className="mt-8">
        <Ring seconds={seconds} size={120} onDone={onDone} />
      </div>
      <Button tone="quiet" className="mt-6" onClick={onDone}>
        Next
      </Button>
    </div>
  );
}

export const TRIGGERS = ["Bored", "Stressed", "Lonely", "Tired", "In bed", "Something I saw", "Other"] as const;
