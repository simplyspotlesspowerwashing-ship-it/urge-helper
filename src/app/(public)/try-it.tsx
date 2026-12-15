"use client";
/**
 * Try it here: 60 seconds picturing yourself 10 years from now (content/future.ts has the
 * evidence and why this replaced urge surfing). The section is a full-bleed photograph; Start
 * takes the whole screen (and real full screen where the browser allows it) for a slow reel of
 * public-domain landscape photographs, one per prompt, cross-fading with a slow drift. With
 * reduced motion the photos only cross-fade. Photos: public/try/CREDITS.md. Also sends the
 * anonymous landing view (only if the person opted in).
 */
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { LANDING } from "@content/landing";
import { FUTURE_PROMPTS, FUTURE_SECONDS } from "@content/future";
import { useClientValue } from "@/lib/hooks";
import { track } from "@/lib/actions";
import { withBase } from "@/lib/base";

const SECONDS = FUTURE_SECONDS;
const PROMPTS = FUTURE_PROMPTS;

/** A new photo every PHOTO_SECONDS, independent of the prompts; the last one stays for the end
 * screen. Credits are shown small, like a gallery caption. */
const PHOTO_SECONDS = 10;
const REEL = [
  {
    key: "wake",
    credit: "Sunrise on Yellowstone Lake · National Park Service",
  },
  {
    key: "people",
    credit: "Madison River, Yellowstone · National Park Service",
  },
  {
    key: "proud",
    credit: "Morning light on Grand Teton · National Park Service",
  },
  {
    key: "earth",
    credit: "Sunrise over the Atlantic from the Space Station · NASA",
  },
  {
    key: "summit",
    credit: "The Grand Teton at sunrise · National Park Service",
  },
  {
    key: "earthset",
    credit: "Earth setting behind the Moon, Artemis II · NASA",
  },
] as const;
const IDLE = {
  key: "night",
  credit: "Northern lights, Glacier National Park · National Park Service",
};

const src = (key: string, w: 1280 | 1920 | 2560) =>
  withBase(`/try/${key}-${w}.webp`);
const srcSet = (key: string) =>
  `${src(key, 1280)} 1280w, ${src(key, 1920)} 1920w, ${src(key, 2560)} 2560w`;

type Stage = "idle" | "running" | "done";

