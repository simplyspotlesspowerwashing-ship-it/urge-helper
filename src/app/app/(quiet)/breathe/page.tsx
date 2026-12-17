"use client";
/**
 * Breathe: straight into box breathing, full screen and dark. In 4, hold 4, out 4, hold 4.
 * A dot traces the square one side per phase while the square swells on the in-breath and
 * settles on the out-breath, over a slow public-domain photo reel. Slow, paced breathing calms arousal (Zaccaro et al., 2018).
 * The second pattern is cyclic sighing: a breath in, a short second breath in, then a long breath
 * out. In a one-month trial of 5 minutes a day, it lifted mood more than mindfulness meditation
 * (Balban et al., 2023); a small, early finding, so both patterns are offered and box stays default.
 */
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui";
import { PhotoBackdrop } from "@/components/photo-backdrop";
import { logPractice } from "@/lib/actions";
import { feedback } from "@/lib/feel";

const PHASES = ["Breathe in", "Hold", "Breathe out", "Hold"] as const;
const SIDE = 4; // seconds per phase

type Pattern = "box" | "sigh";
/** Cyclic sighing: in through the nose, a short second sip in, a long slow breath out. Seconds and target size. */
const SIGH = [
  { label: "Breathe in", hint: "Through your nose", s: 2.5, from: 0.8, to: 0.94 },
  { label: "In again, a little more", hint: "A short second sip of air", s: 1, from: 0.94, to: 1 },
  { label: "Long breath out", hint: "Slowly, through your mouth", s: 5.5, from: 1, to: 0.8 },
] as const;
const SIGH_CYCLE = SIGH.reduce((n, p) => n + p.s, 0);

/** Where in the sigh cycle we are: the phase, its progress, and seconds left in it. */
function sighAt(sec: number): { i: number; f: number; left: number } {
  let t = sec % SIGH_CYCLE;
  for (let i = 0; i < SIGH.length; i++) {
    if (t < SIGH[i].s) return { i, f: t / SIGH[i].s, left: Math.ceil(SIGH[i].s - t) };
    t -= SIGH[i].s;
  }
  return { i: 0, f: 0, left: Math.ceil(SIGH[0].s) };
}
const LENGTHS = [1, 3, 5] as const;

