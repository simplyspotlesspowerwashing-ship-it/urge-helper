import Link from "next/link";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { GUIDES, guideByPath, type Guide } from "@content/guides";
import { LeafIcon } from "@/components/art";
import { jsonLd, pageMeta, SITE, SITE_NAME } from "@/lib/seo";

export function guideMeta(path: string): Metadata {
  const g = guideByPath(path);
  return pageMeta({ path, title: `${g.metaTitle} | ${SITE_NAME}`, description: g.description, type: "article" });
}

/** Turns [label](href) in guide text into links: site paths stay in the app, others open a new tab. */
function Rich({ text }: { text: string }) {
  const out: ReactNode[] = [];
  const re = /\[([^\]]+)\]\(([^)]+)\)/g;
  let last = 0;
  for (let m = re.exec(text); m; m = re.exec(text)) {
    out.push(text.slice(last, m.index));
    const [, label, href] = m;
    out.push(
      href.startsWith("/") ? (
        <Link key={m.index} href={href} className="text-tide-ink underline underline-offset-4">
          {label}
        </Link>
      ) : (
        <a key={m.index} href={href} target="_blank" rel="noopener noreferrer" className="text-tide-ink underline underline-offset-4">
          {label}
        </a>
      ),
    );
    last = m.index + m[0].length;
  }
  out.push(text.slice(last));
  return <>{out}</>;
}

export function SiteHeader() {
  return (
    <header className="mx-auto flex max-w-3xl items-center justify-between px-5 py-4">
      <Link href="/" className="font-display flex min-h-12 items-center gap-2 text-xl">
        <LeafIcon size={26} />
        Urge Helper
      </Link>
      <Link href="/app/onboarding" className="flex min-h-12 items-center px-2 font-semibold text-tide-ink">
        Start
      </Link>
    </header>
  );
}

const crumbs = (items: { name: string; path: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: items.map((x, k) => ({ "@type": "ListItem", position: k + 1, name: x.name, item: SITE + x.path })),
});

export function GuidePage({ path }: { path: string }) {
  const g = guideByPath(path);
  const related = g.related.map(guideByPath);
  const article = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: g.title,
    description: g.description,
    dateModified: g.updated,
    mainEntityOfPage: SITE + g.path,
    author: { "@type": "Organization", name: SITE_NAME, url: SITE + "/" },
    publisher: { "@type": "Organization", name: SITE_NAME, url: SITE + "/" },
    citation: g.sources.map((s) => s.href),
  };
  return (
    <div className="min-h-dvh bg-bg text-text">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(article)} />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(crumbs([{ name: "Guides", path: "/guides/" }, { name: g.title, path: g.path }]))} />
      <SiteHeader />
      <main id="main" className="mx-auto max-w-3xl px-5 pt-6 pb-24">
        <nav aria-label="Breadcrumb" className="text-[0.875rem] text-muted">
          <Link href="/guides/" className="underline underline-offset-4">
            Guides
          </Link>
        </nav>
        <article className="max-w-[40rem]">
          <h1 className="mt-3 text-[2.25rem] leading-tight">{g.title}</h1>
          <p className="mt-1 text-[0.875rem] text-muted">
            Updated <time dateTime={g.updated}>{formatDate(g.updated)}</time>
          </p>
          <p className="mt-5 text-[1.125rem] leading-relaxed">{g.intro}</p>
          {g.sections.map((s) => (
            <section key={s.h} className="mt-10">
              <h2 className="text-[1.375rem]">{s.h}</h2>
              {s.p?.map((t) => (
                <p key={t} className="mt-3 leading-relaxed">
                  <Rich text={t} />
                </p>
              ))}
              {s.list && (
                <ul className="mt-3 list-disc space-y-2 pl-5 leading-relaxed">
                  {s.list.map((t) => (
                    <li key={t}>
                      <Rich text={t} />
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}

          <aside className="mt-12 rounded-[1.25rem] border-2 border-line bg-surface p-6">
            <h2 className="text-[1.25rem]">Want a plan for your own pattern?</h2>
            <p className="mt-2 leading-relaxed">Urge Helper is a private program built on these methods: a tool for the moment an urge hits, and a short lesson a day. Progress stays on your device.</p>
            <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 font-bold">
              <Link href="/app/onboarding" className="py-2 text-tide-ink">
                Start the program&nbsp;<span aria-hidden>&rarr;</span>
              </Link>
              <Link href="/app/urge/" className="py-2 text-tide-ink">
                Help with an urge now
              </Link>
            </div>
          </aside>

          <section className="mt-12">
            <h2 className="text-[1.125rem]">Sources</h2>
            <ol className="mt-3 list-decimal space-y-2 pl-5 text-[0.9375rem] leading-relaxed text-muted">
              {g.sources.map((s) => (
                <li key={s.href}>
                  <a href={s.href} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
                    {s.label}
                  </a>
                </li>
              ))}
            </ol>
            <p className="mt-4 text-[0.875rem] text-muted">
              This guide is general information, not medical advice. More on every method in{" "}
              <Link href="/science" className="underline underline-offset-4">
                the science
              </Link>
              .
            </p>
          </section>

          <section className="mt-12 border-t border-line pt-8">
            <h2 className="text-[1.125rem]">Read next</h2>
            <ul className="mt-3 space-y-2">
              {related.map((r) => (
                <li key={r.path}>
                  <Link href={r.path} className="font-semibold text-tide-ink underline underline-offset-4">
                    {r.title}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </article>
      </main>
    </div>
  );
}

export function GuideIndex() {
  return (
    <div className="min-h-dvh bg-bg text-text">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(crumbs([{ name: "Guides", path: "/guides/" }]))} />
      <SiteHeader />
      <main id="main" className="mx-auto max-w-3xl px-5 pt-6 pb-24">
        <h1 className="text-[2.25rem]">Guides</h1>
        <p className="mt-4 max-w-[40rem] leading-relaxed">Short, practical guides on urges, slips and quitting porn or cutting back. Every claim links to its source.</p>
        <ul className="mt-8 divide-y divide-line border-y border-line">
          {GUIDES.map((g: Guide) => (
            <li key={g.path} className="py-5">
              <Link href={g.path} className="text-[1.25rem] font-bold text-tide-ink underline-offset-4 hover:underline">
                {g.title}
              </Link>
              <p className="mt-1 text-muted">{g.description}</p>
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}

function formatDate(iso: string) {
  return new Date(iso + "T12:00:00Z").toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });
}
