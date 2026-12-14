"use client";
/**
 * Try it here: 60 seconds of urge surfing on the landing page, the skill at the heart of the
 * Urge button. A wide stage (a band, not a phone) with a breathing wave across its full width:
 * 3 s up, 3 s down, a new prompt every 15 s, and a progress bar along the bottom.
 * In the quiet (dark) mood, like the urge tool itself. With reduced motion the wave stays still
 * and only the words change. Also sends the anonymous landing view (only if the person opted in).
 */
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { LANDING } from "@content/landing";
import { useClientValue } from "@/lib/hooks";
import { track } from "@/lib/actions";

const SECONDS = 60;
const PROMPTS = [
  "Notice where you feel the urge in your body.",
  "Watch it rise. You don't have to act on it.",
  "Let it peak. It can't stay at the top.",
  "Feel it ease, one breath at a time.",
];

/** A wide sine wave as an SVG path, `periods` humps across `w`. */
function wavePath(w: number, y: number, amp: number, periods: number, shift: number, closed: boolean) {
  const steps = 96;
  let d = "";
  for (let i = 0; i <= steps; i++) {
    const x = (w * i) / steps;
    const v = y + Math.sin((i / steps) * periods * 2 * Math.PI + shift) * amp;
    d += `${i ? "L" : "M"}${x.toFixed(1)} ${v.toFixed(1)} `;
  }
  return closed ? `${d}V 700 H 0 Z` : d;
}
const BACK = wavePath(1200, 170, 22, 2, 1.4, true);
const FRONT_FILL = wavePath(1200, 190, 30, 2.5, 0, true);
const FRONT_LINE = wavePath(1200, 190, 30, 2.5, 0, false);

type Stage = "idle" | "running" | "done";

export function TryIt() {
  const [stage, setStage] = useState<Stage>("idle");
  const [elapsed, setElapsed] = useState(0);
  const started = useRef(0);
  const still = useClientValue(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches && document.documentElement.dataset.motion !== "full",
    false,
  );

  useEffect(() => {
    track("landing_view", {}).catch(() => undefined);
  }, []);

  useEffect(() => {
    if (stage !== "running") return;
    started.current = Date.now();
    const t = setInterval(() => {
      const s = Math.min(SECONDS, (Date.now() - started.current) / 1000);
      setElapsed(s);
      if (s >= SECONDS) {
        clearInterval(t);
        setStage("done");
      }
    }, 200);
    return () => clearInterval(t);
  }, [stage]);

  const start = () => {
    setElapsed(0);
    setStage("running");
  };
  const breathingIn = Math.floor(elapsed / 3) % 2 === 0;
  const prompt = PROMPTS[Math.min(PROMPTS.length - 1, Math.floor(elapsed / (SECONDS / PROMPTS.length)))];
  const left = Math.ceil(SECONDS - elapsed);
  // The wave rides up on the in-breath and down on the out-breath; flat while idle or done.
  const lift = stage === "running" && !still ? (breathingIn ? -110 : 60) : 0;

  return (
    <section id="try" className="mood-quiet scroll-mt-[72px] py-20 md:py-24" aria-labelledby="try-h" data-try>
      <div className="mx-auto max-w-6xl px-5">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between md:gap-10">
          <div>
            <p className="text-[0.8125rem] font-bold tracking-[0.12em] text-tide-ink uppercase">Try it here</p>
            <h2 id="try-h" className="mt-2 text-[2rem] leading-tight md:text-[2.75rem]">
              Ride out an urge in 60 seconds.
            </h2>
          </div>
          <p className="max-w-[26rem] leading-relaxed text-muted md:pb-1.5">
            Urge surfing is the skill at the heart of the Urge button: you watch the urge rise and fall without acting on it. Try it now, right on this page.
          </p>
        </div>

        {/* The stage: wide on every screen, the wave across its whole width. */}
        <div className="relative mt-10 h-[26rem] overflow-hidden rounded-[1.75rem] border border-line bg-surface md:h-[30rem]">
          <svg
            viewBox="0 0 1200 400"
            preserveAspectRatio="none"
            className="absolute inset-x-0 bottom-0 h-[42%] w-full overflow-visible"
            aria-hidden
          >
            <g style={{ transform: `translateY(${lift * 0.6}px)`, transition: "transform 3s cubic-bezier(0.45,0,0.55,1)" }}>
              <path d={BACK} fill="var(--c-tide)" opacity="0.12" />
            </g>
            <g style={{ transform: `translateY(${lift}px)`, transition: "transform 3s cubic-bezier(0.45,0,0.55,1)" }}>
              <path d={FRONT_FILL} fill="var(--c-tide)" opacity="0.22" />
              <path d={FRONT_LINE} fill="none" stroke="var(--c-tide)" strokeWidth="5" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
            </g>
          </svg>

          <div className="absolute inset-x-0 top-0 bottom-[42%] flex flex-col items-center justify-center px-6 pt-6 text-center" aria-live="polite">
            {stage === "idle" && (
              <>
                <p className="font-display max-w-[30ch] text-[1.375rem] leading-snug md:text-[1.75rem]">Sit back. Think of the last urge you had.</p>
                <button
                  type="button"
                  onClick={start}
                  data-event="try-start"
                  className="pressable font-display mt-6 inline-flex min-h-14 items-center justify-center rounded-[var(--radius-btn)] bg-tide px-10 text-[1.1875rem] font-extrabold text-on-tide [--edge:var(--c-tide-edge)]"
                >
                  Start the 60 seconds
                </button>
              </>
            )}
            {stage === "running" && (
              <>
                <p className="font-display text-[2.5rem] leading-none md:text-[3.5rem]">{breathingIn ? "Breathe in" : "Breathe out"}</p>
                <p key={prompt} className="anim-fade mt-4 max-w-[34ch] text-[1.125rem] text-muted md:text-[1.25rem]">
                  {prompt}
                </p>
              </>
            )}
            {stage === "done" && (
              <>
                <p className="font-display text-[1.75rem] leading-tight md:text-[2.25rem]">That&rsquo;s urge surfing.</p>
                <p className="mt-3 max-w-[44ch] text-muted">
                  The Urge button walks you through this and the other skills you&rsquo;ll practice: moving, your reasons, your plan. It works on every screen, even offline.
                </p>
                <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
                  <Link
                    href="/onboarding"
                    data-event="start-try"
                    className="pressable font-display inline-flex min-h-14 items-center justify-center rounded-[var(--radius-btn)] bg-tide px-10 text-[1.1875rem] font-extrabold text-on-tide [--edge:var(--c-tide-edge)]"
                  >
                    {LANDING.start}
                  </Link>
                  <button type="button" onClick={start} className="inline-flex min-h-12 items-center font-bold text-tide-ink">
                    Do it again
                  </button>
                </div>
              </>
            )}
          </div>

          {/* Progress along the bottom, with time left and a way out. */}
          {stage === "running" && (
            <div className="absolute inset-x-0 bottom-0 flex items-center gap-4 px-5 pb-4 md:px-8 md:pb-6">
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
                <div className="h-full rounded-full bg-tide transition-[width] duration-200 ease-linear" style={{ width: `${(elapsed / SECONDS) * 100}%` }} />
              </div>
              <span className="w-12 text-right text-[0.9375rem] font-bold tabular-nums" role="timer" aria-label={`${left} seconds left`}>
                0:{String(left).padStart(2, "0")}
              </span>
              <button type="button" onClick={() => setStage("idle")} className="min-h-11 px-2 text-[0.9375rem] font-semibold text-muted">
                Stop
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
