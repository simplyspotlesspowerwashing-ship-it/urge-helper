"use client";
/**
 * Explore: an open library beside the plan. Practice coping skills, short reads on the brain and
 * common myths, and talks and podcasts. Nothing here is required or counted toward the plan.
 */
import Link from "next/link";
import { useState } from "react";
import { Headphones, FileText, YoutubeLogo, ArrowUpRight, CheckCircle, CaretDown, Brain, MagnifyingGlass, ArrowsClockwise, Leaf, Lightning } from "@phosphor-icons/react/dist/ssr";
import type { Icon as PhosphorIcon } from "@phosphor-icons/react";
import { COPING, MEDIA, READS, TOPICS, type Media, type TopicId } from "@content/explore";
import { Card, PageTitle, Screen } from "@/components/ui";
import { skill } from "@/lib/skills";
import { useReadIds } from "@/lib/explore";


const MEDIA_ICON: Record<Media["kind"], PhosphorIcon> = { video: YoutubeLogo, podcast: Headphones, study: FileText };
const MEDIA_LABEL: Record<Media["kind"], string> = { video: "Video", podcast: "Podcast", study: "Free full text" };

const minutesOf = (kind: Media["kind"]) => MEDIA.filter((m) => m.kind === kind).reduce((n, m) => n + (m.minutes ?? 0), 0);
const hours = (min: number) => (min >= 90 ? `${Math.floor(min / 60)}+ hours` : `${min} min`);

type CatId = "skills" | TopicId | Media["kind"];
interface Cat {
  id: CatId;
  title: string;
  sub: string;
  count: string;
  icon: PhosphorIcon;
  tint: string;
}

const READ_ICON: Record<TopicId, PhosphorIcon> = { brain: Brain, myths: MagnifyingGlass, habits: ArrowsClockwise, mind: Leaf };

const GROUPS: { title: string; cats: Cat[] }[] = [
  {
    title: "Practice",
    cats: [{ id: "skills", title: "Coping skills", sub: "The skills the Urge button uses. Practice while calm.", count: `${COPING.length} skills`, icon: Lightning, tint: "#1F8A7A" }],
  },
  {
    title: "Learn how it works",
    cats: TOPICS.map((t) => {
      const n = READS.filter((r) => r.topic === t.id).length;
      return { id: t.id, title: t.label, sub: t.blurb, count: `${n} ${n === 1 ? "read" : "reads"}`, icon: READ_ICON[t.id], tint: "#5B5FA8" };
    }),
  },
  {
    title: "Watch, listen, go deeper",
    cats: [
      { id: "video", title: "Talks and videos", sub: "From the researchers themselves.", count: `${MEDIA.filter((m) => m.kind === "video").length} · ${hours(minutesOf("video"))}`, icon: YoutubeLogo, tint: "#C8513F" },
      { id: "podcast", title: "Podcasts", sub: "Longer conversations to listen to.", count: `${MEDIA.filter((m) => m.kind === "podcast").length} · ${hours(minutesOf("podcast"))}`, icon: Headphones, tint: "#C98A1E" },
      { id: "study", title: "The studies", sub: "Free full text of the research.", count: `${MEDIA.filter((m) => m.kind === "study").length} free`, icon: FileText, tint: "#4A6E8F" },
    ],
  },
];

export default function Explore() {
  const [open, setOpen] = useState<CatId | null>(null);
  const read = useReadIds();

  return (
    <Screen className="pt-6 pb-40">
      <PageTitle sub="Go further whenever you like. None of this is part of your plan, and none of it is required.">Explore</PageTitle>

      {GROUPS.map((g) => (
        <section key={g.title} aria-label={g.title} className="mt-8">
          <h2 className="mb-3 text-[0.8125rem] font-bold tracking-wider text-muted uppercase">{g.title}</h2>
          <ul className="space-y-3">
            {g.cats.map((c) => {
              const isOpen = open === c.id;
              const I = c.icon;
              return (
                <li key={c.id} className="overflow-hidden rounded-[var(--radius-card)] border-2 border-line bg-surface" data-explore-cat={c.id}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`cat-${c.id}`}
                    onClick={() => setOpen(isOpen ? null : c.id)}
                    className="flex min-h-20 w-full items-center gap-3 px-4 py-3 text-left"
                  >
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl" style={{ background: c.tint }}>
                      <I size={26} weight="fill" color="#fff" aria-hidden />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="font-display block text-[1.125rem] leading-tight">{c.title}</span>
                      <span className="block text-[0.875rem] leading-snug text-muted">{c.sub}</span>
                    </span>
                    <span className="shrink-0 text-right text-[0.8125rem] font-semibold text-muted">{c.count}</span>
                    <CaretDown size={20} weight="bold" className={`shrink-0 text-muted transition-transform ${isOpen ? "rotate-180" : ""}`} aria-hidden />
                  </button>
                  {isOpen && (
                    <div id={`cat-${c.id}`} className="border-t-2 border-line bg-surface-2/40 p-3">
                      <CatItems id={c.id} read={read} />
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      ))}

      <Card tint="mist" className="mt-10" as="div">
        <p className="text-[0.9375rem]">
          Every read is based on published research and lists its sources, with links, at the end. Talks, podcasts and studies open on other sites; each was checked, with a note where it says more than the evidence does. This is general information, not medical advice.
        </p>
      </Card>
    </Screen>
  );
}

function CatItems({ id, read }: { id: CatId; read: string[] }) {
  if (id === "skills")
    return (
      <>
        <ul className="grid grid-cols-2 gap-2" data-explore-practice>
          {COPING.map((c) => {
            const s = skill(c.id);
            return (
              <li key={c.id}>
                <Link href={`/explore/practice?id=${c.id}`} className="pressable flex h-full min-h-20 flex-col justify-between rounded-2xl bg-surface p-3 [--edge:var(--c-line)]">
                  <span className="font-display text-[1rem] leading-tight">{s.name}</span>
                  <span className="mt-1 text-[0.8125rem] text-muted">{s.length}</span>
                </Link>
              </li>
            );
          })}
        </ul>
        <Link href="/tools" className="mt-2 inline-flex min-h-12 items-center px-1 font-semibold text-tide-ink">
          Your skills: stats, favorites, hidden
        </Link>
      </>
    );
  if (id === "video" || id === "podcast" || id === "study")
    return (
      <ul className="space-y-2" data-explore-media>
        {MEDIA.filter((m) => m.kind === id).map((m) => {
          const I = MEDIA_ICON[m.kind];
          return (
            <li key={m.href}>
              <a href={m.href} target="_blank" rel="noopener noreferrer" className="flex gap-3 rounded-2xl bg-surface p-4">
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
    );
  return (
    <ul className="space-y-2" data-explore-reads>
      {READS.filter((r) => r.topic === id).map((r) => {
        const done = read.includes(r.id);
        return (
          <li key={r.id}>
            <Link href={`/explore/read?id=${r.id}`} className="block rounded-2xl bg-surface p-4">
              <span className="flex items-center justify-between gap-2 text-[0.8125rem] font-semibold tracking-wide text-muted uppercase">
                <span>{r.minutes} min read</span>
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
  );
}
