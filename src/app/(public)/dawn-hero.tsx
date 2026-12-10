"use client";
/**
 * Landing hero, driven by scroll: Francis A. Silva's "Lighthouse at Sunset" (public domain, see
 * public/hero/CREDITS.md). It opens graded to night with the lamp lit; as you scroll the same
 * painting brightens into its sunrise colours, the stars and the lamp fade, and warm light rises
 * behind the lighthouse. Over it: the first onboarding question (goal), and on wide screens three
 * floating cards showing what the app does.
 * Two pre-graded copies are cross-faded (opacity and transform only, so it stays smooth on phones).
 * The crop is anchored on the lamp (LAMP), so the glow layers sit on it at every screen shape:
 * with object-fit: cover, the image point at object-position x% y% lands at x% y% of the box.
 * The scene sticks to the screen for the length of the section; --dawn (0→1) carries progress.
 * With reduced motion the section is one screen tall and shows the dawn state.
 */
import Link from "next/link";
import { useEffect, useRef, type CSSProperties } from "react";
import { LANDING } from "@content/landing";
import { LeafIcon } from "@/components/art";
import { withBase } from "@/lib/base";

/** The lamp, as a share of the trimmed painting's width and height. Also the crop's focal point. */
const LAMP = { x: 51.3, y: 57.6 };
const POS = `${LAMP.x}% ${LAMP.y}%`;
/** On tall screens the painting is cropped to the height, so it needs far more pixels than the width suggests. */
const SIZES = "(max-aspect-ratio: 1/1) 175vh, 100vw";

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
      const bottom = el.getBoundingClientRect().bottom;
      const solid = bottom <= b.offsetHeight + 1;
      b.dataset.solid = solid ? "1" : "0";
      // While the painting scrolls up under it, the bar gets a dark glass backing so the text never collides.
      b.dataset.over = !solid && bottom < window.innerHeight - 4 ? "1" : "0";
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
      sc.style.setProperty("--dawn", String(clamp(p / 0.85)));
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
        className="group fixed inset-x-0 top-0 z-40 text-white transition-colors duration-300 data-[solid=1]:border-b data-[solid=1]:border-line data-[solid=1]:bg-bg/95 data-[solid=1]:text-text data-[solid=1]:backdrop-blur-md data-[over=1]:bg-[rgba(10,18,34,0.55)] data-[over=1]:backdrop-blur-md"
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
        style={{ "--dawn": 0 } as CSSProperties}
      >
        {/* The painting: night copy underneath, dawn copy fading in over it, both easing out of a slow zoom. */}
        <div className="absolute inset-0" style={{ transform: `scale(calc(1.12 - ${v("dawn")} * 0.12))`, transformOrigin: POS }} aria-hidden>
          {/* eslint-disable-next-line @next/next/no-img-element -- static export, no image optimizer */}
          <img
            src={withBase("/hero/dawn-night-1920.webp")}
            srcSet={`${withBase("/hero/dawn-night-960.webp")} 960w, ${withBase("/hero/dawn-night-1920.webp")} 1920w`}
            sizes={SIZES}
            alt=""
            className="absolute inset-0 h-full w-full object-cover"
            style={{ objectPosition: POS, filter: "brightness(1.45) saturate(1.15)" }}
            fetchPriority="high"
            draggable={false}
          />
          {/* eslint-disable-next-line @next/next/no-img-element -- static export, no image optimizer */}
          <img
            src={withBase("/hero/dawn-day-2560.webp")}
            srcSet={`${withBase("/hero/dawn-day-1280.webp")} 1280w, ${withBase("/hero/dawn-day-2560.webp")} 2560w`}
            sizes={SIZES}
            alt=""
            className="absolute inset-0 h-full w-full object-cover"
            style={{ objectPosition: POS, opacity: v("dawn") }}
            draggable={false}
          />
        </div>
        {/* Warm light rising behind the lighthouse: strongest mid-scroll, settling as the day copy takes over. */}
        <div
          className="absolute inset-0 mix-blend-screen"
          style={{
            opacity: `calc(${v("dawn")} * (1.6 - ${v("dawn")}) * 0.5)`,
            background: `radial-gradient(ellipse 80% 34% at ${LAMP.x}% ${LAMP.y + 3}%, rgba(255,190,110,0.75) 0%, rgba(255,140,100,0.3) 40%, rgba(255,140,100,0) 75%)`,
          }}
          aria-hidden
        />
        {/* The lamp: lit at night, fading as the sun comes up. A soft halo and a small bright core. */}
        <div className="absolute inset-0" style={{ opacity: `calc(1 - ${v("dawn")} * 1.15)` }} aria-hidden>
          <div
            className="anim-lamp absolute h-[46vmin] w-[46vmin] -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{ left: `${LAMP.x}%`, top: `${LAMP.y}%`, background: "radial-gradient(circle, rgba(255,232,170,0.55) 0%, rgba(255,210,130,0.22) 22%, rgba(255,200,120,0.07) 45%, rgba(255,200,120,0) 70%)" }}
          />
          <div
            className="absolute h-[2.2vmin] w-[2.2vmin] -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{ left: `${LAMP.x}%`, top: `${LAMP.y}%`, background: "radial-gradient(circle, #fffbe8 0%, rgba(255,236,180,0.9) 35%, rgba(255,236,180,0) 70%)" }}
          />
        </div>
        {/* Stars, only while it is still night. */}
        <div className="absolute inset-x-0 top-0 h-[55%]" style={{ opacity: `calc(1 - ${v("dawn")} * 1.8)` }} aria-hidden>
          {STARS.map(([x, y, r]) => (
            <span key={`${x}-${y}`} className="absolute rounded-full bg-[#f6f4ef]" style={{ left: `${x}%`, top: `${y * 1.6}%`, width: r * 1.6, height: r * 1.6, opacity: 0.8 }} />
          ))}
        </div>
        {/* Shade behind the headline so it reads at every stage. */}
        <div
          className="absolute inset-0"
          style={{ opacity: `calc(1 - ${v("dawn")} * 0.3)`, background: "linear-gradient(180deg, rgba(8,14,28,0.55) 0%, rgba(8,14,28,0.3) 40%, rgba(8,14,28,0) 65%)" }}
          aria-hidden
        />
        {/* Header and text over the scene. */}
        <div className="relative mx-auto flex h-full max-w-6xl flex-col px-5">
          <div className="h-[72px]" aria-hidden />

          <div className="mt-[3vh] grid items-start gap-8 md:mt-[8vh] md:grid-cols-[1.15fr_1fr]">
            <div style={{ textShadow: "0 1px 2px rgba(10,15,40,0.45), 0 2px 18px rgba(10,15,40,0.55)" }}>
              <p className="inline-flex rounded-full border border-white/30 bg-white/10 px-3 py-1 text-[0.75rem] font-bold tracking-[0.12em] uppercase backdrop-blur-sm" style={{ textShadow: "none" }}>
                {LANDING.eyebrow}
              </p>
              <h1 className="mt-4 text-[2.25rem] leading-[1.05] md:text-[3.75rem]">{LANDING.promise}</h1>
              <p className="mt-4 max-w-[32rem] text-[1.0625rem] text-white/90 md:text-[1.25rem]">{LANDING.sub}</p>

              {/* The first question, right here: one tap starts the plan with the goal filled in. */}
              <div className="mt-6 max-w-[30rem] rounded-2xl border border-white/20 bg-[rgba(10,18,34,0.55)] p-4 backdrop-blur-md" style={{ textShadow: "none" }} data-hero-quiz>
                <p className="text-[0.8125rem] font-semibold text-white/75">Question 1 · about 8 minutes to your plan</p>
                <p className="font-display mt-1 text-[1.25rem]">What do you want to do?</p>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <Link
                    href="/onboarding?goal=quit"
                    data-event="start"
                    className="pressable font-display flex min-h-14 items-center justify-center rounded-[var(--radius-btn)] bg-tide px-4 text-[1.125rem] font-extrabold text-on-tide [--edge:var(--c-tide-edge)]"
                  >
                    Quit
                  </Link>
                  <Link
                    href="/onboarding?goal=cutback"
                    data-event="start-cutback"
                    className="pressable font-display flex min-h-14 items-center justify-center rounded-[var(--radius-btn)] bg-white px-4 text-[1.125rem] font-extrabold text-[#12322e] [--edge:rgba(255,255,255,0.45)]"
                  >
                    Cut back
                  </Link>
                </div>
                <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/15" aria-hidden>
                  <div className="h-full w-[8%] rounded-full bg-tide" />
                </div>
              </div>
              <a href="#how" className="mt-3 inline-flex min-h-12 items-center font-bold text-white/90 underline-offset-4 hover:underline">
                See how it works
              </a>
            </div>

            {/* What's inside, as the app shows it: three cards floating over the painting. */}
            <ul className="relative hidden h-[22rem] md:block" aria-label="What's inside">
              <FloatCard className="top-4 right-10" delay={0} icon="sun" title="Morning check-in" body="3 questions · 30 seconds" tag="Done" />
              <FloatCard className="top-[8.5rem] right-0" delay={1.2} icon="wave" title="Urge ridden out" body="Strength 8 → 3 in 4 minutes" />
              <FloatCard className="top-[15.5rem] right-16" delay={2.4} icon="ring" title="12 clean days" body="They add up and never reset" />
            </ul>
          </div>

          {/* Scroll hint, gone once the light starts to come up. */}
          <p className="absolute inset-x-0 bottom-[6%] text-center text-[0.875rem] font-semibold text-white/80" style={{ opacity: `calc(1 - ${v("dawn")} * 3)` }} aria-hidden>
            Scroll
            <span className="anim-bob mt-1 block text-lg">↓</span>
          </p>
        </div>
      </div>
    </section>
    </>
  );
}

