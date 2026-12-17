import Link from "next/link";
import { UPDATED, type LegalSection } from "@content/legal";
import { LeafIcon } from "@/components/art";

/** Privacy policy and terms share one plain layout. */
export function LegalPage({ title, intro, sections, other }: { title: string; intro: string; sections: LegalSection[]; other: { href: string; label: string } }) {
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
        <h1 className="text-[2.25rem]">{title}</h1>
        <p className="mt-1 text-[0.875rem] text-muted">Last updated {UPDATED}</p>
        <p className="mt-4 max-w-[40rem]">{intro}</p>
        {sections.map((s) => (
          <section key={s.h} className="mt-10 max-w-[40rem]">
            <h2 className="text-[1.375rem]">{s.h}</h2>
            {s.p?.map((t) => (
              <p key={t} className="mt-3 leading-relaxed">
                {t}
              </p>
            ))}
            {s.list && (
              <ul className="mt-3 list-disc space-y-2 pl-5 leading-relaxed">
                {s.list.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            )}
          </section>
        ))}
        <p className="mt-12 text-[0.9375rem]">
          <Link href={other.href} className="text-tide-ink underline underline-offset-4">
            {other.label}
          </Link>
        </p>
      </main>
    </div>
  );
}
