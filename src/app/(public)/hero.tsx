"use client";
/**
 * Landing hero. Layout follows what the leading apps in this space use above the fold: a solid
 * brand-colour band, a short headline, one line of detail, one button, and the real app on phones
 * beside it (text first, phones below on small screens). Ours is deep tide teal with the real
 * screens in light mode, so it reads as the same product as the rest of the site.
 * No numbers or badges: there is nothing honest to show yet (SPEC.md "Landing page and marketing rules"),
 * and it is a web app, so the note under the button says how to keep it on a home screen.
 */
import Link from "next/link";
import { useEffect, useRef } from "react";
import { LANDING } from "@content/landing";
import { LeafIcon } from "@/components/art";
import { withBase } from "@/lib/base";
import { useJoin } from "./join";

/** A phone frame around a real screenshot (390×844 screens). */
function Phone({ src, alt, className = "", priority }: { src: string; alt: string; className?: string; priority?: boolean }) {
  return (
    <div className={`rounded-[2.4rem] bg-[#0b1618] p-[0.5rem] shadow-[0_40px_70px_-28px_rgba(3,20,18,0.85)] ring-1 ring-white/10 ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element -- static export, no image optimizer */}
      <img
        src={withBase(src)}
        alt={alt}
        width={585}
        height={1266}
        className="block aspect-[390/844] h-auto w-full rounded-[1.95rem] bg-[#f6f4ef]"
        fetchPriority={priority ? "high" : undefined}
        loading={priority ? undefined : "lazy"}
        draggable={false}
      />
    </div>
  );
}

export function Hero() {
  const section = useRef<HTMLElement>(null);
  const bar = useRef<HTMLElement>(null);
  const join = useJoin();

  // The bar is clear over the teal band, gets a glass backing while the band scrolls under it,
  // and turns solid once the band has gone.
  useEffect(() => {
    const el = section.current;
    const b = bar.current;
    if (!el || !b) return;
    const check = () => {
      const bottom = el.getBoundingClientRect().bottom;
      const solid = bottom <= b.offsetHeight + 1;
      b.dataset.solid = solid ? "1" : "0";
      b.dataset.over = !solid && window.scrollY > 4 ? "1" : "0";
    };
    check();
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    return () => {
      window.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
    };
  }, []);

  return (
    <>
      <header
        ref={bar}
        className="group fixed inset-x-0 top-0 z-40 text-white transition-colors duration-300 data-[over=1]:bg-[rgba(9,44,41,0.78)] data-[over=1]:backdrop-blur-md data-[solid=1]:border-b data-[solid=1]:border-line data-[solid=1]:bg-bg/95 data-[solid=1]:text-text data-[solid=1]:backdrop-blur-md"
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
              className="pressable font-display flex min-h-11 items-center whitespace-nowrap rounded-xl bg-white px-4 font-extrabold text-[#145a50] [--edge:#b9d8d1] group-data-[solid=1]:bg-tide group-data-[solid=1]:text-on-tide group-data-[solid=1]:[--edge:var(--c-tide-edge)]"
            >
              {LANDING.start}
            </Link>
          </nav>
        </div>
      </header>

      <section
        ref={section}
        className={`relative z-10 text-white ${join === "overlap" ? "overflow-x-clip" : "overflow-hidden"} ${join === "horizon" ? "rounded-b-[50%_4rem] md:rounded-b-[50%_7rem]" : ""}`}
        style={{ background: "linear-gradient(165deg, #0b302d 0%, #0f4842 48%, #17695d 100%)" }}
        aria-label="Introduction"
        data-join={join}
      >
        {/* Soft seam into the Try it photo (pairs with data-try-seam). */}
        {join !== "horizon" && (
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-b from-transparent to-[#0b1118] md:h-40"
            aria-hidden
            data-hero-seam
          />
        )}
        <div className="relative mx-auto grid max-w-6xl items-center gap-y-10 px-5 pt-[104px] md:min-h-[min(100svh,56rem)] md:grid-cols-[1.2fr_1fr] md:gap-x-10 md:pt-[72px]">
          <div className="md:py-16">
            <h1 className="anim-rise text-balance text-[clamp(2.25rem,10.2vw,2.75rem)] leading-[1.02] tracking-[-0.015em] md:text-[2.75rem] lg:text-[3.75rem] xl:text-[4.25rem]" style={{ animationDelay: "200ms" }}>
              {LANDING.promise}
            </h1>
            <p className="anim-rise mt-5 max-w-[30rem] text-[1.0625rem] leading-relaxed text-white/85 md:text-[1.25rem]" style={{ animationDelay: "320ms" }}>
              {LANDING.sub}
            </p>
            <div className="anim-rise mt-8 flex flex-wrap items-center gap-x-5 gap-y-3" style={{ animationDelay: "440ms" }} data-hero-cta>
              <Link
                href="/onboarding"
                data-event="start"
                className="pressable font-display inline-flex min-h-14 items-center justify-center rounded-[var(--radius-btn)] bg-[#f2c46d] px-10 text-[1.1875rem] font-extrabold text-[#1c2630] [--edge:#c08f38]"
              >
                {LANDING.start}
              </Link>
              <a href="#try" className="inline-flex min-h-12 items-center font-bold text-white underline-offset-4 hover:underline">
                Try it first
              </a>
            </div>
            <p className="anim-rise mt-5 flex items-start gap-2 text-[0.9375rem] text-white/75" style={{ animationDelay: "520ms" }}>
              <svg className="mt-[0.15rem] shrink-0" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <rect x="6" y="2" width="12" height="20" rx="2.5" />
                <path d="M11 18h2" />
              </svg>
              {LANDING.web}
            </p>
          </div>

          {/* The real app: the plan in front, the Me dashboard and the urge tool fanned behind. */}
          <div
            className={`anim-rise relative mx-auto w-full max-w-[25rem] md:max-w-[30rem] ${join === "overlap" ? "-mb-40 h-[34rem] sm:h-[38rem] md:-mb-72 md:h-[46rem] md:self-end" : "h-[26rem] sm:h-[30rem] md:h-[38rem]"}`}
            style={{
              animationDelay: "300ms",
              // fade and horizon: the phones dissolve before the edge instead of being cut by it.
              ...(join === "overlap" ? {} : { maskImage: "linear-gradient(to bottom, #000 62%, transparent 96%)", WebkitMaskImage: "linear-gradient(to bottom, #000 62%, transparent 96%)" }),
            }}
          >
            <Phone src="/landing/hero-me.webp" alt="" className="absolute top-14 left-0 w-[46%] -rotate-[9deg] md:top-20" />
            <Phone src="/landing/hero-urge.webp" alt="" className="absolute top-14 right-0 w-[46%] rotate-[9deg] md:top-20" />
            <Phone
              src="/landing/hero-learn.webp"
              alt="The Learn tab: your plan as a path of short daily levels"
              className="absolute top-0 left-1/2 w-[54%] -translate-x-1/2"
              priority
            />
          </div>
        </div>
      </section>
    </>
  );
}
