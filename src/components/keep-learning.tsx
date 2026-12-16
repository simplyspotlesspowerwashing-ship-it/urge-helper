"use client";
/**
 * Shown when today's lesson is done or the next day is still locked: the course keeps its
 * one-a-day spacing, but someone ready to learn more gets somewhere to go. Two short reads that
 * fit the unit (unread first), the skills to practice, and the full Explore library.
 */
import Link from "next/link";
import { ArrowRight, BookOpen, Lightning } from "@phosphor-icons/react/dist/ssr";
import { READS } from "@content/explore";
import type { ModuleNumber } from "@content/types";
import { useReadIds } from "@/lib/explore";
import { ButtonLink } from "./ui";

/** Reads that go with each unit, most relevant first. Every id must exist in READS. */
export const READS_FOR_UNIT: Record<ModuleNumber, string[]> = {
  1: ["willpower", "wanting-vs-liking", "one-slip", "cue-spike"],
  2: ["habit-loop", "wanting-vs-liking", "withdrawal", "cue-spike", "stress"],
  3: ["if-then", "habit-loop", "willpower", "cue-spike"],
  4: ["white-bear", "slow-breathing", "stress", "if-then"],
  5: ["white-bear", "self-compassion", "one-slip", "willpower"],
  6: ["your-goal", "ninety-days", "testosterone", "one-slip", "self-compassion"],
};

export function KeepLearning({ module = 1, title = "Want to keep learning today?" }: { module?: ModuleNumber; title?: string }) {
  const read = useReadIds();
  const ids = READS_FOR_UNIT[module] ?? READS_FOR_UNIT[1];
  const picks = [...ids.filter((id) => !read.includes(id)), ...ids.filter((id) => read.includes(id))]
    .map((id) => READS.find((r) => r.id === id))
    .filter((r): r is (typeof READS)[number] => !!r)
    .slice(0, 2);
  return (
    <section className="mt-8" data-keep-learning>
      <h2 className="font-display text-[1.25rem]">{title}</h2>
      <p className="mt-1 text-muted">The next day opens tomorrow, because spacing lessons out helps them stick. These are open now, and none of them count against the plan.</p>
      <div className="mt-4 space-y-3">
        {picks.map((r) => (
          <Link key={r.id} href={`/explore/read?id=${r.id}`} className="flex items-center gap-3 rounded-[var(--radius-card)] bg-surface p-4">
            <BookOpen size={22} weight="duotone" className="shrink-0 text-tide-ink" aria-hidden />
            <span className="min-w-0 flex-1">
              <span className="block font-bold">{r.title}</span>
              <span className="block text-sm text-muted">
                {r.minutes} min read{read.includes(r.id) ? " · read before" : ""}
              </span>
            </span>
            <ArrowRight size={18} className="shrink-0 text-muted" aria-hidden />
          </Link>
        ))}
        <Link href="/explore/practice" className="flex items-center gap-3 rounded-[var(--radius-card)] bg-surface p-4">
          <Lightning size={22} weight="duotone" className="shrink-0 text-tide-ink" aria-hidden />
          <span className="min-w-0 flex-1">
            <span className="block font-bold">Practice a skill</span>
            <span className="block text-sm text-muted">Rehearse while calm, so it&apos;s ready when you need it.</span>
          </span>
          <ArrowRight size={18} className="shrink-0 text-muted" aria-hidden />
        </Link>
      </div>
      <ButtonLink href="/explore" full tone="secondary" className="mt-4">
        Open Explore: reads, talks and studies
      </ButtonLink>
    </section>
  );
}
