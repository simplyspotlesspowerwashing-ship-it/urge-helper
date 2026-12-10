"use client";
/**
 * How it works: four steps beside a phone showing the real screen for each.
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
    body: "A three-minute core: a short lesson, a question, an exercise, and one thing to try today. Choose 10 or 20 minutes and practice blocks follow: urge surfing, if-then plans, thought records, recall from earlier days. You practice each skill while you're calm, so it's there when you need it.",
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

  const still = useClientValue(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches && document.documentElement.dataset.motion !== "full", true);
  const running = auto && !still;

  useEffect(() => {
    if (!running) return;
    const t = window.setTimeout(() => setActive((a) => (a + 1) % STEPS.length), AUTO_MS);
    return () => window.clearTimeout(t);
  }, [active, running]);

  return (
    <div className="grid items-center gap-10 md:grid-cols-[1fr_auto] md:gap-20">
      <ol className="order-2 space-y-2 md:order-1">
        {STEPS.map((s, i) => {
          const on = i === active;
          return (
            <li key={s.title}>
              <button
                type="button"
                aria-current={on ? "step" : undefined}
                onClick={() => {
                  setActive(i);
                  setAuto(false);
                }}
                className={`relative w-full overflow-hidden rounded-2xl px-5 py-4 text-left transition-colors ${on ? "bg-surface shadow-[0_1px_0_var(--c-line),0_8px_24px_-12px_rgba(20,32,43,0.25)]" : "hover:bg-surface/60"}`}
              >
                <span className="flex items-baseline gap-4">
                  <span className={`font-display text-[0.9375rem] tabular-nums ${on ? "text-tide-ink" : "text-muted"}`}>0{i + 1}</span>
                  <span>
                    <span className={`block text-[1.25rem] font-extrabold ${on ? "" : "text-text/70"}`}>{s.title}</span>
                    <span className={`grid transition-[grid-template-rows] duration-300 ${on ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                      <span className="overflow-hidden">
                        <span className="block pt-1.5 leading-relaxed text-muted">{s.body}</span>
                      </span>
                    </span>
                  </span>
                </span>
                {/* Timer line while the steps advance on their own. */}
                {on && running && <span key={active} className="anim-step-timer absolute bottom-0 left-0 h-[3px] bg-tide" style={{ animationDuration: `${AUTO_MS}ms` }} aria-hidden />}
              </button>
            </li>
          );
        })}
      </ol>

      <div className="order-1 mx-auto md:order-2">
        <div className="relative w-[250px] rounded-[42px] bg-[#14202b] p-[10px] shadow-[0_30px_60px_-25px_rgba(20,32,43,0.55)] sm:w-[280px]">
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
