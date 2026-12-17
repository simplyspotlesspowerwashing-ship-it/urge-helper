"use client";
/**
 * Explore: an open path beside the plan. Lessons, reads, talks, podcasts, studies and practice,
 * in an order that builds, with nothing locked. The chips at the top switch between the whole
 * path and one kind at a time. Nothing here is required or counted toward the plan.
 */
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { PATH, STRETCHES, pathItem, type ItemKind, type PathItem } from "@content/explore-path";
import { Card, PageTitle, Screen } from "@/components/ui";
import { PathNode, UNIT_COLORS, NodeGlyph } from "@/components/path";
import { ItemRow, ItemSheet, KIND } from "@/components/explore-item";
import { useDoneIds, itemTitle } from "@/lib/explore";
import { useQueryParam } from "@/lib/hooks";

type View = "path" | ItemKind;
const VIEWS: View[] = ["path", "lesson", "read", "video", "podcast", "study", "practice"];

/** Sideways offsets for the winding path, in px. */
const WIND = [0, 56, 84, 56, 0, -56, -84, -56];

export default function Explore() {
  const done = useDoneIds();
  const [view, setView] = useState<View>("path");
  const asked = useQueryParam("item");
  const [open, setOpen] = useState<string | null>(null);
  const [openedAsked, setOpenedAsked] = useState<string | null>(null);
  // A link from elsewhere (the end of a lesson) can open one item's details straight away.
  if (asked && asked !== openedAsked && pathItem(asked)) {
    setOpenedAsked(asked);
    setOpen(asked);
  }
  const next = PATH.find((x) => !done.has(x.id)) ?? null;
  const count = PATH.filter((x) => done.has(x.id)).length;
  const sheetItem = open ? (pathItem(open) ?? null) : null;

  return (
    <Screen className="pt-6 pb-40">
      <PageTitle sub="Go at your own pace. Follow the path in order, or pick one kind of thing. Nothing here is required.">Explore</PageTitle>

      <div className="mt-4 flex items-center gap-3" data-explore-progress>
        <div className="h-3 flex-1 overflow-hidden rounded-full bg-line" aria-hidden>
          <div className="h-full rounded-full bg-tide transition-all" style={{ width: `${(count / PATH.length) * 100}%` }} />
        </div>
        <span className="text-[0.875rem] font-semibold text-muted">
          {count} of {PATH.length} done
        </span>
      </div>

      <div className="-mx-5 mt-5 overflow-x-auto px-5 pb-2 [scrollbar-width:none]" data-explore-chips>
        <div className="flex w-max gap-2" role="group" aria-label="Show">
          {VIEWS.map((v) => {
            const on = view === v;
            const color = v === "path" ? "var(--c-tide)" : KIND[v].color;
            const n = v === "path" ? PATH.length : PATH.filter((x) => x.kind === v).length;
            return (
              <button
                key={v}
                type="button"
                aria-pressed={on}
                onClick={() => setView(v)}
                className="flex min-h-11 items-center gap-1.5 rounded-full border-2 px-4 font-semibold whitespace-nowrap"
                style={on ? { background: color, borderColor: color, color: "#fff" } : { borderColor: "var(--c-line)", background: "var(--c-surface)" }}
                data-explore-chip={v}
              >
                <NodeGlyph name={v === "path" ? "plan" : KIND[v].icon} size={18} color={on ? "#fff" : color} />
                {v === "path" ? "Path" : KIND[v].plural}
                <span className={on ? "opacity-80" : "text-muted"}>{n}</span>
              </button>
            );
          })}
        </div>
      </div>

      {view === "path" ? (
        <WindingPath done={done} next={next} onOpen={setOpen} />
      ) : (
        <ul className="mt-5 space-y-2" data-explore-list={view}>
          {PATH.filter((x) => x.kind === view).map((x) => (
            <li key={x.id}>
              <ItemRow item={x} done={done.has(x.id)} onOpen={() => setOpen(x.id)} />
            </li>
          ))}
        </ul>
      )}

      {view === "practice" && (
        <Link href="/app/tools" className="mt-3 inline-flex min-h-12 items-center px-1 font-semibold text-tide-ink">
          Your skills: stats, favorites, hidden
        </Link>
      )}

      <Card tint="mist" className="mt-10" as="div">
        <p className="text-[0.9375rem]">
          Every lesson and read is based on published research and lists its sources. Talks, podcasts and studies open on other sites; each was checked, with a note where it says more than the evidence does. This is general information, not medical advice.
        </p>
      </Card>

      <ItemSheet item={sheetItem} done={!!sheetItem && done.has(sheetItem.id)} onClose={() => setOpen(null)} />
    </Screen>
  );
}

function WindingPath({ done, next, onOpen }: { done: Set<string>; next: PathItem | null; onOpen: (id: string) => void }) {
  const nextRef = useRef<HTMLLIElement>(null);
  const nextId = next?.id;
  // Land on the next step, not the top of a long path.
  useEffect(() => {
    if (nextId && done.size > 0) nextRef.current?.scrollIntoView({ block: "center" });
    // Only when the path first shows, not every time something is marked done.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  let k = 0;
  return (
    <div className="mt-6 space-y-10" data-explore-path>
      {STRETCHES.map((s, si) => {
        const color = UNIT_COLORS[si % UNIT_COLORS.length];
        const n = s.items.filter((x) => done.has(x.id)).length;
        return (
          <section key={s.id} aria-label={s.title} data-stretch={s.id}>
            <div className="rounded-[var(--radius-card)] px-5 py-4 text-white" style={{ background: color }}>
              <p className="text-[0.8125rem] font-bold opacity-85">
                Part {si + 1} · {n} of {s.items.length} done
              </p>
              <h2 className="font-display text-[1.375rem] leading-tight">{s.title}</h2>
              <p className="mt-0.5 text-[0.9375rem] opacity-90">{s.blurb}</p>
            </div>
            <ol className="mt-16 flex flex-col items-center gap-7">
              {s.items.map((x) => {
                const off = WIND[k++ % WIND.length];
                const isNext = x.id === nextId;
                const isDone = done.has(x.id);
                return (
                  <li key={x.id} ref={isNext ? nextRef : undefined} className="flex flex-col items-center" style={{ transform: `translateX(${off}px)` }} data-path-item={x.id} data-state={isDone ? "done" : isNext ? "current" : "open"}>
                    <PathNode
                      state={isDone ? "done" : isNext ? "current" : "open"}
                      color={KIND[x.kind].color}
                      icon={KIND[x.kind].icon}
                      size={isNext ? 76 : 66}
                      bubble={isNext ? (done.size ? "NEXT" : "START") : undefined}
                      label={`${itemTitle(x)}. ${isDone ? "Done" : "Open"}`}
                      onClick={() => onOpen(x.id)}
                    />
                    <span className={`mt-3 max-w-[11rem] text-center text-[0.8125rem] leading-tight ${isNext ? "font-bold" : "text-muted"}`}>{itemTitle(x)}</span>
                  </li>
                );
              })}
            </ol>
          </section>
        );
      })}
      <p className="text-center text-muted" data-path-end>
        That&apos;s the whole path. Anything on it can be opened again.
      </p>
    </div>
  );
}
