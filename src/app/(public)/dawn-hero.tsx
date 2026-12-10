"use client";
/**
 * Landing hero, driven by scroll: Fitz Henry Lane's "Boston Harbor" (public domain, see
 * public/hero/CREDITS.md) opens graded to night; as you scroll the same painting brightens into
 * its dawn colours while the stars fade and a warm glow rises at the horizon.
 * Two pre-graded copies are cross-faded (opacity and transform only, so it stays smooth on phones).
 * The scene sticks to the screen for the length of the section; --dawn (0→1) carries progress.
 * With reduced motion the section is one screen tall and shows the dawn state.
 */
import Link from "next/link";
import { useEffect, useRef, type CSSProperties } from "react";
import { LANDING } from "@content/landing";
import { LeafIcon } from "@/components/art";
import { withBase } from "@/lib/base";

/** Focal point: the bright horizon just left of centre, so a phone's tall crop keeps the light and the steamboat. */
const POS = "42% 62%";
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
        style={{ "--dawn": 0 } as CSSProperties}
      >
        {/* The painting: night copy underneath, dawn copy fading in over it, both easing out of a slow zoom. */}
        <div className="absolute inset-0" style={{ transform: `scale(calc(1.12 - ${v("dawn")} * 0.12))`, transformOrigin: "42% 62%" }} aria-hidden>
          {/* eslint-disable-next-line @next/next/no-img-element -- static export, no image optimizer */}
          <img
            src={withBase("/hero/dawn-night-1920.webp")}
            srcSet={`${withBase("/hero/dawn-night-960.webp")} 960w, ${withBase("/hero/dawn-night-1920.webp")} 1920w`}
            sizes={SIZES}
            alt=""
            className="absolute inset-0 h-full w-full object-cover"
            style={{ objectPosition: POS }}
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
        {/* Warm light rising at the horizon: strongest mid-scroll, settling as the day copy takes over. */}
        <div
          className="absolute inset-0 mix-blend-screen"
          style={{
            opacity: `calc(${v("dawn")} * (1.6 - ${v("dawn")}) * 0.55)`,
            background: "radial-gradient(ellipse 70% 38% at 42% 64%, rgba(255,196,120,0.75) 0%, rgba(255,150,110,0.32) 40%, rgba(255,150,110,0) 75%)",
          }}
          aria-hidden
        />
        {/* Stars, only while it is still night. */}
        <div className="absolute inset-x-0 top-0 h-[55%]" style={{ opacity: `calc(1 - ${v("dawn")} * 1.8)` }} aria-hidden>
          {STARS.map(([x, y, r]) => (
            <span key={`${x}-${y}`} className="absolute rounded-full bg-[#f6f4ef]" style={{ left: `${x}%`, top: `${y * 1.6}%`, width: r * 1.6, height: r * 1.6, opacity: 0.8 }} />
          ))}
        </div>
        {/* Shade behind the headline so it reads at every stage. */}
        <div
          className="absolute inset-0"
          style={{ opacity: `calc(1 - ${v("dawn")} * 0.3)`, background: "linear-gradient(180deg, rgba(8,14,28,0.62) 0%, rgba(8,14,28,0.38) 38%, rgba(8,14,28,0) 62%)" }}
          aria-hidden
        />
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
