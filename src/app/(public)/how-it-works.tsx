"use client";
/**
 * How it works: the phone shows the real screen for one step, with its caption underneath.
 * It runs on its own while on screen (no skipping); with reduced motion, all four steps are listed.
 */
import { useEffect, useRef, useState } from "react";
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
  const [inView, setInView] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  // Reduced motion: no slideshow, all four steps are listed instead.
  const still = useClientValue(
    () =>
      window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
      document.documentElement.dataset.motion !== "full",
    true,
  );

  // Only advance while the section is on screen, so people arrive at step 1.
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const running = inView && !still;
  useEffect(() => {
    if (!running) return;
    const t = window.setTimeout(() => setActive((a) => (a + 1) % STEPS.length), AUTO_MS);
    return () => window.clearTimeout(t);
  }, [active, running]);

  const step = STEPS[active];

  return (
    <div ref={box} className="mx-auto flex max-w-[34rem] flex-col items-center" data-how>
      <div className="relative w-[200px] rounded-[38px] bg-[#14202b] p-[9px] shadow-[0_30px_60px_-25px_rgba(20,32,43,0.55)] sm:w-[260px] sm:rounded-[42px] sm:p-[10px]">
        <div className="relative aspect-[1/2] overflow-hidden rounded-[29px] bg-bg sm:rounded-[32px]">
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

      {still ? (
        <ol className="mt-8 w-full space-y-5">
          {STEPS.map((s, i) => (
            <li key={s.title} className="flex gap-4">
              <span className="font-display text-[0.9375rem] tabular-nums text-tide-ink">0{i + 1}</span>
              <span>
                <span className="block text-[1.25rem] font-extrabold">{s.title}</span>
                <span className="mt-1 block leading-relaxed text-muted">{s.body}</span>
              </span>
            </li>
          ))}
        </ol>
      ) : (
        <>
          {/* Progress: one segment per step, the current one filling. Not buttons: the slideshow runs on its own. */}
          <div className="mt-7 grid w-full grid-cols-4 gap-2" aria-hidden>
            {STEPS.map((s, i) => (
              <span key={s.title} className="relative block h-1 overflow-hidden rounded-full bg-line">
                {i < active && <span className="absolute inset-0 bg-tide/45" />}
                {i === active && (running ? <span key={active} className="anim-step-timer absolute inset-y-0 left-0 bg-tide" style={{ animationDuration: `${AUTO_MS}ms` }} /> : <span className="absolute inset-0 w-[4%] bg-tide" />)}
              </span>
            ))}
          </div>
          {/* Caption under the screen. A minimum height keeps the page from jumping as steps change. */}
          <div className="mt-5 min-h-[12.5rem] w-full text-center md:min-h-[9rem]" aria-live="polite">
            <p className="font-display text-[0.9375rem] tabular-nums text-tide-ink">
              Step {active + 1} of {STEPS.length}
            </p>
            <h3 key={step.title} className="anim-fade-in mt-1 text-[1.375rem] font-extrabold leading-tight md:text-[1.5rem]">{step.title}</h3>
            <p key={`${step.title}-b`} className="anim-fade-in mt-2 leading-relaxed text-muted">{step.body}</p>
          </div>
        </>
      )}
    </div>
  );
}