/** Milliseconds since mount, every animation frame. */
function useTicker(): number {
  const [ms, setMs] = useState(0);
  useEffect(() => {
    const t0 = performance.now();
    let raf = 0;
    const tick = () => {
      setMs(performance.now() - t0);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
  return ms;
}

const SETTLE_MS = 3000;

/** The dot's position on a square of side 1, starting bottom-left and going up (in), across (hold), down (out), back (hold). */
function dotAt(t: number): { x: number; y: number } {
  const phase = Math.floor(t) % 4;
  const f = t - Math.floor(t);
  if (phase === 0) return { x: 0, y: 1 - f };
  if (phase === 1) return { x: f, y: 0 };
  if (phase === 2) return { x: 1, y: f };
  return { x: 1 - f, y: 1 };
}

export default function Breathe() {
  const router = useRouter();
  const [run, setRun] = useState(0);
  const [doneMs, setDoneMs] = useState<number | null>(null);
  const back = () => (history.length > 1 ? router.back() : router.push("/app/me"));

  if (doneMs != null)
    return (
      <main id="main" className="relative isolate mx-auto flex min-h-dvh max-w-[34rem] flex-col items-center justify-center px-6 text-center">
        <PhotoBackdrop />
        <p className="font-display text-[2rem] leading-tight">Nicely done.</p>
        <p className="mt-2 text-muted">
          {Math.max(1, Math.round(doneMs / 60000))} {Math.max(1, Math.round(doneMs / 60000)) === 1 ? "minute" : "minutes"} of slow breathing.
        </p>
        <Button full className="mt-10" onClick={back}>
          Done
        </Button>
        <Button
          full
          tone="quiet"
          className="mt-2"
          onClick={() => {
            setDoneMs(null);
            setRun((r) => r + 1);
          }}
        >
          Breathe again
        </Button>
      </main>
    );
  return (
    <Session
      key={run}
      onEnd={async (ms) => {
        if (ms < 30_000) return back();
        feedback("done");
        setDoneMs(ms);
        await logPractice("boxBreathing");
      }}
    />
  );
}

function Session({ onEnd }: { onEnd: (ms: number) => void }) {
  const [minutes, setMinutes] = useState<(typeof LENGTHS)[number]>(3);
  const [pattern, setPattern] = useState<Pattern>("box");
  const raw = useTicker();
  const stage: "settle" | "breathe" = raw < SETTLE_MS ? "settle" : "breathe";
  const ms = Math.max(0, raw - SETTLE_MS);
  const total = minutes * 60 * 1000;

  const ended = useRef(false);
  const end = (v: number) => {
    if (ended.current) return;
    ended.current = true;
    onEnd(v);
  };
  useEffect(() => {
    if (stage === "breathe" && ms >= total) end(ms);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, ms, total]);

  const t = ms / 1000 / SIDE; // phases elapsed
  const phase = Math.floor(t) % 4;
  const count = SIDE - Math.floor((ms / 1000) % SIDE);
  const dot = dotAt(t);
  // Swell on the in-breath, stay full on the hold, settle on the out-breath.
  const f = t - Math.floor(t);
  const sigh = sighAt(ms / 1000);
  const sp = SIGH[sigh.i];
  const scale =
    stage !== "breathe"
      ? 0.85
      : pattern === "sigh"
        ? sp.from + (sp.to - sp.from) * sigh.f
        : phase === 0 ? 0.85 + 0.15 * f : phase === 1 ? 1 : phase === 2 ? 1 - 0.15 * f : 0.85;
  const left = Math.max(0, Math.ceil((total - ms) / 1000));
  const label = stage === "settle" ? "Get comfortable" : pattern === "sigh" ? sp.label : PHASES[phase];
  return (
    <main id="main" className="relative isolate mx-auto flex min-h-dvh max-w-[34rem] flex-col px-6 pt-4 pb-10" data-breathe={stage}>
      {/* A slow photo behind the square, a new one every 30 seconds. */}
      <PhotoBackdrop every={30} />
      <div className="flex items-center justify-between">
        <div role="radiogroup" aria-label="Pattern" className="flex gap-1">
          {(["box", "sigh"] as const).map((p) => (
            <button
              key={p}
              type="button"
              role="radio"
              aria-checked={pattern === p}
              onClick={() => setPattern(p)}
              className={`min-h-11 rounded-full px-3 text-[0.875rem] font-semibold ${pattern === p ? "bg-tide/20 text-tide-ink" : "text-muted"}`}
            >
              {p === "box" ? "Box breathing" : "Cyclic sighing"}
            </button>
          ))}
        </div>
        <button type="button" className="min-h-12 px-2 font-semibold text-muted" onClick={() => end(stage === "breathe" ? ms : 0)}>
          End
        </button>
      </div>

      <div className="flex flex-1 flex-col items-center justify-center">
        <div className="relative h-64 w-64" aria-hidden>
          <div
            className={`absolute inset-0 border-[6px] border-tide/50 bg-tide/10 ${pattern === "sigh" ? "rounded-full" : "rounded-[36px]"}`}
            style={{ transform: `scale(${scale})`, transition: stage === "breathe" ? "none" : "transform 600ms ease" }}
          />
          {stage === "breathe" && pattern === "box" && (
            <span
              className="absolute h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-tide shadow-[0_0_0_6px_rgba(63,184,165,0.25)]"
              style={{ left: `${(0.075 + 0.85 * dot.x) * 100}%`, top: `${(0.075 + 0.85 * dot.y) * 100}%` }}
            />
          )}
          <span className="font-display absolute inset-0 flex items-center justify-center text-[3.5rem]">{stage === "breathe" ? (pattern === "sigh" ? sigh.left : count) : ""}</span>
        </div>
        <p className="font-display mt-10 text-[1.75rem]" aria-live="polite">
          {label}
        </p>
        <p className="mt-2 text-muted">
          {stage === "settle"
            ? "Shoulders down. Breathe through your nose if you can."
            : `${pattern === "sigh" ? `${sp.hint} · ` : ""}${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")} left`}
        </p>
      </div>

      <div role="radiogroup" aria-label="Length" className="mx-auto flex gap-2">
        {LENGTHS.map((m) => (
          <button
            key={m}
            type="button"
            role="radio"
            aria-checked={minutes === m}
            onClick={() => setMinutes(m)}
            className={`min-h-11 rounded-full border-2 px-4 text-[0.9375rem] font-semibold ${minutes === m ? "border-tide text-tide-ink" : "border-line text-muted"}`}
          >
            {m} min
          </button>
        ))}
      </div>
    </main>
  );
}
