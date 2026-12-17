"use client";
/** One Explore read: the article, the short version, a skill to try, sources, and more to read. */
import Link from "next/link";
import { useEffect } from "react";
import { READS, readById, TOPICS } from "@content/explore";
import { BackLink, ButtonLink, Card, Empty, Screen } from "@/components/ui";
import { useQueryParam } from "@/lib/hooks";
import { markRead } from "@/lib/explore";
import { UpNext } from "@/components/explore-item";

export default function ExploreRead() {
  const id = useQueryParam("id") ?? "";
  const r = readById(id);
  useEffect(() => {
    if (r) markRead(r.id);
  }, [r]);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  if (!r) {
    return (
      <Screen className="pt-6 pb-40">
        <BackLink href="/app/explore">Explore</BackLink>
        <Empty title="That read isn't here">It may have moved. Everything is listed in Explore.</Empty>
      </Screen>
    );
  }
  const topic = TOPICS.find((t) => t.id === r.topic)!;
  const more = [...READS.filter((x) => x.topic === r.topic && x.id !== r.id), ...READS.filter((x) => x.topic !== r.topic)].slice(0, 3);

  return (
    <Screen className="pt-6 pb-40">
      <BackLink href="/app/explore">Explore</BackLink>
      <article>
        <p className="text-[0.8125rem] font-semibold text-muted">
          {topic.label} · {r.minutes} min read
        </p>
        <h1 className="mt-1 text-[2rem] leading-tight">{r.title}</h1>
        <div className="mt-5 space-y-4 text-[1.0625rem] leading-relaxed">
          {r.body.map((p, i) =>
            p.startsWith("## ") ? (
              <h2 key={i} className="pt-2 text-[1.25rem]">
                {p.slice(3)}
              </h2>
            ) : (
              <p key={i}>{p}</p>
            ),
          )}
        </div>
        <Card tint="dawn" className="mt-8" as="div">
          <p className="text-[0.8125rem] font-bold text-dawn-ink">The short version</p>
          <p className="font-display mt-1 text-lg leading-snug" data-read-takeaway>
            {r.takeaway}
          </p>
        </Card>
        {r.tryIt && (
          <ButtonLink href={`/app/explore/practice?id=${r.tryIt.skill}`} tone="secondary" full className="mt-5">
            {r.tryIt.label}
          </ButtonLink>
        )}
        <section aria-labelledby="sources" className="mt-8">
          <h2 id="sources" className="text-[1.0625rem]">
            Sources
          </h2>
          <ul className="mt-2 space-y-2 text-[0.875rem] text-muted">
            {r.sources.map((s) => (
              <li key={s.href}>
                <a href={s.href} target="_blank" rel="noopener noreferrer" className="underline decoration-line underline-offset-2">
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </section>
      </article>
      <UpNext after={`read:${r.id}`} />
      <section aria-labelledby="more" className="mt-10">
        <h2 id="more" className="text-[1.25rem]">
          More reads
        </h2>
        <ul className="mt-3 space-y-3">
          {more.map((m) => (
            <li key={m.id}>
              <Link href={`/app/explore/read?id=${m.id}`} className="block rounded-[var(--radius-card)] bg-surface p-4">
                <span className="font-display block text-[1.0625rem] leading-snug">{m.title}</span>
                <span className="mt-1 block text-[0.875rem] text-muted">{m.teaser}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </Screen>
  );
}
