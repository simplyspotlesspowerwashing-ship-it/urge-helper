"use client";
/**
 * Landing hero, driven by scroll: it opens at night; as you scroll the lighthouse lamp comes on and
 * its glow fills the screen with warm colour and the beam sweeps up across the sky.
 * The scene sticks to the screen for the length of the section; three CSS variables carry progress:
 * --beam (0→1) carries progress.
 * With reduced motion the section is one screen tall and shows the lit state.
 */
import Link from "next/link";
import { useEffect, useRef, type CSSProperties } from "react";
import { LANDING } from "@content/landing";
import { LeafIcon } from "@/components/art";

const clamp = (v: number) => Math.max(0, Math.min(1, v));

const STARS: [number, number, number][] = [
  [6, 8, 2],
  [14, 22, 1.5],
  [22, 6, 2.5],
  [31, 16, 1.5],
  [38, 30, 2],
  [47, 9, 1.5],
  [55, 20, 2],
  [63, 5, 1.5],
  [70, 26, 2.5],
  [78, 12, 1.5],
  [86, 24, 2],
  [93, 7, 1.5],
  [10, 38, 1.5],
  [60, 36, 1.5],
  [27, 44, 1],
  [82, 40, 1],
];

export function DawnHero() {
  const section = useRef<HTMLElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLElement>(null);

  // The bar turns solid once the hero's bottom passes under it (also with reduced motion).
  useEffect(() => {
    const el = section.current;
    const b = bar.current;
    if (!el || !b) return;
    const check = () => {
      b.dataset.solid = el.getBoundingClientRect().bottom <= b.offsetHeight + 1 ? "1" : "0";
    };
    check();
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    return () => {
      window.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
    };
  }, []);

  useEffect(() => {
    const el = section.current;
    const sc = scene.current;
    if (!el || !sc) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches && document.documentElement.dataset.motion !== "full";
    const set = (p: number) => {
      sc.style.setProperty("--beam", String(clamp(p / 0.85)));
    };
    if (reduce) {
      el.dataset.still = "1";
      set(1);
      return;
    }
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const range = r.height - window.innerHeight;
      set(range > 0 ? -r.top / range : 0);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  const v = (name: string) => `var(--${name})`;
  return (
    <>
      {/* Top bar: fixed for the whole page; clear over the night sky, solid once the hero has scrolled away. */}
      <header
        ref={bar}
        className="group fixed inset-x-0 top-0 z-40 text-white transition-colors duration-300 data-[solid=1]:border-b data-[solid=1]:border-line data-[solid=1]:bg-bg/95 data-[solid=1]:text-text data-[solid=1]:backdrop-blur-md"
      >
        <div className="mx-auto flex h-[72px] max-w-6xl items-center justify-between px-5">
          <span className="font-display flex items-center gap-2 text-xl">
            <LeafIcon size={26} />
            Urge Helper
          </span>
          <nav className="flex items-center gap-1 sm:gap-2">
            <Link href="/science" className="flex min-h-12 items-center px-3 font-semibold opacity-90">
              Science
            </Link>
            <Link
              href="/onboarding"
              data-event="start-bar"
              className="pressable font-display flex min-h-11 items-center rounded-xl bg-tide px-4 font-extrabold text-on-tide [--edge:var(--c-tide-edge)]"
            >
              {LANDING.start}
            </Link>
          </nav>
        </div>
      </header>
    <section ref={section} className="relative h-[200svh] data-[still=1]:h-[100svh]" aria-label="Introduction">
      <div
        ref={scene}
        className="sticky top-0 h-[100svh] overflow-hidden text-white"
        style={{ "--beam": 0 } as CSSProperties}
      >
        {/* Night sky. */}
        <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, #070d14 0%, #111c28 45%, #1f3245 80%, #2a4157 100%)" }} />
        {/* Once the lamp is on the night lifts into colour: indigo up top, violet and coral near the sea. */}
        <div
          className="absolute inset-0"
          style={{
            opacity: v("beam"),
            background: "linear-gradient(180deg, #16254d 0%, #2d3a7a 35%, #6b4a8c 62%, #c46f7a 84%, #e79a72 100%)",
          }}
        />
        {/* Stars dim as the light comes up. */}
        <div className="absolute inset-0" style={{ opacity: `calc(1 - ${v("beam")} * 0.5)` }} aria-hidden>
          {STARS.map(([x, y, r]) => (
            <span key={`${x}-${y}`} className="absolute rounded-full bg-[#f6f4ef]" style={{ left: `${x}%`, top: `${y}%`, width: r * 2, height: r * 2, opacity: 0.85 }} />
          ))}
        </div>

        {/* Lighthouse on its rock, with the lamp and the sweeping beam. */}
        <div className="absolute right-[3%] bottom-[19%] h-[26vh] w-[8vh] md:right-[12%] md:h-[min(46vh,320px)] md:w-[min(14vh,96px)]" aria-hidden>
          {/* Glow centred on the lamp, big enough to wash the whole screen in warm light. */}
          <div
            className="absolute top-[9%] left-1/2 h-[320vmax] w-[320vmax] -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{
              opacity: v("beam"),
              background:
                "radial-gradient(circle, rgba(255,246,214,0.95) 0%, rgba(255,214,140,0.7) 3%, rgba(255,170,110,0.42) 9%, rgba(240,120,130,0.22) 18%, rgba(150,110,220,0.1) 30%, rgba(150,110,220,0) 45%)",
            }}
          />
          {/* Wide soft cone, then the bright beam inside it; both sweep up across the sky as you scroll. */}
          <div
            className="absolute top-[9%] left-1/2 h-[200vh] w-[240vw] origin-left"
            style={{
              transform: `translateY(-50%) rotate(calc(168deg + ${v("beam")} * 30deg))`,
              opacity: `calc(${v("beam")} * 0.75)`,
              clipPath: "polygon(0 50%, 100% 0, 100% 100%)",
              background: "linear-gradient(90deg, rgba(255,214,150,0.7), rgba(255,170,130,0.3) 40%, rgba(220,140,200,0) 80%)",
            }}
          />
          <div
            className="absolute top-[9%] left-1/2 h-[70vh] w-[240vw] origin-left"
            style={{
              transform: `translateY(-50%) rotate(calc(168deg + ${v("beam")} * 30deg))`,
              opacity: v("beam"),
              clipPath: "polygon(0 50%, 100% 0, 100% 100%)",
              background: "linear-gradient(90deg, rgba(255,250,225,1), rgba(255,226,160,0.55) 35%, rgba(255,200,150,0) 80%)",
            }}
          />
          <svg viewBox="0 0 100 330" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMax meet">
            <path d="M-40 330 q50 -46 110 -38 q50 8 70 38 Z" fill="#101b25" />
            <path d="M34 300 L41 58 H59 L66 300 Z" fill="#f2efe8" />
            <path d="M37 230 H63 L64 252 H36 Z M39 150 H61 L62 172 H38 Z" fill="#c8553d" />
            <rect x="36" y="30" width="28" height="30" rx="6" fill="#33302a" />
            <rect x="36" y="30" width="28" height="30" rx="6" fill="#f7c552" style={{ opacity: `calc(0.15 + ${v("beam")} * 0.85)` }} />
            <path d="M30 32 L50 10 L70 32 Z" fill="#c8553d" />
          </svg>
          <div className="absolute top-[9%] left-1/2 h-40 w-40 -translate-x-1/2 -translate-y-1/2 rounded-full" style={{ opacity: v("beam"), background: "radial-gradient(circle, rgba(255,255,240,1), rgba(255,231,168,0.6) 30%, rgba(255,231,168,0) 65%)" }} />
        </div>

        {/* Sea. */}
        <svg className="absolute inset-x-0 bottom-0 h-[22%] w-full" viewBox="0 0 1200 200" preserveAspectRatio="none" aria-hidden>
          <defs>
            <linearGradient id="dh-sea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#1f7d72" />
              <stop offset="1" stopColor="#0c3b37" />
            </linearGradient>
          </defs>
          <path d="M0 22 Q75 8 150 22 T300 22 T450 22 T600 22 T750 22 T900 22 T1050 22 T1200 22 V200 H0 Z" fill="#2f9a8b" opacity="0.7" />
          <path d="M0 36 Q100 20 200 36 T400 36 T600 36 T800 36 T1000 36 T1200 36 V200 H0 Z" fill="url(#dh-sea)" />
        </svg>
        {/* Header and text over the scene. */}
        <div className="relative mx-auto flex h-full max-w-6xl flex-col px-5">
          <div className="h-[72px]" aria-hidden />

          <div
            className="mt-[4vh] max-w-xl pr-[12%] md:mt-[10vh] md:pr-0"
            style={{ textShadow: "0 1px 2px rgba(10,15,40,0.45), 0 2px 18px rgba(10,15,40,0.55)" }}
          >
            <h1 className="text-[2rem] leading-[1.1] md:text-[3.25rem]">{LANDING.promise}</h1>
            <p className="mt-4 max-w-[32rem] text-[1.0625rem] text-white/85 md:text-[1.125rem]">{LANDING.sub}</p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href="/onboarding"
                data-event="start"
                className="pressable font-display inline-flex min-h-14 items-center justify-center rounded-[var(--radius-btn)] bg-tide px-10 text-[1.1875rem] font-extrabold text-on-tide [--edge:var(--c-tide-edge)]"
                style={{ textShadow: "none" }}
              >
                {LANDING.start}
              </Link>
              <a href="#how" className="inline-flex min-h-14 items-center justify-center rounded-[var(--radius-btn)] px-6 font-bold text-white">
                How it works
              </a>
            </div>
          </div>

          {/* Scroll hint, gone once the lamp is on. */}
          <p className="absolute inset-x-0 bottom-[6%] text-center text-[0.875rem] font-semibold text-white/80" style={{ opacity: `calc(1 - ${v("beam")} * 3)` }} aria-hidden>
            Scroll
            <span className="anim-bob mt-1 block text-lg">↓</span>
          </p>
        </div>
      </div>
    </section>
    </>
  );
}
