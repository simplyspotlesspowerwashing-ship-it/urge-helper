"use client";
/** Shared pieces for Explore items: each kind's icon and colour, the details sheet, and a list row. */
import Link from "next/link";
import { ArrowUpRight, CheckCircle } from "@phosphor-icons/react/dist/ssr";
import { itemHref, itemMinutes, nextItem, type ItemKind, type PathItem } from "@content/explore-path";
import { cardsMinutes } from "@content/program";
import type { ExploreLesson } from "@content/explore-lessons";
import { KIND_LABEL, itemTitle, markDone, useDoneIds } from "@/lib/explore";
import { NodeGlyph, edgeOf, type NodeIconName } from "./path";
import { Sheet } from "./ui";

export const KIND: Record<ItemKind, { icon: NodeIconName; color: string; plural: string }> = {
  lesson: { icon: "lesson", color: "#7a5c99", plural: "Lessons" },
  read: { icon: "read", color: "#2f7fb8", plural: "Reads" },
  video: { icon: "video", color: "#c8553d", plural: "Videos" },
  podcast: { icon: "podcast", color: "#b07a12", plural: "Podcasts" },
  study: { icon: "study", color: "#4a6e8f", plural: "Studies" },
  practice: { icon: "skill", color: "#1f8a7a", plural: "Practice" },
};

export const lessonMinutes = (l: ExploreLesson) => Math.round(cardsMinutes(l.cards) + 1);

const isExternal = (x: PathItem) => x.kind === "video" || x.kind === "podcast" || x.kind === "study";

/** "Video · 16 min", "Practice", "Study · free full text". */
export function itemMeta(x: PathItem): string {
  const m = itemMinutes(x);
  if (x.kind === "study") return "Study · free full text";
  if (x.kind === "lesson") return `Lesson · about ${lessonMinutes(x.lesson)} min`;
  return m ? `${KIND_LABEL[x.kind]} · ${m} min` : KIND_LABEL[x.kind];
}

function blurb(x: PathItem): string {
  switch (x.kind) {
    case "lesson":
      return x.lesson.teaser;
    case "read":
      return x.read.teaser;
    case "practice":
      return `${x.why} ${x.when}`;
    default:
      return x.media.why;
  }
}

const CTA: Record<ItemKind, string> = {
  lesson: "Start the lesson",
  read: "Read it",
  practice: "Practice it",
  video: "Watch",
  podcast: "Listen",
  study: "Open the study",
};

/** The round kind badge used in rows and the sheet. */
export function KindBadge({ kind, size = 44 }: { kind: ItemKind; size?: number }) {
  const k = KIND[kind];
  return (
    <span className="flex shrink-0 items-center justify-center rounded-full" style={{ width: size, height: size, background: k.color, boxShadow: `0 3px 0 0 ${edgeOf(k.color)}` }} aria-hidden>
      <NodeGlyph name={k.icon} size={Math.round(size * 0.5)} color="#fff" />
    </span>
  );
}

/** The main button for an item: in-app link, or an outside link that counts as done once opened. */
export function ItemAction({ item, className = "", label, onGo }: { item: PathItem; className?: string; label?: string; onGo?: () => void }) {
  const k = KIND[item.kind];
  const style = { background: k.color, boxShadow: `0 5px 0 0 ${edgeOf(k.color)}` };
  const cls = `pressable flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl px-5 font-display text-[1.0625rem] font-bold text-white ${className}`;
  if (isExternal(item))
    return (
      <a href={itemHref(item)} target="_blank" rel="noopener noreferrer" onClick={() => {
          markDone(item.id);
          onGo?.();
        }}
        className={cls} style={style} data-item-action>
        {label ?? CTA[item.kind]} <ArrowUpRight size={20} weight="bold" aria-hidden />
        <span className="sr-only">(opens in a new tab)</span>
      </a>
    );
  return (
    <Link href={itemHref(item)} onClick={onGo} className={cls} style={style} data-item-action>
      {label ?? CTA[item.kind]}
    </Link>
  );
}

export function ItemSheet({ item, done, onClose }: { item: PathItem | null; done: boolean; onClose: () => void }) {
  return (
    <Sheet open={!!item} onClose={onClose} title={item ? itemTitle(item) : ""}>
      {item && (
        <div data-item-sheet={item.id}>
          <div className="flex items-center gap-3">
            <KindBadge kind={item.kind} size={40} />
            <span className="text-[0.9375rem] font-semibold text-muted">{itemMeta(item)}</span>
            {done && (
              <span className="ml-auto flex items-center gap-1 text-[0.9375rem] font-semibold text-tide-ink">
                <CheckCircle size={20} weight="fill" aria-hidden /> Done
              </span>
            )}
          </div>
          {"media" in item && <p className="mt-3 text-[0.9375rem] text-muted">{item.media.who}</p>}
          <p className="mt-3 text-[1.0625rem] leading-relaxed">{blurb(item)}</p>
          {"media" in item && item.media.note && (
            <p className="mt-3 border-l-4 border-line pl-3 text-[0.9375rem] text-muted">
              <span className="font-semibold">Worth knowing: </span>
              {item.media.note}
            </p>
          )}
          <ItemAction item={item} className="mt-6" label={done ? `${CTA[item.kind]} again` : undefined} onGo={onClose} />
        </div>
      )}
    </Sheet>
  );
}

/** A list row: badge, kind and length, title, and a tick once done. */
export function ItemRow({ item, done, onOpen }: { item: PathItem; done: boolean; onOpen: () => void }) {
  return (
    <button type="button" onClick={onOpen} className="flex w-full items-center gap-3 rounded-2xl bg-surface p-4 text-left" data-item={item.id}>
      <KindBadge kind={item.kind} />
      <span className="min-w-0 flex-1">
        <span className="block text-[0.8125rem] font-semibold text-muted">{itemMeta(item)}</span>
        <span className="font-display block text-[1.0625rem] leading-snug">{itemTitle(item)}</span>
      </span>
      {done && <CheckCircle size={24} weight="fill" className="shrink-0 text-tide-ink" aria-label="Done" />}
    </button>
  );
}

/** What's next on the Explore path after this item, with the button to start it. */
export function UpNext({ after, className = "mt-10" }: { after: string; className?: string }) {
  const done = useDoneIds();
  const next = nextItem(new Set([...done, after]), after);
  if (!next) return null;
  return (
    <section className={className} data-up-next={next.id}>
      <h2 className="font-display text-[1.25rem]">Up next on your path</h2>
      <div className="mt-3 flex items-center gap-3 rounded-[var(--radius-card)] bg-surface p-4">
        <KindBadge kind={next.kind} />
        <span className="min-w-0 flex-1">
          <span className="block text-[0.8125rem] font-semibold text-muted">{itemMeta(next)}</span>
          <span className="font-display block text-[1.0625rem] leading-snug">{itemTitle(next)}</span>
        </span>
      </div>
      <ItemAction item={next} className="mt-4" />
    </section>
  );
}
