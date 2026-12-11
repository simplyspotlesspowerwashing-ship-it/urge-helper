"use client";
/**
 * Explore: an open library beside the plan. Practice coping skills, short reads on the brain and
 * common myths, and talks and podcasts. Nothing here is required or counted toward the plan.
 */
import Link from "next/link";
import { useState } from "react";
import { Headphones, FileText, YoutubeLogo, ArrowUpRight, CheckCircle } from "@phosphor-icons/react/dist/ssr";
import type { Icon as PhosphorIcon } from "@phosphor-icons/react";
import { COPING, MEDIA, MEDIA_KINDS, READS, TOPICS, type Media, type TopicId } from "@content/explore";
import { Card, PageTitle, Screen } from "@/components/ui";
import { skill } from "@/lib/skills";
import { useReadIds } from "@/lib/explore";

function SectionTitle({ id, children, sub }: { id: string; children: string; sub: string }) {
  return (
    <header className="mt-10 mb-3">
      <h2 id={id} className="text-[1.375rem]">
        {children}
      </h2>
      <p className="text-[0.9375rem] text-muted">{sub}</p>
    </header>
  );
}

const MEDIA_ICON: Record<Media["kind"], PhosphorIcon> = { video: YoutubeLogo, podcast: Headphones, study: FileText };
const MEDIA_LABEL: Record<Media["kind"], string> = { video: "Video", podcast: "Podcast", study: "Free full text" };

/** How many items show before "Show all". */
const READS_SHOWN = 4;
const MEDIA_SHOWN = 3;

const minutesOf = (kind: Media["kind"]) => MEDIA.filter((m) => m.kind === kind).reduce((n, m) => n + (m.minutes ?? 0), 0);
const hours = (min: number) => (min >= 90 ? `${Math.floor(min / 60)}+ hours` : `${min} min`);

function ShowAll({ open, total, noun, onClick }: { open: boolean; total: number; noun: string; onClick: () => void }) {
  return (
    <button type="button" aria-expanded={open} onClick={onClick} className="mt-3 flex min-h-12 w-full items-center justify-center rounded-[var(--radius-btn)] border-2 border-line font-semibold text-tide-ink">
      {open ? "Show fewer" : `Show all ${total} ${noun}`}
    </button>
  );
}

