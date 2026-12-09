import Link from "next/link";
import type { ReactNode } from "react";
import { LANDING } from "@content/landing";
import { DawnHero } from "./dawn-hero";
import { ChartArt, HarbourArt, NightBand, PhoneArt, SwellArt } from "./landing-art";
import { LandingClient } from "./landing-client";

const cta =
  "pressable font-display inline-flex min-h-14 items-center justify-center rounded-[var(--radius-btn)] bg-tide px-10 text-[1.1875rem] font-extrabold text-on-tide [--edge:var(--c-tide-edge)]";

const eyebrow = "text-[0.8125rem] font-extrabold tracking-[0.12em] text-tide-ink uppercase";

export default function Landing() {
  return (
    <div className="min-h-dvh bg-bg text-text">
      <main id="main">
        <DawnHero />

        <LandingClient />

        {/* How it works: three rows, text beside a picture. */}
        <section id="how" className="scroll-mt-[72px] py-20 md:py-28" aria-labelledby="how-h">
          <div className="mx-auto max-w-6xl px-5">
            <p className={eyebrow}>How it works</p>
            <h2 id="how-h" className="mt-2 max-w-[22ch] text-[2rem] leading-tight md:text-[2.5rem]">
              A few minutes a day, and a plan for the hard moments.
            </h2>
            <ol className="mt-14 space-y-16 md:space-y-24">
              <Row n={1} title={LANDING.steps[0].title} body={LANDING.steps[0].body} art={<ChartArt />} />
              <Row n={2} title={LANDING.steps[1].title} body={LANDING.steps[1].body} art={<HarbourArt />} flip />
              <Row n={3} title={LANDING.steps[2].title} body={LANDING.steps[2].body} art={<SwellArt />} />
            </ol>
          </div>
        </section>

        {/* Slips: one line, set as a quote. */}
        <section className="border-y border-line bg-surface">
          <blockquote className="font-display mx-auto max-w-4xl px-5 py-16 text-center text-[1.5rem] leading-snug md:py-20 md:text-[2rem]">{LANDING.slips}</blockquote>
        </section>

        {/* Science: three short facts, divided by rules. */}
        <section className="mx-auto max-w-6xl px-5 py-20 md:py-28" aria-labelledby="sci">
          <p className={eyebrow}>The methods</p>
          <h2 id="sci" className="mt-2 max-w-[24ch] text-[2rem] leading-tight md:text-[2.5rem]">
            Taken from programs that have been tested, not invented here.
          </h2>
          <div className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
            <Fact big="6 units" title="The best-tested online program">
              The structure follows Hands-off, the online program for problematic porn use with the strongest trial result. Most people in that trial stopped early, so this adds short daily
              levels, reminders, and progress you can see.
            </Fact>
            <Fact big="94 studies" title="If-then plans">
              Deciding ahead &ldquo;if this happens, then I&rsquo;ll do that&rdquo; has a medium-to-large effect across 94 studies. The course helps you write yours.
            </Fact>
            <Fact big="CBT" title="Skills you practise while calm">
              Chain analysis, urge surfing, and values work from CBT, mindfulness, and ACT. You practise each one before you need it.
            </Fact>
          </div>
          <p className="mt-12">
            <Link href="/science" className="inline-flex min-h-12 items-center font-semibold text-tide-ink underline underline-offset-4">
              {LANDING.scienceLink}: every method and every source
            </Link>
          </p>
        </section>

        {/* Privacy: the phone picture beside a plain list. */}
        <section className="bg-surface py-20 md:py-28" aria-labelledby="privacy">
          <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 md:grid-cols-[2fr_3fr]">
            <div className="mx-auto h-[300px] w-full max-w-[260px] md:h-[400px] md:max-w-[320px]">
              <PhoneArt />
            </div>
            <div>
              <p className={eyebrow}>Privacy</p>
              <h2 id="privacy" className="mt-2 text-[2rem] leading-tight md:text-[2.5rem]">
                It stays on your phone.
              </h2>
              <dl className="mt-8 divide-y divide-line border-y border-line">
                <Point title="No account">No email, no phone number, no sign-up.</Point>
                <Point title="Nothing uploaded">Everything you enter is stored on this device.</Point>
                <Point title="Discreet">On your home screen it&rsquo;s just &ldquo;Helper&rdquo; with a leaf.</Point>
                <Point title="Yours to delete">Export or erase everything in two taps. No ads, no trackers.</Point>
              </dl>
            </div>
          </div>
        </section>

        {/* Final call, back at night with the lighthouse. */}
        <section className="relative overflow-hidden text-white">
          <NightBand />
          <div className="relative mx-auto max-w-6xl px-5 pt-20 pb-60 md:pb-64">
            <h2 className="max-w-[18ch] text-[2rem] leading-tight md:text-[2.5rem]">Start with a few questions.</h2>
            <p className="mt-3 max-w-[32rem] text-white/80">About 8 minutes. You get a plan of 4, 6, or 10 weeks that fits your pattern.</p>
            <Link href="/onboarding" className={`${cta} mt-7`}>
              {LANDING.start}
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-wrap gap-x-6 gap-y-2 px-5 py-6 text-[0.875rem] text-muted">
          <Link href="/science" className="underline underline-offset-4">
            Science
          </Link>
          <Link href="/help" className="underline underline-offset-4">
            Help and crisis lines
          </Link>
          <span>Works offline. No cookies. No trackers.</span>
        </div>
        <div className="mx-auto max-w-6xl px-5 pb-8 text-[0.8125rem] text-muted">
          <p className="max-w-[40rem]">{LANDING.notTherapy}</p>
        </div>
      </footer>
    </div>
  );
}

function Row({ n, title, body, art, flip }: { n: number; title: string; body: string; art: ReactNode; flip?: boolean }) {
  return (
    <li className="grid items-center gap-8 md:grid-cols-2 md:gap-16">
      <div className={`aspect-[3/2] overflow-hidden rounded-2xl ${flip ? "md:order-2" : ""}`}>{art}</div>
      <div className="max-w-[30rem]">
        <p className="font-display text-[0.9375rem] text-tide-ink tabular-nums">0{n}</p>
        <h3 className="mt-2 text-[1.625rem] leading-tight md:text-[2rem]">{title}</h3>
        <p className="mt-3 text-[1.0625rem] leading-relaxed text-muted">{body}</p>
      </div>
    </li>
  );
}

function Fact({ big, title, children }: { big: string; title: string; children: ReactNode }) {
  return (
    <div className="border-t-2 border-text pt-5">
      <p className="font-display text-[2.5rem] leading-none">{big}</p>
      <h3 className="mt-3 text-xl">{title}</h3>
      <p className="mt-2 leading-relaxed text-muted">{children}</p>
    </div>
  );
}

function Point({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="grid gap-1 py-4 sm:grid-cols-[11rem_1fr] sm:gap-6">
      <dt className="font-bold">{title}</dt>
      <dd className="text-muted">{children}</dd>
    </div>
  );
}
