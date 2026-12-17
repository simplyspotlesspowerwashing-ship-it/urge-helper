"use client";
/**
 * Shown when today's lesson is done or the next day is still locked: the course keeps its
 * one-a-day spacing, but someone ready to learn more is sent on to Explore: the next step on the
 * Explore path, and two short reads that fit the unit (unread first).
 */
import Link from "next/link";
import { ArrowRight, BookOpen } from "@phosphor-icons/react/dist/ssr";
import { READS } from "@content/explore";
import type { ModuleNumber } from "@content/types";
import { itemHref, nextItem } from "@content/explore-path";
import { itemTitle, useDoneIds, useReadIds } from "@/lib/explore";
import { KindBadge, itemMeta } from "./explore-item";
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
  const done = useDoneIds();
  const next = nextItem(done);
  const ids = READS_FOR_UNIT[module] ?? READS_FOR_UNIT[1];
  const picks = [...ids.filter((id) => !read.includes(id)), ...ids.filter((id) => read.includes(id))]
    .map((id) => READS.find((r) => r.id === id))
    .filter((r): r is (typeof READS)[number] => !!r)
    .filter((r) => `read:${r.id}` !== next?.id)
    .slice(0, 2);
  return (
    <section className="mt-8" data-keep-learning>
      <h2 className="font-display text-[1.25rem]">{title}</h2>
      <p className="mt-1 text-muted">
        The next day opens tomorrow, because spacing lessons out helps them stick. Explore is open now, as much as you like: lessons, reads, talks and practice, in an order that builds. None of it counts against the plan.
      </p>
      {next && (
        <Link
          href={next.kind === "lesson" || next.kind === "read" || next.kind === "practice" ? itemHref(next) : `/app/explore?item=${encodeURIComponent(next.id)}`}
          className="mt-4 flex items-center gap-3 rounded-[var(--radius-card)] border-2 border-line bg-surface p-4"
          data-keep-next={next.id}
        >
          <KindBadge kind={next.kind} />
          <span className="min-w-0 flex-1">
            <span className="block text-[0.8125rem] font-semibold text-muted">Up next in Explore · {itemMeta(next)}</span>
            <span className="font-display block text-[1.0625rem] leading-snug">{itemTitle(next)}</span>
          </span>
          <ArrowRight size={18} className="shrink-0 text-muted" aria-hidden />
        </Link>
      )}
      <ButtonLink href="/app/explore" full className="mt-4">
        Keep going in Explore
      </ButtonLink>
      {picks.length > 0 && <h3 className="mt-6 text-[0.8125rem] font-bold text-muted">Fits this unit</h3>}
      <div className="mt-2 space-y-3">
        {picks.map((r) => (
          <Link key={r.id} href={`/app/explore/read?id=${r.id}`} className="flex items-center gap-3 rounded-[var(--radius-card)] bg-surface p-4" data-unit-read>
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
      </div>
    </section>
  );
}
