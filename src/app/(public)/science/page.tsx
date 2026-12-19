import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import Link from "next/link";
import { SCIENCE, SOURCES } from "@content/science";
import { MODULES } from "@content/course";
import { LeafIcon } from "@/components/art";

export const metadata: Metadata = pageMeta({
  path: "/science/",
  title: "The Science Behind Urge Helper: Methods and Sources",
  description: "Every method the program uses to help you quit or cut back on porn, how strong its evidence is, and links to the papers.",
});

export default function SciencePage() {
  return (
    <div className="min-h-dvh bg-bg text-text">
      <header className="mx-auto flex max-w-3xl items-center justify-between px-5 py-4">
        <Link href="/" className="font-display flex min-h-12 items-center gap-2 text-xl">
          <LeafIcon size={26} />
          Urge Helper
        </Link>
        <Link href="/app/onboarding" className="flex min-h-12 items-center px-2 font-semibold text-tide-ink">
          Start
        </Link>
      </header>
      <main id="main" className="mx-auto max-w-3xl px-5 pt-6 pb-24">
        <h1 className="text-[2.25rem]">The science</h1>
        <p className="mt-4 max-w-[40rem]">
          {SCIENCE.intro}{" "}
          {SCIENCE.introLinks.map((l) => (
            <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer" className="text-tide-ink underline underline-offset-4">
              Read the {l.label} study.
            </a>
          ))}
        </p>

        <h2 className="mt-12 text-[1.5rem]">Every method, and how strong the evidence is</h2>
        <dl className="mt-4 sm:hidden">
          {SCIENCE.methods.map((m) => (
            <div key={m.method} className="border-b border-line py-3">
              <dt className="font-semibold">{m.method}</dt>
              <dd className="mt-1">
                {m.evidence}
                {m.links.length > 0 && (
                  <span className="block">
                    {m.links.map((l) => (
                      <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer" className="mr-3 text-tide-ink underline underline-offset-4">
                        {l.label}
                      </a>
                    ))}
                  </span>
                )}
              </dd>
              <dd className="mt-1 text-[0.875rem] text-muted">Where it lives: {m.where}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-4 hidden overflow-x-auto sm:block">
          <table className="w-full min-w-[36rem] border-collapse text-left">
            <thead>
              <tr className="border-b-2 border-line text-[0.875rem] text-muted">
                <th scope="col" className="py-2 pr-4 font-semibold">
                  Method
                </th>
                <th scope="col" className="py-2 pr-4 font-semibold">
                  Evidence
                </th>
                <th scope="col" className="py-2 font-semibold">
                  Where it lives
                </th>
              </tr>
            </thead>
            <tbody>
              {SCIENCE.methods.map((m) => (
                <tr key={m.method} className="border-b border-line align-top">
                  <th scope="row" className="py-3 pr-4 font-semibold">
                    {m.method}
                  </th>
                  <td className="py-3 pr-4">
                    {m.evidence}
                    {m.links.length > 0 && (
                      <span className="block">
                        {m.links.map((l) => (
                          <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer" className="mr-3 text-tide-ink underline underline-offset-4">
                            {l.label}
                          </a>
                        ))}
                      </span>
                    )}
                  </td>
                  <td className="py-3 text-muted">{m.where}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h2 className="mt-12 text-[1.5rem]">What we deliberately don&apos;t use</h2>
        <p className="mt-3 max-w-[40rem]">
          {SCIENCE.notUsed.charAt(0).toUpperCase() + SCIENCE.notUsed.slice(1)}{" "}
          {SCIENCE.notUsedLinks.map((l) => (
            <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer" className="text-tide-ink underline underline-offset-4">
              Read the {l.label}.
            </a>
          ))}
        </p>

        <h2 className="mt-12 text-[1.5rem]">Where each module comes from</h2>
        <dl className="mt-4 space-y-4">
          {MODULES.map((m) => (
            <div key={m.n}>
              <dt className="font-semibold">
                Module {m.n}: {m.title}
              </dt>
              <dd className="text-muted">
                {m.method ? m.method.charAt(0).toUpperCase() + m.method.slice(1) : ""}
                {m.sourceNotes ? ` Note: ${m.sourceNotes}` : ""}
              </dd>
            </div>
          ))}
        </dl>

        <h2 className="mt-12 text-[1.5rem]">How the daily program keeps you coming back, and where it stops</h2>
        <p className="mt-3 max-w-[40rem]">
          Most people who try self-help programs drop out early; in the Hands-off trial, many did. So the program is built to bring you back each day: one short session a day in 7-day weeks, lesson cards that ask you to guess first and answer from memory (the pretesting and testing effects, two of the best-replicated findings in learning research), spacing across days rather than cramming, a small real-world mission each day (the approach tested in the Smoke Free trial), light earned for practice, a weekly chest, and a teaser for tomorrow.
        </p>
        <p className="mt-3 max-w-[40rem]">The other side of that coin, and the rules the program keeps:</p>
        <ul className="mt-3 max-w-[40rem] list-disc space-y-2 pl-5">
          <li>Rewards follow practice only: sessions, right answers, missions done, finished weeks. Nothing is earned or lost for clean days, so a slip never costs anything.</li>
          <li>Nothing is ever taken away. Streak shields, earned by finishing weeks, cover a missed day on their own.</li>
          <li>One session a day. You can&apos;t binge ahead: spacing is part of how it works.</li>
          <li>No buying rewards, no countdowns, no leaderboards, no comparing yourself with anyone.</li>
        </ul>

        <h2 className="mt-12 text-[1.5rem]">Measuring change</h2>
        <p className="mt-3 max-w-[40rem]">
          The program uses the six-question Problematic Pornography Consumption Scale (PPCS-6), validated in 26 languages, at the start, at the end of the course, and monthly after that. A drop of 3 or more points counts as improvement. The app shows your score as a plain number and never as a &ldquo;dependency score.&rdquo;
        </p>

        <h2 className="mt-12 text-[1.5rem]">Sources</h2>
        <ul className="mt-4 list-disc space-y-2 pl-5">
          {SOURCES.map((s) => (
            <li key={s.label}>
              {s.href ? (
                <a href={s.href} target="_blank" rel="noopener noreferrer" className="text-tide-ink underline underline-offset-4">
                  {s.label}
                </a>
              ) : (
                s.label
              )}
            </li>
          ))}
        </ul>

        <p className="mt-12 max-w-[40rem] text-muted">
          This is a self-help program, not therapy or a medical device. Lessons are based on the research cited on this page and have not been reviewed by a clinician.
        </p>
      </main>
    </div>
  );
}
