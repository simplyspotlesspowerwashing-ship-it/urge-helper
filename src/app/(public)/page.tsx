import Link from "next/link";
import type { ReactNode } from "react";
import { LANDING } from "@content/landing";
import { GUIDES } from "@content/guides";
import { jsonLd, pageMeta, SITE, SITE_NAME } from "@/lib/seo";
import { Hero } from "./hero";
import { TryIt } from "./try-it";

const cta =
  "pressable font-display inline-flex min-h-14 items-center justify-center rounded-[var(--radius-btn)] bg-tide px-10 text-[1.1875rem] font-extrabold text-on-tide [--edge:var(--c-tide-edge)]";

export const metadata = pageMeta({
  path: "/",
  title: "Urge Helper: Quit or Cut Back on Porn, Privately",
  description: "A private program to quit or cut back on porn: a tool for the moment an urge hits and a short daily lesson, built on methods tested for cravings. Progress stays on your device.",
});

const site = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "WebSite", "@id": SITE + "/#site", name: SITE_NAME, url: SITE + "/" },
    { "@type": "Organization", "@id": SITE + "/#org", name: SITE_NAME, url: SITE + "/", logo: SITE + "/icons/leaf-192.png", email: "urgehelper@gmail.com" },
  ],
};

export default function Landing() {
  return (
    <div className="min-h-dvh bg-bg text-text">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(site)} />
      <main id="main">
        <Hero />

        <TryIt />

        {/* Evidence: three facts in one bordered strip, then a link to every source. */}
        <section className="mx-auto max-w-5xl px-5 pt-20 md:pt-28" aria-labelledby="sci">
          <h2 id="sci" className="max-w-[22ch] text-[2rem] leading-tight md:text-[2.75rem]">
            Built on what&rsquo;s been tested.
          </h2>
          <dl className="mt-10 grid overflow-hidden rounded-[1.5rem] border-2 border-line sm:grid-cols-3">
            <Stat big="6 units" label="Structured like the online program for problematic porn use with the strongest trial result." />
            <Stat big="94 studies" label="Behind if-then plans: deciding ahead what you'll do when an urge hits. You write yours in the course." />
            <Stat big="CBT + ACT" label="Chain analysis, picturing your future, and values work, practiced while you're calm." />
          </dl>
          <Link href="/science" className="mt-6 inline-block py-3 font-bold text-tide-ink">
            {LANDING.scienceLink}: every method and every source&nbsp;<span aria-hidden>&rarr;</span>
          </Link>
        </section>

        {/* What's different: four short points in a grid. */}
        <section className="mx-auto max-w-5xl px-5 py-20 md:py-28" aria-labelledby="diff">
          <h2 id="diff" className="max-w-[20ch] text-[2rem] leading-tight md:text-[2.75rem]">
            Made for how quitting actually goes.
          </h2>
          <div className="mt-12 grid gap-x-12 gap-y-10 sm:grid-cols-2">
            <Point title="A slip doesn't reset you">Your total clean days never go back to zero. When a lapse happens, the course helps you look at what led up to it, as information rather than failure.</Point>
            <Point title="Quit or cut back">You choose the goal. The plan, the check-ins, and the progress you see all follow it.</Point>
            <Point title="Private by default">What you write stays on your device. You can lock it with a PIN, export it, or erase it in two taps.</Point>
            <Point title="Discreet on your phone">Add it to your home screen and it opens full screen like an app. The icon is just &ldquo;Helper&rdquo; with a leaf.</Point>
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
                No download or app store. It&rsquo;s a website that works like an app: open it in your phone&rsquo;s browser, then add it to your home screen. From there it opens full screen, like any other app.
              </Faq>
              <Faq q="Can anyone see what I write?">
                No. What you write is stored in your browser on this device and isn&rsquo;t sent anywhere unless you choose to send it, for example in feedback. You can add a PIN, export a copy, or delete it all from Settings.
              </Faq>
              <Faq q="How much time does it take?">
                About 8 minutes to set up. Then one lesson a day of about 10 to 15 minutes, which saves as you go, and two 30-second check-ins.
              </Faq>
              <Faq q="I want to cut back, not quit. Is it still for me?">Yes. You pick quitting or cutting back during setup, and you can change it later.</Faq>
              <Faq q="Is this therapy?">{LANDING.notTherapy}</Faq>
            </div>
          </div>
        </section>

        {/* Guides: the articles search brings people to, linked from the home page. */}
        <section className="mx-auto max-w-3xl px-5 py-20 md:py-24" aria-labelledby="guides">
          <h2 id="guides" className="text-[2rem] leading-tight md:text-[2.75rem]">
            Guides
          </h2>
          <ul className="mt-8 grid gap-x-8 gap-y-3 sm:grid-cols-2">
            {GUIDES.map((g) => (
              <li key={g.path}>
                <Link href={g.path} className="font-semibold text-tide-ink underline underline-offset-4">
                  {g.title}
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {/* Final call, in the hero's teal. */}
        <section className="relative overflow-hidden text-white" style={{ background: "linear-gradient(165deg, #0b302d 0%, #0f4842 48%, #17695d 100%)" }}>
          <div className="relative mx-auto max-w-6xl px-5 py-20 md:py-24">
            <h2 className="max-w-[18ch] text-[2rem] leading-tight md:text-[2.5rem]">Start with a few questions.</h2>
            <p className="mt-3 max-w-[32rem] text-white/80">It runs right here in your browser. If an urge is hitting now, it helps with that first.</p>
            <Link href="/app/onboarding" className={`${cta} mt-7`}>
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
          <Link href="/guides/" className="underline underline-offset-4">
            Guides
          </Link>
          <Link href="/app/help" className="underline underline-offset-4">
            Help and support
          </Link>
          <Link href="/privacy" className="underline underline-offset-4">
            Privacy
          </Link>
          <Link href="/terms" className="underline underline-offset-4">
            Terms
          </Link>
        </div>
      </footer>
    </div>
  );
}

function Stat({ big, label }: { big: string; label: string }) {
  return (
    <div className="border-line p-6 not-first:border-t-2 sm:not-first:border-t-0 sm:not-first:border-l-2 md:p-8">
      <dt className="font-display text-[2rem] leading-none text-tide-ink md:text-[2.25rem]">{big}</dt>
      <dd className="mt-3 text-[0.9375rem] leading-relaxed text-muted">{label}</dd>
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