export default function Explore() {
  const [topic, setTopic] = useState<TopicId | "all">("all");
  const [allReads, setAllReads] = useState(false);
  const [kind, setKind] = useState<Media["kind"]>("video");
  const [allMedia, setAllMedia] = useState(false);
  const read = useReadIds();
  const reads = topic === "all" ? READS : READS.filter((r) => r.topic === topic);
  const shownReads = allReads ? reads : reads.slice(0, READS_SHOWN);
  const media = MEDIA.filter((m) => m.kind === kind);
  const shownMedia = allMedia ? media : media.slice(0, MEDIA_SHOWN);
  const videoMin = minutesOf("video");
  const podcastMin = minutesOf("podcast");
  const studies = MEDIA.filter((m) => m.kind === "study").length;
  const topicLabel = (id: TopicId) => TOPICS.find((t) => t.id === id)!.label;

  return (
    <Screen className="pt-6 pb-40">
      <PageTitle sub="Go further whenever you like. None of this is part of your plan, and none of it is required.">Explore</PageTitle>

      <section aria-labelledby="practice">
        <SectionTitle id="practice" sub="The same skills the Urge button uses. Practice while calm, so they're ready when you need them.">
          Practice coping skills
        </SectionTitle>
        <ul className="grid grid-cols-2 gap-3" data-explore-practice>
          {COPING.map((c) => {
            const s = skill(c.id);
            return (
              <li key={c.id}>
                <Link href={`/explore/practice?id=${c.id}`} className="pressable flex h-full min-h-24 flex-col justify-between rounded-[var(--radius-card)] bg-surface p-4 [--edge:var(--c-line)]">
                  <span className="font-display text-[1.0625rem] leading-tight">{s.name}</span>
                  <span className="mt-2 text-[0.8125rem] text-muted">{s.length}</span>
                </Link>
              </li>
            );
          })}
        </ul>
        <Link href="/tools" className="mt-3 inline-flex min-h-12 items-center font-semibold text-tide-ink">
          Your skills: stats, favorites, hidden
        </Link>
      </section>

      <section aria-labelledby="reads">
        <SectionTitle id="reads" sub="Short reads on what's going on in your brain, and claims checked against the research. Read in any order.">
          Learn how it works
        </SectionTitle>
        <div role="group" aria-label="Filter reads by topic" className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1">
          {[{ id: "all" as const, label: "All" }, ...TOPICS].map((t) => (
            <button
              key={t.id}
              type="button"
              aria-pressed={topic === t.id}
              onClick={() => {
                setTopic(t.id);
                setAllReads(false);
              }}
              className={`min-h-11 shrink-0 rounded-full border-2 px-4 text-[0.9375rem] font-semibold ${topic === t.id ? "border-tide bg-tide-soft text-tide-ink" : "border-line text-muted"}`}
            >
              {t.label}
            </button>
          ))}
        </div>
        {topic !== "all" && <p className="mt-3 text-[0.9375rem] text-muted">{TOPICS.find((t) => t.id === topic)!.blurb}.</p>}
        <ul className="mt-4 space-y-3" data-explore-reads>
          {shownReads.map((r) => {
            const done = read.includes(r.id);
            return (
              <li key={r.id}>
                <Link href={`/explore/read?id=${r.id}`} className="block rounded-[var(--radius-card)] bg-surface p-5">
                  <span className="flex items-center justify-between gap-2 text-[0.8125rem] font-semibold tracking-wide text-muted uppercase">
                    <span>
                      {topicLabel(r.topic)} · {r.minutes} min
                    </span>
                    {done && (
                      <span className="flex items-center gap-1 normal-case tracking-normal text-tide-ink">
                        <CheckCircle size={18} weight="fill" aria-hidden /> Read
                      </span>
                    )}
                  </span>
                  <span className="font-display mt-1 block text-lg leading-snug">{r.title}</span>
                  <span className="mt-1 block text-[0.9375rem] text-muted">{r.teaser}</span>
                </Link>
              </li>
            );
          })}
        </ul>
        {reads.length > READS_SHOWN && <ShowAll open={allReads} total={reads.length} noun="reads" onClick={() => setAllReads(!allReads)} />}
      </section>

      <section aria-labelledby="media">
        <SectionTitle
          id="media"
          sub={`Over ${Math.floor((videoMin + podcastMin) / 60)} hours of talks and episodes from the researchers themselves, plus ${studies} studies you can read free. Each one was checked, with a note where it says more than the evidence does. They open on other sites.`}
        >
          Watch, listen, go deeper
        </SectionTitle>
        <div role="group" aria-label="Show videos, podcasts, or studies" className="grid grid-cols-3 gap-2">
          {MEDIA_KINDS.map((k) => (
            <button
              key={k.id}
              type="button"
              aria-pressed={kind === k.id}
              onClick={() => {
                setKind(k.id);
                setAllMedia(false);
              }}
              className={`min-h-14 rounded-[var(--radius-btn)] border-2 px-2 text-[0.875rem] leading-tight font-semibold ${kind === k.id ? "border-tide bg-tide-soft text-tide-ink" : "border-line text-muted"}`}
            >
              {k.label}
              <span className="block text-[0.75rem] font-normal">
                {k.id === "study" ? `${studies} free` : hours(minutesOf(k.id))}
              </span>
            </button>
          ))}
        </div>
        <ul className="mt-4 space-y-3" data-explore-media>
          {shownMedia.map((m) => {
            const I = MEDIA_ICON[m.kind];
            return (
              <li key={m.href}>
                <a href={m.href} target="_blank" rel="noopener noreferrer" className="flex gap-3 rounded-[var(--radius-card)] bg-surface p-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-surface-2">
                    <I size={24} weight="fill" color="var(--c-muted)" aria-hidden />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="text-[0.8125rem] font-semibold tracking-wide text-muted uppercase">
                      {MEDIA_LABEL[m.kind]}
                      {m.minutes ? ` · ${m.minutes} min` : ""}
                    </span>
                    <span className="font-display block text-[1.0625rem] leading-snug">{m.title}</span>
                    <span className="block text-[0.875rem] text-muted">{m.who}</span>
                    <span className="mt-1 block text-[0.9375rem]">{m.why}</span>
                    {m.note && (
                      <span className="mt-2 block border-l-4 border-line pl-2 text-[0.8125rem] text-muted">
                        <span className="font-semibold">Worth knowing: </span>
                        {m.note}
                      </span>
                    )}
                  </span>
                  <ArrowUpRight size={20} className="mt-1 shrink-0 text-muted" aria-hidden />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              </li>
            );
          })}
        </ul>
        {media.length > MEDIA_SHOWN && (
          <ShowAll open={allMedia} total={media.length} noun={kind === "video" ? "videos" : kind === "podcast" ? "episodes" : "studies"} onClick={() => setAllMedia(!allMedia)} />
        )}
      </section>

      <Card tint="mist" className="mt-10" as="div">
        <p className="text-[0.9375rem]">
          Every read is based on published research and lists its sources, with links, at the end. This is general information, not medical advice.
        </p>
      </Card>
    </Screen>
  );
}
