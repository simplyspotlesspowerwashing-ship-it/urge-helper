import { withBase } from "@/lib/base";
import Link from "next/link";
import Image from "next/image";
import { LANDING } from "@content/landing";
import { SCIENCE } from "@content/science";
import { HeroScene, LeafIcon } from "@/components/art";
import { LandingClient } from "./landing-client";

export default function Landing() {
  return (
    <div className="min-h-dvh bg-bg text-text">
      <header className="mx-auto flex max-w-5xl items-center justify-between px-5 py-4">
        <span className="font-display flex items-center gap-2 text-xl">
          <LeafIcon size={26} />
          Urge Helper
        </span>
        <Link href="/science" className="flex min-h-12 items-center px-2 font-semibold text-tide-ink">
          Science
        </Link>
      </header>

      <main id="main">
        {/* Above the fold: promise, real screenshot, one Start button, one line on science, one on privacy. */}
        <section className="mx-auto grid max-w-5xl items-center gap-8 px-5 pt-4 pb-12 md:grid-cols-[1.05fr_1fr] md:pt-10">
          <div className="max-w-xl">
            <h1 className="text-[2.25rem] leading-[1.12] md:text-[3rem]">{LANDING.promise}</h1>
            <p className="mt-4 max-w-[34rem] text-[1.125rem] text-muted">{LANDING.sub}</p>
            <div className="mt-7">
              <Link
                href="/onboarding"
                data-event="start"
                className="pressable font-display inline-flex min-h-14 items-center rounded-[var(--radius-btn)] bg-tide px-10 text-[1.1875rem] font-extrabold text-on-tide [--edge:var(--c-tide-edge)]"
              >
                {LANDING.start}
              </Link>
            </div>
            <p className="mt-6 text-[0.9375rem]">
              {LANDING.science}{" "}
              <Link href="/science" className="font-semibold text-tide-ink underline underline-offset-4">
                {LANDING.scienceLink}
              </Link>
            </p>
            <p className="mt-1 text-[0.9375rem] text-muted">{LANDING.privacy}</p>
          </div>

          <div className="relative">
            <div className="overflow-hidden rounded-[24px]">
              <HeroScene />
            </div>
            <div className="absolute -bottom-10 left-1/2 w-[46%] max-w-[220px] -translate-x-1/2 md:left-auto md:right-6 md:translate-x-0">
              <div className="rounded-[28px] bg-[#0F1720] p-2">
                <Image
                  src={withBase("/screens/today.png")}
                  alt="The Today screen: a morning check-in card, today's session, and counters for practice days and clean days."
                  width={390}
                  height={844}
                  priority
                  className="h-auto w-full rounded-[22px]"
                />
              </div>
            </div>
          </div>
        </section>

        <LandingClient />

        <section className="mx-auto max-w-3xl px-5 pt-20 pb-10" aria-labelledby="how">
          <h2 id="how" className="text-[1.75rem]">
            How it works
          </h2>
          <ol className="mt-6 space-y-6">
            {LANDING.steps.map((s, i) => (
              <li key={s.title} className="grid grid-cols-[3rem_1fr] gap-3">
                <span className="font-display flex h-12 w-12 items-center justify-center rounded-full bg-tide-soft text-xl text-tide-ink">{i + 1}</span>
                <div>
                  <h3 className="text-xl">{s.title}</h3>
                  <p className="mt-1 max-w-[38rem] text-muted">{s.body}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-8 max-w-[38rem]">{LANDING.slips}</p>
        </section>

        <section className="mx-auto max-w-3xl px-5 py-10" aria-labelledby="sci">
          <h2 id="sci" className="text-[1.75rem]">
            The science, briefly
          </h2>
          <p className="mt-3 max-w-[40rem] text-muted">{SCIENCE.intro}</p>
          <dl className="mt-6 divide-y divide-line border-y border-line">
            {SCIENCE.methods.slice(0, 6).map((m) => (
              <div key={m.method} className="grid gap-1 py-4 md:grid-cols-[14rem_1fr]">
                <dt className="font-semibold">{m.method}</dt>
                <dd className="text-muted">
                  {m.evidence}.{" "}
                  {m.links.map((l) => (
                    <a key={l.href} href={l.href} rel="noopener noreferrer" target="_blank" className="mr-2 text-tide-ink underline underline-offset-4">
                      {l.label}
                    </a>
                  ))}
                </dd>
              </div>
            ))}
          </dl>
          <Link href="/science" className="mt-4 inline-flex min-h-12 items-center font-semibold text-tide-ink underline underline-offset-4">
            Every method and every source
          </Link>
        </section>

        <section className="mx-auto max-w-3xl px-5 py-10" aria-labelledby="privacy">
          <h2 id="privacy" className="text-[1.75rem]">
            Private by design
          </h2>
          <ul className="mt-4 max-w-[40rem] list-disc space-y-2 pl-5">
            {LANDING.privacyPoints.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </section>

        <section className="mx-auto max-w-3xl px-5 pt-6 pb-24">
          <div className="rounded-[var(--radius-card)] bg-surface p-6">
            <p className="max-w-[40rem]">{LANDING.notTherapy}</p>
            <p className="mt-2 font-semibold">{LANDING.adults}</p>
            <Link
              href="/onboarding"
              className="pressable font-display mt-6 inline-flex min-h-14 items-center rounded-[var(--radius-btn)] bg-tide px-10 text-[1.1875rem] font-extrabold text-on-tide [--edge:var(--c-tide-edge)]"
            >
              {LANDING.start}
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-5xl flex-wrap gap-x-6 gap-y-2 px-5 py-6 text-[0.875rem] text-muted">
          <Link href="/science" className="underline underline-offset-4">
            Science
          </Link>
          <Link href="/help" className="underline underline-offset-4">
            Help and crisis lines
          </Link>
          <span>No cookies. No trackers.</span>
        </div>
      </footer>
    </div>
  );
}
