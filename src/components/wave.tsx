"use client";
import { useEffect, useState } from "react";

/**
 * The wave: rises and falls on a 6-second breathing cycle (3 s in, 3 s out).
 * With reduced motion it stays still and only the words change.
 */
export function Wave({ running = true, label = true, tone = "tide", height = 180 }: { running?: boolean; label?: boolean; tone?: "tide" | "mist"; height?: number }) {
  const [phase, setPhase] = useState<"in" | "out">("in");
  useEffect(() => {
    if (!running) return;
    setPhase("in");
    const t = setInterval(() => setPhase((p) => (p === "in" ? "out" : "in")), 3000);
    return () => clearInterval(t);
  }, [running]);
  const color = tone === "tide" ? "var(--c-tide)" : "var(--c-mist)";
  return (
    <div className="w-full" aria-live="polite">
      <svg viewBox="0 0 320 160" width="100%" height={height} aria-hidden preserveAspectRatio="none">
        <g
          style={{
            transform: running && phase === "in" ? "translateY(-38px)" : "translateY(18px)",
            transition: "transform 3s cubic-bezier(0.45,0,0.55,1)",
          }}
        >
          <path d="M0 100 C 40 70, 80 70, 120 100 S 200 130, 240 100 S 300 75, 320 90 V 220 H 0 Z" fill={color} opacity="0.28" />
          <path d="M0 100 C 40 70, 80 70, 120 100 S 200 130, 240 100 S 300 75, 320 90" fill="none" stroke={color} strokeWidth="5" strokeLinecap="round" />
        </g>
      </svg>
      {label && <p className="font-display mt-2 text-center text-2xl">{running ? (phase === "in" ? "Breathe in" : "Breathe out") : " "}</p>}
    </div>
  );
}

/** A ring that fills over `seconds`, then calls onDone. */
export function Ring({ seconds, onDone, size = 180, children }: { seconds: number; onDone?: () => void; size?: number; children?: React.ReactNode }) {
  const [left, setLeft] = useState(seconds);
  useEffect(() => {
    setLeft(seconds);
    const started = Date.now();
    const t = setInterval(() => {
      const l = Math.max(0, seconds - Math.floor((Date.now() - started) / 1000));
      setLeft(l);
      if (l === 0) {
        clearInterval(t);
        onDone?.();
      }
    }, 250);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seconds]);
  const r = 70;
  const len = 2 * Math.PI * r;
  const done = 1 - left / seconds;
  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox="0 0 160 160" aria-hidden className="-rotate-90">
        <circle cx="80" cy="80" r={r} fill="none" stroke="var(--c-surface-2)" strokeWidth="12" />
        <circle
          cx="80"
          cy="80"
          r={r}
          fill="none"
          stroke="var(--c-tide)"
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={len}
          strokeDashoffset={len * (1 - done)}
          style={{ transition: "stroke-dashoffset 0.25s linear" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        {children ?? <span className="font-display text-5xl">{left}</span>}
        <span className="sr-only" role="timer" aria-live="off">
          {left} seconds left
        </span>
      </div>
    </div>
  );
}

/** Countdown timer in minutes and seconds. */
export function Countdown({ seconds, running, onDone }: { seconds: number; running: boolean; onDone?: () => void }) {
  const [left, setLeft] = useState(seconds);
  useEffect(() => {
    if (!running) return;
    const end = Date.now() + left * 1000;
    const t = setInterval(() => {
      const l = Math.max(0, Math.round((end - Date.now()) / 1000));
      setLeft(l);
      if (l === 0) {
        clearInterval(t);
        onDone?.();
      }
    }, 250);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running]);
  const mm = Math.floor(left / 60);
  const ss = String(left % 60).padStart(2, "0");
  return (
    <p className="font-display text-center text-6xl tabular-nums" role="timer" aria-label={`${mm} minutes ${ss} seconds left`}>
      {mm}:{ss}
    </p>
  );
}
