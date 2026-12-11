"use client";
/**
 * Landing hero, driven by scroll: Francis A. Silva's "Lighthouse at Sunset" (public domain, see
 * public/hero/CREDITS.md). It opens graded to night with the lamp lit; as you scroll the same
 * painting brightens into its sunrise colours, the stars and the lamp fade, and warm light rises
 * behind the lighthouse. At night the lamp's beam turns across the sky, flashing as it faces you,
 * under twinkling stars and the odd shooting star. Over it: the headline and a Get started button.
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

/** The beam's cone: a soft-edged wedge opening from the lamp (angles from straight up, so 90deg points along the beam), tilted a touch upward. */
const BEAM_MASK =
  "conic-gradient(from 0deg at 0% 50%, transparent 77deg, rgba(0,0,0,0.3) 82deg, rgba(0,0,0,0.85) 85.5deg, #000 87.5deg, rgba(0,0,0,0.85) 89.5deg, rgba(0,0,0,0.3) 93deg, transparent 98deg)";

const clamp = (v: number) => Math.max(0, Math.min(1, v));

/** Stars as [x%, y% of the sky band, size px, twinkle delay s]: a fixed scatter, so server and client match. */
const STARS: [number, number, number, number][] = Array.from({ length: 46 }, (_, i) => {
  const r = (n: number) => {
    const t = Math.sin(i * 12.9898 + n * 78.233) * 43758.5453;
    return t - Math.floor(t);
  };
  return [Math.round(r(1) * 1000) / 10, Math.round(r(2) * r(2) * 1000) / 10, 1 + Math.round(r(3) * 25) / 10, Math.round(r(4) * 32) / 10];
});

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

  // A hard fling down stops at the end of the picture (dawn fully up); the next scroll carries on.
  // One gesture = a touch, a run of wheel events with no pause over GAP_MS, or a scroll key. If a gesture
  // that began above the end would carry past it, the page is held at the end until that gesture is over.
  // Link jumps (How it works) and focus moves are not gestures, so they pass straight through.
  useEffect(() => {
    const el = section.current;
    if (!el || el.dataset.still === "1") return;
    const GAP_MS = 220;
    const root = document.documentElement;
    let from = Infinity; // scroll position when the current gesture began; Infinity = no gesture, never hold
    let lastWheel = 0;
    let held = false;
    let idle = 0;
    const end = () => el.offsetTop + el.offsetHeight - window.innerHeight;
    const jump = (y: number) => window.scrollTo({ top: y, behavior: "instant" });
    const release = () => {
      held = false;
      root.style.overflow = "";
    };
    const begin = () => {
      release();
      from = window.scrollY;
    };
    const onWheel = (e: WheelEvent) => {
      const now = performance.now();
      if (now - lastWheel > GAP_MS) begin();
      lastWheel = now;
      if (held) {
        // Trackpad momentum keeps sending wheel events: swallow them and keep holding until they stop.
        e.preventDefault();
        window.clearTimeout(idle);
        idle = window.setTimeout(release, 450);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (["ArrowDown", "PageDown", " ", "Spacebar"].includes(e.key)) begin();
      else from = Infinity;
    };
    const onClick = () => {
      from = Infinity;
    };
    const onScroll = () => {
      const e = end();
      if (held) {
        if (Math.abs(window.scrollY - e) > 1) jump(e);
      } else if (from < e - 1 && window.scrollY > e + 1) {
        held = true;
        jump(e);
        // Stops a touch fling's momentum; lifted at the next gesture or once scrolling goes quiet.
        root.style.overflow = "hidden";
      }
      window.clearTimeout(idle);
      if (held) idle = window.setTimeout(release, 450);
    };
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("touchstart", begin, { passive: true });
    window.addEventListener("keydown", onKey);
    window.addEventListener("click", onClick, true);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", begin);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("click", onClick, true);
      window.removeEventListener("scroll", onScroll);
      window.clearTimeout(idle);
      release();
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
          <span className="font-display flex items-center gap-2 whitespace-nowrap text-lg sm:text-xl">
            <LeafIcon size={26} />
            Urge Helper
          </span>
          <nav className="flex items-center gap-1 sm:gap-2">
            <Link href="/science" className="flex min-h-12 items-center px-2 font-semibold opacity-90 sm:px-3">
              Science
            </Link>
            <Link
              href="/onboarding"
              data-event="start-bar"
              className="pressable font-display flex min-h-11 items-center whitespace-nowrap rounded-xl bg-tide px-4 font-extrabold text-on-tide [--edge:var(--c-tide-edge)]"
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
        {/* The lamp and its turning beam: lit at night, fading as the sun comes up. */}
        <div className="pointer-events-none absolute inset-0" style={{ opacity: `calc(1 - ${v("dawn")} * 1.15)` }} aria-hidden>
          {/* The beam: a long cone from the lamp, swept by scaleX (see .anim-beam). */}
          <div className="absolute" style={{ left: `${LAMP.x}%`, top: `${LAMP.y}%` }}>
            <div
              className="anim-beam absolute top-0 left-0 h-[40vmax] w-[115vmax] origin-left -translate-y-1/2 mix-blend-screen"
              style={{ background: "linear-gradient(90deg, rgba(255,242,205,0.95) 0%, rgba(255,232,180,0.55) 10%, rgba(255,224,168,0.28) 40%, rgba(255,222,165,0.1) 70%, rgba(255,222,165,0) 96%)", maskImage: BEAM_MASK, WebkitMaskImage: BEAM_MASK }}
            />
          </div>
          {/* Flash as the beam faces you. */}
          <div
            className="anim-beam-flash absolute h-[60vmin] w-[60vmin] -translate-x-1/2 -translate-y-1/2 rounded-full mix-blend-screen"
            style={{ left: `${LAMP.x}%`, top: `${LAMP.y}%`, background: "radial-gradient(circle, rgba(255,246,215,0.95) 0%, rgba(255,226,160,0.45) 14%, rgba(255,210,140,0.12) 38%, rgba(255,210,140,0) 65%)" }}
          />
          <div
            className="absolute h-[34vmin] w-[34vmin] -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{ left: `${LAMP.x}%`, top: `${LAMP.y}%`, background: "radial-gradient(circle, rgba(255,232,170,0.5) 0%, rgba(255,210,130,0.18) 24%, rgba(255,200,120,0) 60%)" }}
          />
          <div
            className="absolute h-[2.2vmin] w-[2.2vmin] -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{ left: `${LAMP.x}%`, top: `${LAMP.y}%`, background: "radial-gradient(circle, #fffbe8 0%, rgba(255,236,180,0.9) 35%, rgba(255,236,180,0) 70%)" }}
          />
        </div>
        {/* Stars, only while it is still night. */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[55%]" style={{ opacity: `calc(1 - ${v("dawn")} * 1.8)` }} aria-hidden>
          {STARS.map(([x, y, r, d]) => (
            <span
              key={`${x}-${y}`}
              className="anim-twinkle absolute rounded-full bg-[#f6f4ef]"
              style={{ left: `${x}%`, top: `${y}%`, width: r * 1.5, height: r * 1.5, animationDelay: `${d}s`, boxShadow: r > 2.6 ? "0 0 6px rgba(255,255,255,0.8)" : undefined }}
            />
          ))}
          {/* A shooting star now and then. */}
          <span className="anim-shoot absolute top-[14%] right-[12%] h-[2px] w-[14vw] origin-right rounded-full" style={{ background: "linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,0.95))", animationDelay: "3s" }} />
        </div>
        {/* Shade behind the headline so it reads at every stage. */}
        <div
          className="absolute inset-0"
          style={{ opacity: `calc(1 - ${v("dawn")} * 0.3)`, background: "linear-gradient(180deg, rgba(8,14,28,0.55) 0%, rgba(8,14,28,0.3) 40%, rgba(8,14,28,0) 65%)" }}
          aria-hidden
        />
        {/* Phones: a little shade under the bottom text. */}
        <div className="absolute inset-x-0 bottom-0 h-[40%] md:hidden" style={{ background: "linear-gradient(0deg, rgba(8,14,28,0.6) 0%, rgba(8,14,28,0) 100%)" }} aria-hidden />
        {/* Header and text over the scene. */}
        <div className="relative mx-auto flex h-full max-w-6xl flex-col px-5">
          <div className="h-[72px]" aria-hidden />

          {/* Phones: headline at the top, the rest at the bottom, so the lighthouse and its beam sit clear in between.
              Wide screens: one block, top left. */}
          <div
            className="mt-[3vh] flex flex-1 flex-col pb-[7vh] md:mt-[10vh] md:max-w-[44rem] md:flex-none md:pb-0"
            style={{ textShadow: "0 1px 2px rgba(10,15,40,0.45), 0 2px 18px rgba(10,15,40,0.55)" }}
          >
            <p className="anim-rise inline-flex self-start rounded-full border border-white/30 bg-white/10 px-3 py-1 text-[0.75rem] font-bold tracking-[0.12em] uppercase backdrop-blur-sm" style={{ textShadow: "none", animationDelay: "150ms" }}>
              {LANDING.eyebrow}
            </p>
            <h1 className="anim-rise mt-4 text-[2.375rem] leading-[1.03] tracking-[-0.01em] md:text-[4.25rem]" style={{ animationDelay: "350ms" }}>
              {LANDING.promise}
            </h1>
            <div className="mt-auto md:mt-0">
              <p className="anim-rise mt-4 max-w-[32rem] text-[1.0625rem] text-white/90 md:text-[1.25rem]" style={{ animationDelay: "650ms" }}>
                {LANDING.sub}
              </p>
              {/* One clear start, and a way to look first. */}
              <div className="anim-rise mt-6 flex flex-wrap items-center gap-3 md:mt-7" style={{ animationDelay: "900ms" }} data-hero-cta>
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
          </div>

          {/* Scroll hint, gone once the light starts to come up. */}
          <p className="absolute inset-x-0 bottom-[6%] hidden text-center text-[0.875rem] font-semibold text-white/80 md:block" style={{ opacity: `calc(1 - ${v("dawn")} * 3)` }} aria-hidden>
            Scroll
            <span className="anim-bob mt-1 block text-lg">↓</span>
          </p>
        </div>
      </div>
    </section>
    </>
  );
}
