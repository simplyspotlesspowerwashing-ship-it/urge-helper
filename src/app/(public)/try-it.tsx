"use client";
/**
 * Try it here: 60 seconds picturing yourself 10 years from now (content/future.ts has the
 * evidence and why this replaced urge surfing). A wide stage with a sun that rises over the
 * horizon across the minute, a new prompt every 15 s, and a progress bar along the bottom.
 * In the quiet (dark) mood, like the urge tool itself. With reduced motion the sun stays put
 * and only the words change. Also sends the anonymous landing view (only if the person opted in).
 */
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { LANDING } from "@content/landing";
import { FUTURE_PROMPTS, FUTURE_SECONDS } from "@content/future";
import { useClientValue } from "@/lib/hooks";
import { track } from "@/lib/actions";

const SECONDS = FUTURE_SECONDS;
const PROMPTS = FUTURE_PROMPTS;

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
  const prompt = PROMPTS[Math.min(PROMPTS.length - 1, Math.floor(elapsed / (SECONDS / PROMPTS.length)))];
  const left = Math.ceil(SECONDS - elapsed);
  // The sun climbs from below the horizon to above it over the minute; up already when done.
  const rise = stage === "done" ? 1 : stage === "running" ? (still ? 0.5 : elapsed / SECONDS) : 0;

  return (
    <section id="try" className="mood-quiet scroll-mt-[72px] py-20 md:py-24" aria-labelledby="try-h" data-try>
      <div className="mx-auto max-w-6xl px-5">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between md:gap-10">
          <div>
            <p className="text-[0.8125rem] font-bold tracking-[0.12em] text-tide-ink uppercase">Try it here</p>
            <h2 id="try-h" className="mt-2 text-[2rem] leading-tight md:text-[2.75rem]">
              See where you&rsquo;re headed, in 60 seconds.
            </h2>
          </div>
          <p className="max-w-[26rem] leading-relaxed text-muted md:pb-1.5">
            An urge is all about right now. Picturing a good future in detail makes it weigh more against the moment. Try it now, right on this page.
          </p>
        </div>

        {/* The stage: wide on every screen, a horizon across its whole width and a sun that rises. */}
        <div className="relative mt-10 h-[26rem] overflow-hidden rounded-[1.75rem] border border-line bg-surface md:h-[30rem]">
          <div
            className="absolute inset-0"
            style={{
              background: `linear-gradient(180deg, transparent 0%, rgba(242,140,40,${0.04 + 0.16 * rise}) 70%, rgba(242,140,40,${0.08 + 0.22 * rise}) 100%)`,
              transition: "background 1s linear",
            }}
            aria-hidden
          />
          <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMax slice" className="absolute inset-x-0 bottom-0 h-[42%] w-full" aria-hidden>
            <circle cx="600" cy={270 - 190 * rise} r="62" fill="#F2B24C" opacity={0.85} style={{ transition: "cy 1s linear" }} />
            <rect x="0" y="220" width="1200" height="180" fill="var(--c-surface)" />
            <path d="M0 220 H1200" stroke="var(--c-tide)" strokeWidth="4" opacity="0.6" />
            <path d="M0 262 Q 300 248 600 262 T 1200 262" fill="none" stroke="var(--c-tide)" strokeWidth="3" opacity="0.25" />
          </svg>

          <div className="absolute inset-x-0 top-0 bottom-[42%] flex flex-col items-center justify-center px-6 pt-6 text-center" aria-live="polite">
            {stage === "idle" && (
              <>
                <p className="font-display max-w-[30ch] text-[1.375rem] leading-snug md:text-[1.75rem]">Sit back. Picture yourself 10 years from now.</p>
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
                <p key={prompt} className="anim-fade font-display max-w-[26ch] text-[1.625rem] leading-snug md:text-[2.25rem]">
                  {prompt}
                </p>
                <p className="mt-4 text-[1rem] text-muted">Close your eyes if you like. Fill in the details.</p>
              </>
            )}
            {stage === "done" && (
              <>
                <p className="font-display text-[1.75rem] leading-tight md:text-[2.25rem]">That&rsquo;s who this is for.</p>
                <p className="mt-3 max-w-[44ch] text-muted">
                  When an urge hits, the Urge button brings that picture back with your own reasons, then gets you moving and onto your plan. It&rsquo;s on every screen.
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