export function TryIt() {
  const [stage, setStage] = useState<Stage>("idle");
  const [elapsed, setElapsed] = useState(0);
  // Bumped on each start so the photos remount and their drift starts over.
  const [run, setRun] = useState(0);
  const started = useRef(0);
  const sectionRef = useRef<HTMLElement>(null);
  const [warm, setWarm] = useState(false);
  const still = useClientValue(
    () =>
      window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
      document.documentElement.dataset.motion !== "full",
    false,
  );

  useEffect(() => {
    track("landing_view", {}).catch(() => undefined);
  }, []);

  // Fetch the reel's photos once the section is near, so the first one is ready on Start.
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || warm) return;
    const io = new IntersectionObserver(
      (entries) => entries.some((e) => e.isIntersecting) && setWarm(true),
      { rootMargin: "600px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [warm]);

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

  const open = stage !== "idle";
  const close = useCallback(() => {
    setStage("idle");
    if (document.fullscreenElement)
      document.exitFullscreen().catch(() => undefined);
  }, []);

  // While open: no page scroll behind it, Escape closes.
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, close]);

  const start = () => {
    setRun((n) => n + 1);
    setElapsed(0);
    setStage("running");
    setWarm(true);
    // Real full screen where it's offered (not on iPhone); the overlay covers the window either way.
    const root = document.documentElement;
    if (
      !document.fullscreenElement &&
      root.requestFullscreen &&
      window.matchMedia("(min-width: 768px)").matches
    )
      root.requestFullscreen().catch(() => undefined);
  };

  const step = Math.min(
    PROMPTS.length - 1,
    Math.floor(elapsed / (SECONDS / PROMPTS.length)),
  );
  const shown =
    stage === "done"
      ? REEL.length - 1
      : Math.min(REEL.length - 1, Math.floor(elapsed / PHOTO_SECONDS));
  const prompt = PROMPTS[step];
  const left = Math.ceil(SECONDS - elapsed);

  return (
    <section
      ref={sectionRef}
      id="try"
      className="relative isolate flex min-h-[100svh] scroll-mt-[72px] items-end overflow-hidden bg-[#0b1118] text-white"
      aria-labelledby="try-h"
      data-try
    >
      <img
        src={src(IDLE.key, 1920)}
        srcSet={srcSet(IDLE.key)}
        sizes="(max-aspect-ratio: 3/2) 150vh, 100vw"
        alt=""
        loading="lazy"
        decoding="async"
        className="absolute inset-0 -z-10 h-full w-full object-cover"
      />
      <div
        className="absolute inset-0 -z-10 bg-gradient-to-t from-black/85 via-black/35 to-black/10"
        aria-hidden
      />

      <div className="mx-auto w-full max-w-6xl px-5 pt-32 pb-16 md:pb-24">
        <h2
          id="try-h"
          className="max-w-[16ch] text-[2.5rem] leading-[1.05] md:text-[4rem]"
        >
          See where you&rsquo;re headed.
        </h2>
        <p className="mt-4 max-w-[34rem] text-[1.0625rem] leading-relaxed text-white/85 md:text-[1.25rem]">
          An urge is all about right now. Picturing a good future in detail
          makes it weigh more against the moment. Take 60 seconds and try it.
        </p>
        <button
          type="button"
          onClick={start}
          data-event="try-start"
          className="pressable font-display mt-8 inline-flex min-h-14 items-center justify-center rounded-[var(--radius-btn)] bg-white px-10 text-[1.1875rem] font-extrabold text-[#0b1118] [--edge:#9aa7b2]"
        >
          Start the 60 seconds
        </button>
        <p className="mt-10 text-[0.75rem] text-white/55">{IDLE.credit}</p>
      </div>

      {/* Preload the reel quietly once the section is near. */}
      {warm && !open && (
        <div className="hidden" aria-hidden>
          {REEL.map((r) => (
            <img
              key={r.key}
              src={src(r.key, 1920)}
              srcSet={srcSet(r.key)}
              sizes="(max-aspect-ratio: 3/2) 150vh, 100vw"
              alt=""
              decoding="async"
            />
          ))}
        </div>
      )}

      {open &&
        createPortal(
          <div
            className="fixed inset-0 z-[70] bg-black text-white"
            role="dialog"
            aria-modal="true"
            aria-label="Picture 10 years from now"
            data-try-reel
          >
            {REEL.map((r, i) => (
              <div
                key={`${run}-${r.key}`}
                className="absolute inset-0 transition-opacity duration-[2000ms] ease-out"
                style={{ opacity: i === shown ? 1 : 0 }}
                aria-hidden
              >
                <img
                  src={src(r.key, 1920)}
                  srcSet={srcSet(r.key)}
                  sizes="(max-aspect-ratio: 3/2) 150vh, 100vw"
                  alt=""
                  decoding="async"
                  className={`h-full w-full object-cover ${still || i > shown ? "" : i % 2 ? "reel-drift-b" : "reel-drift-a"}`}
                />
              </div>
            ))}
            <div
              className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-black/30"
              aria-hidden
            />

            <button
              type="button"
              onClick={close}
              className="absolute top-4 right-4 z-10 min-h-12 rounded-full bg-white/15 px-5 font-semibold text-white ring-1 ring-white/30 backdrop-blur-sm md:top-6 md:right-6"
            >
              {stage === "done" ? "Close" : "Stop"}
            </button>

            <div
              className="absolute inset-x-0 bottom-0 z-10 mx-auto w-full max-w-6xl px-6 pb-10 md:px-10 md:pb-14"
              aria-live="polite"
            >
              {stage === "running" && (
                <>
                  <p
                    key={prompt}
                    className="anim-fade font-display max-w-[22ch] text-[2rem] leading-[1.15] [text-shadow:0_2px_24px_rgba(0,0,0,0.5)] md:text-[3.25rem]"
                  >
                    {prompt}
                  </p>
                  <p className="mt-4 text-[1rem] text-white/80">
                    Close your eyes if you like. Fill in the details.
                  </p>
                  <div className="mt-8 flex items-center gap-4">
                    <div className="h-1 flex-1 overflow-hidden rounded-full bg-white/20">
                      <div
                        className="h-full rounded-full bg-white transition-[width] duration-200 ease-linear"
                        style={{ width: `${(elapsed / SECONDS) * 100}%` }}
                      />
                    </div>
                    <span
                      className="w-12 text-right text-[0.9375rem] font-bold tabular-nums"
                      role="timer"
                      aria-label={`${left} seconds left`}
                    >
                      0:{String(left).padStart(2, "0")}
                    </span>
                  </div>
                </>
              )}
              {stage === "done" && (
                <>
                  <p className="font-display text-[2.25rem] leading-tight [text-shadow:0_2px_24px_rgba(0,0,0,0.5)] md:text-[3.5rem]">
                    That&rsquo;s who this is for.
                  </p>
                  <p className="mt-3 max-w-[40rem] text-[1.0625rem] leading-relaxed text-white/85">
                    When an urge hits, the Urge button brings that picture back
                    with your own reasons, then gets you moving and onto your
                    plan. It&rsquo;s on every screen.
                  </p>
                  <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2">
                    <Link
                      href="/onboarding"
                      data-event="start-try"
                      onClick={() =>
                        document.fullscreenElement &&
                        document.exitFullscreen().catch(() => undefined)
                      }
                      className="pressable font-display inline-flex min-h-14 items-center justify-center rounded-[var(--radius-btn)] bg-white px-10 text-[1.1875rem] font-extrabold text-[#0b1118] [--edge:#9aa7b2]"
                    >
                      {LANDING.start}
                    </Link>
                    <button
                      type="button"
                      onClick={start}
                      className="inline-flex min-h-12 items-center font-bold text-white underline underline-offset-4"
                    >
                      Do it again
                    </button>
                  </div>
                </>
              )}
              <p className="mt-6 text-right text-[0.75rem] text-white/55">
                {REEL[shown].credit}
              </p>
            </div>
          </div>,
          document.body,
        )}
    </section>
  );
}