/** A small app card over the painting, drifting gently. */
function FloatCard({ className, delay, icon, title, body, tag }: { className: string; delay: number; icon: "sun" | "wave" | "ring"; title: string; body: string; tag?: string }) {
  return (
    <li className={`anim-float absolute w-[19rem] rounded-2xl bg-white/95 p-3.5 text-[#18232b] shadow-[0_18px_40px_-18px_rgba(0,0,0,0.6)] ${className}`} style={{ animationDelay: `${delay}s` }}>
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl" style={{ background: icon === "sun" ? "#FBEBC8" : icon === "wave" ? "#D5F0EB" : "#E3EAF2" }} aria-hidden>
          {icon === "sun" && (
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="#C98A1E"><circle cx="12" cy="12" r="5" /><g stroke="#C98A1E" strokeWidth="2" strokeLinecap="round"><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></g></svg>
          )}
          {icon === "wave" && (
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="#1F8A7A" strokeWidth="2.2" strokeLinecap="round"><path d="M2 10c2.5-3 5-3 7.5 0s5 3 7.5 0 3.5-2 5-1" /><path d="M2 16c2.5-3 5-3 7.5 0s5 3 7.5 0 3.5-2 5-1" /></svg>
          )}
          {icon === "ring" && (
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" strokeWidth="3"><circle cx="12" cy="12" r="8.5" stroke="#C9D6E2" /><path d="M12 3.5a8.5 8.5 0 0 1 8.2 6.3" stroke="#1F8A7A" strokeLinecap="round" /></svg>
          )}
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-bold leading-tight whitespace-nowrap">{title}</p>
          <p className="text-[0.8125rem] text-[#5b6770]">{body}</p>
        </div>
        {tag && <span className="rounded-full bg-[#D5F0EB] px-2 py-0.5 text-[0.75rem] font-bold text-[#17695F]">{tag}</span>}
      </div>
    </li>
  );
}
