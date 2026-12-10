"use client";
/**
 * How it works: one step at a time beside a phone showing the real screen for it.
 * The steps advance on their own every few seconds until someone picks one; with reduced motion they don't.
 */
import { useEffect, useState } from "react";
import { withBase } from "@/lib/base";
import { useClientValue } from "@/lib/hooks";
import { TRACK_INFO } from "@/lib/plan";

const STEPS = [
  {
    title: "Answer a few questions",
    body: `About 8 minutes. Your answers set a plan of ${TRACK_INFO.light.weeks}, ${TRACK_INFO.standard.weeks}, or ${TRACK_INFO.intensive.weeks} weeks, shaped to when and why urges show up for you.`,
    img: "/landing/quiz.webp",
    alt: "An intake question with answers from Never to All the time",
  },
  {
    title: "One session a day",
    body: "Three minutes: a short lesson, a question, an exercise, and one thing to try today. Pick 10 or 20 minutes for extra practice. You build each skill while you're calm, so it's there when you need it.",
    img: "/landing/path.webp",
    alt: "The course path: Unit 1, The Lighthouse, with the first day ready to start",
  },
  {
    title: "Check in, morning and evening",
    body: "Thirty seconds each. After a couple of weeks you can see your own pattern: the times, places, and moods that matter.",
    img: "/landing/checkin.webp",
    alt: "The morning check-in asking how you're feeling",
  },
  {
    title: "Tap Urge when it hits",
    body: "On every screen, even offline. It walks you through the skills you've practiced, starting with getting up and moving.",
    img: "/landing/urge-move.webp",
    alt: "The urge tool: stand up, leave the room, with a 20-second timer",
  },
];

const AUTO_MS = 5000;

export function HowItWorks() {
  const [active, setActive] = useState(0);
  const [auto, setAuto] = useState(true);

  const still = useClientValue(
    () =>
      window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
      document.documentElement.dataset.motion !== "full",
    true,
  );
  const running = auto && !still;

  useEffect(() => {
    if (!running) return;
    const t = window.setTimeout(
      () => setActive((a) => (a + 1) % STEPS.length),
      AUTO_MS,
    );
    return () => window.clearTimeout(t);
  }, [active, running]);

  const step = STEPS[active];
  const pick = (i: number) => {
    setActive(i);
    setAuto(false);
  };

  return (
    <div className="grid items-center gap-8 md:grid-cols-[1fr_auto] md:gap-20">
      <div className="md:order-1" data-how>
        {/* Step picker: one segment per step; the current one fills while the steps advance. */}
        <div className="grid grid-cols-4 gap-2" role="group" aria-label="Steps">
          {STEPS.map((s, i) => {
            const on = i === active;
            return (
              <button
                key={s.title}
                type="button"
                aria-label={`Step ${i + 1}: ${s.title}`}
                aria-current={on ? "step" : undefined}
                onClick={() => pick(i)}
                className="group flex min-h-12 flex-col justify-end gap-2 text-left"
              >
                <span
                  className={`font-display text-[0.9375rem] tabular-nums ${on ? "text-tide-ink" : "text-muted group-hover:text-text"}`}
                >
                  0{i + 1}
                </span>
                <span
                  className="relative block h-1 overflow-hidden rounded-full bg-line"
                  aria-hidden
                >
                  {i < active && (
                    <span className="absolute inset-0 bg-tide/45" />
                  )}
                  {on &&
                    (running ? (
                      <span
                        key={active}
                        className="anim-step-timer absolute inset-y-0 left-0 bg-tide"
                        style={{ animationDuration: `${AUTO_MS}ms` }}
                      />
                    ) : (
                      <span className="absolute inset-0 bg-tide" />
                    ))}
                </span>
              </button>
            );
          })}
        </div>

        {/* Only the current step's text, then Back/Next. A minimum height keeps the page from jumping as steps change. */}
        <div className="mt-6 min-h-[16.5rem] md:min-h-[14rem]">
          <div aria-live="polite">
            <h3
              key={step.title}
              className="anim-fade-in text-[1.5rem] font-extrabold leading-tight md:text-[1.75rem]"
            >
              {step.title}
            </h3>
            <p
              key={`${step.title}-b`}
              className="anim-fade-in mt-2 max-w-[34rem] leading-relaxed text-muted"
            >
              {step.body}
            </p>
          </div>
          <div className="mt-5 flex gap-2">
            <button
              type="button"
              onClick={() => pick((active + STEPS.length - 1) % STEPS.length)}
              className="pressable flex min-h-11 items-center rounded-xl border-2 border-line bg-surface px-4 font-bold [--edge:var(--c-line)]"
            >
              Back
            </button>
            <button
              type="button"
              onClick={() => pick((active + 1) % STEPS.length)}
              className="pressable flex min-h-11 items-center rounded-xl border-2 border-line bg-surface px-4 font-bold [--edge:var(--c-line)]"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      <div className="mx-auto md:order-2">
        <div className="relative w-[230px] rounded-[42px] bg-[#14202b] p-[10px] shadow-[0_30px_60px_-25px_rgba(20,32,43,0.55)] sm:w-[280px]">
          <div className="relative aspect-[1/2] overflow-hidden rounded-[32px] bg-bg">
            {STEPS.map((s, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={s.img}
                src={withBase(s.img)}
                alt={i === active ? s.alt : ""}
                aria-hidden={i === active ? undefined : true}
                width={390}
                height={780}
                loading={i === 0 ? "eager" : "lazy"}
                className={`absolute inset-0 h-full w-full object-cover object-top transition-opacity duration-500 ${i === active ? "opacity-100" : "opacity-0"}`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
