import Link from "next/link";
import type { ReactNode } from "react";
import { LANDING } from "@content/landing";
import { DawnHero } from "./dawn-hero";
import { DawnBand } from "./landing-art";
import { HowItWorks } from "./how-it-works";
import { LandingClient } from "./landing-client";

const cta =
  "pressable font-display inline-flex min-h-14 items-center justify-center rounded-[var(--radius-btn)] bg-tide px-10 text-[1.1875rem] font-extrabold text-on-tide [--edge:var(--c-tide-edge)]";

export default function Landing() {
  return (
    <div className="min-h-dvh bg-bg text-text">
      <main id="main">
        <DawnHero />

        <LandingClient />

        {/* How it works: the real screens, one step at a time. */}
        <section id="how" className="scroll-mt-[72px] bg-course py-20 md:py-28" aria-labelledby="how-h">
          <div className="mx-auto max-w-5xl px-5">
            <h2 id="how-h" className="max-w-[20ch] text-[2rem] leading-tight md:text-[2.75rem]">
              A few minutes a day, and a plan for the hard moments.
            </h2>
            <div className="mt-12">
              <HowItWorks />
            </div>
          </div>
        </section>

        {/* Evidence: three numbers on a solid band. */}
        <section className="bg-tide text-on-tide" aria-labelledby="sci">
          <div className="mx-auto max-w-5xl px-5 py-16 md:py-20">
            <h2 id="sci" className="max-w-[26ch] text-[1.75rem] leading-tight md:text-[2.25rem]">
              Built from programs that have been tested, not invented here.
            </h2>
            <dl className="mt-10 grid gap-8 sm:grid-cols-3">
              <Stat big="6 units" label="Structure modeled on the online program for problematic porn use with the strongest trial result." />
              <Stat big="94 studies" label="Behind if-then plans: deciding ahead what you'll do when an urge hits. You write yours in the course." />
              <Stat big="CBT + ACT" label="Chain analysis, urge surfing, and values work, practiced while you're calm." />
            </dl>
            <Link href="/science" className="mt-10 inline-flex min-h-12 items-center font-bold underline underline-offset-4">
              {LANDING.scienceLink}: every method and every source
            </Link>
          </div>
        </section>

        {/* What's different: four short points in a grid. */}
        <section className="mx-auto max-w-5xl px-5 py-20 md:py-28" aria-labelledby="diff">
          <h2 id="diff" className="max-w-[20ch] text-[2rem] leading-tight md:text-[2.75rem]">
            Made for how quitting actually goes.
          </h2>
          <div className="mt-12 grid gap-x-12 gap-y-10 sm:grid-cols-2">
            <Point title="A slip doesn't reset you">Your total clean days never go back to zero. When a lapse happens, the course helps you look at what led up to it, as information rather than failure.</Point>
            <Point title="Quit or cut back">You choose the goal. The plan, the check-ins, and the progress you see all follow it.</Point>
            <Point title="Private by default">No sign-up needed. Everything stays on this device, and you can export or erase it in two taps. If you want a backup, an optional account encrypts it on your phone before it&rsquo;s sent.</Point>
            <Point title="Works offline, discreetly">Add it to your home screen and it opens full screen, with or without signal. The icon is just &ldquo;Helper&rdquo; with a leaf.</Point>
          </div>
        </section>

        {/* Questions. */}
        <section className="border-t border-line bg-surface py-20 md:py-28" aria-labelledby="faq">
          <div className="mx-auto max-w-3xl px-5">
            <h2 id="faq" className="text-[2rem] leading-tight md:text-[2.75rem]">
              Questions
            </h2>
            <div className="mt-10 divide-y divide-line border-y border-line">
              <Faq q="Is there an app to download?">
                No download or app store. It&rsquo;s a website that works like an app: open it in your phone&rsquo;s browser, then add it to your home screen. From there it opens full screen and works
                offline.
              </Faq>
              <Faq q="What does it cost?">Nothing. There&rsquo;s no subscription, no trial, and no ads.</Faq>
              <Faq q="Can anyone see what I write?">
                No. Everything is stored in your browser on this device. If you choose to make an account for backup, your data is encrypted on your device first, so the server only holds a locked copy it can&rsquo;t read. You can add a PIN, export a copy, or delete it all from the Me tab.
              </Faq>
              <Faq q="How much time does it take?">
                About 8 minutes to set up. Then a level of a few minutes a day, up to three if you want to move faster, and two 30-second check-ins.
              </Faq>
              <Faq q="I want to cut back, not quit. Is it still for me?">Yes. You pick quitting or cutting back during setup, and you can change it later.</Faq>
              <Faq q="Is this therapy?">{LANDING.notTherapy}</Faq>
            </div>
          </div>
        </section>

        {/* Final call, over the same painting in full morning light. */}
        <section className="relative overflow-hidden text-white">
          <DawnBand />
          <div className="relative mx-auto max-w-6xl px-5 pt-20 pb-60 md:pb-64">
            <h2 className="max-w-[18ch] text-[2rem] leading-tight md:text-[2.5rem]">Start with a few questions.</h2>
            <p className="mt-3 max-w-[32rem] text-white/80">About 8 minutes. Free, no sign-up, and it runs right here in your browser.</p>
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
            Help and support
          </Link>
          <span>Works offline. No cookies. No trackers.</span>
        </div>
      </footer>
    </div>
  );
}

function Stat({ big, label }: { big: string; label: string }) {
  return (
    <div>
      <dt className="font-display text-[2.5rem] leading-none md:text-[3rem]">{big}</dt>
      <dd className="mt-3 leading-relaxed opacity-90">{label}</dd>
    </div>
  );
}

function Point({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="border-t-2 border-text pt-5">
      <h3 className="text-[1.375rem] leading-tight">{title}</h3>
      <p className="mt-2 leading-relaxed text-muted">{children}</p>
    </div>
  );
}

function Faq({ q, children }: { q: string; children: ReactNode }) {
  return (
    <details className="group">
      <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 py-4 text-[1.125rem] font-bold [&::-webkit-details-marker]:hidden">
        {q}
        <span className="relative h-4 w-4 shrink-0" aria-hidden>
          <span className="absolute top-1/2 left-0 h-0.5 w-4 -translate-y-1/2 rounded bg-text" />
          <span className="absolute top-0 left-1/2 h-4 w-0.5 -translate-x-1/2 rounded bg-text transition-transform group-open:rotate-90" />
        </span>
      </summary>
      <p className="max-w-[40rem] pb-5 leading-relaxed text-muted">{children}</p>
    </details>
  );
}
