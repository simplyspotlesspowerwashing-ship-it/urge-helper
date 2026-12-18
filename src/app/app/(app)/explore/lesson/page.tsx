"use client";
/**
 * One Explore lesson: the same cards as the course, your place saved on every card, written
 * answers kept by id, then the short version, its sources, and what's next on the Explore path.
 */
import { useEffect, useMemo, useState } from "react";
import { exploreLesson } from "@content/explore-lessons";
import { pathItem } from "@content/explore-path";
import { BackLink, Button, ButtonLink, Card, Empty, Eyebrow, Screen } from "@/components/ui";
import { LessonCardView } from "@/components/lesson-cards";
import { UpNext, lessonMinutes } from "@/components/explore-item";
import { useAppData } from "@/components/shell";
import { earnLight } from "@/lib/actions";
import { markDone, useDoneIds } from "@/lib/explore";
import { feedback } from "@/lib/feel";
import { useQueryParam } from "@/lib/hooks";

const PLACE_KEY = "uh-explore-place";

function readPlace(id: string): number {
  try {
    const v = JSON.parse(localStorage.getItem(PLACE_KEY) ?? "null") as { id?: string; card?: number } | null;
    return v?.id === id && typeof v.card === "number" ? v.card : 0;
  } catch {
    return 0;
  }
}

export default function ExploreLesson() {
  const id = useQueryParam("id") ?? "";
  const l = exploreLesson(id);
  if (!l) {
    return (
      <Screen className="pt-6 pb-40">
        <BackLink href="/app/explore">Explore</BackLink>
        <Empty title="That lesson isn't here">It may have moved. Everything is on the Explore path.</Empty>
      </Screen>
    );
  }
  return <Lesson key={l.id} id={l.id} />;
}

function Lesson({ id }: { id: string }) {
  const l = exploreLesson(id)!;
  const { raw } = useAppData();
  const done = useDoneIds();
  const [c, setCRaw] = useState(() => Math.min(readPlace(id), l.cards.length - 1));
  const [ready, setReady] = useState<Set<number>>(() => new Set(Array.from({ length: c }, (_, k) => k)));
  const [finished, setFinished] = useState<null | { gained: number }>(null);
  const readyFns = useMemo(() => l.cards.map((_, k) => () => setReady((r) => (r.has(k) ? r : new Set(r).add(k)))), [l.cards]);
  const total = l.cards.length;
  const last = c === total - 1;

  const setC = (k: number) => {
    setCRaw(k);
    try {
      localStorage.setItem(PLACE_KEY, JSON.stringify({ id, card: k }));
    } catch {
      /* storage blocked: the place just isn't kept */
    }
    window.scrollTo({ top: 0 });
  };

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [finished]);

  const finish = async () => {
    const before = done.has(`lesson:${id}`);
    markDone(`lesson:${id}`);
    try {
      localStorage.removeItem(PLACE_KEY);
    } catch {
      /* nothing to clear */
    }
    const gained = before ? 0 : await earnLight("explore");
    feedback("done");
    setFinished({ gained });
  };

  if (finished) {
    return (
      <Screen className="pt-6 pb-40">
        <BackLink href="/app/explore">Explore</BackLink>
        <div data-explore-lesson-done>
          <Eyebrow>Lesson done</Eyebrow>
          <h1 className="font-display text-[1.75rem] leading-tight">{l.title}</h1>
          {finished.gained > 0 && (
            <p className="mt-2 font-semibold text-tide-ink" data-gained>
              +{finished.gained} light
            </p>
          )}
          <Card tint="dawn" className="mt-6" as="div">
            <p className="text-[0.8125rem] font-bold text-dawn-ink">The short version</p>
            <p className="font-display mt-1 text-lg leading-snug">{l.takeaway}</p>
          </Card>
          <section aria-labelledby="sources" className="mt-6">
            <h2 id="sources" className="text-[1.0625rem]">
              Sources
            </h2>
            <ul className="mt-2 space-y-2 text-[0.875rem] text-muted">
              {l.sources.map((s) => (
                <li key={s.href}>
                  <a href={s.href} target="_blank" rel="noopener noreferrer" className="underline decoration-line underline-offset-2">
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </section>
          <UpNext after={`lesson:${id}`} className="mt-8" />
          <ButtonLink href="/app/explore" tone="secondary" full className="mt-3">
            Back to the path
          </ButtonLink>
        </div>
      </Screen>
    );
  }

  const item = pathItem(`lesson:${id}`);
  return (
    <Screen className="pt-6 pb-40">
      <BackLink href="/app/explore">Explore</BackLink>
      <article data-explore-lesson={id}>
        <Eyebrow>Explore lesson</Eyebrow>
        <h1 className="font-display text-[1.75rem] leading-tight">{l.title}</h1>
        <p className="mt-1 text-[0.875rem] text-muted">About {lessonMinutes(l)} minutes · your place saves as you go</p>
        <div className="mt-5 min-h-[12rem]" aria-live="polite">
          {l.cards.map((card, k) => {
            const key = typeof card !== "string" && card.t === "think" && card.id ? card.id : `x-${id}-c${k}`;
            return (
              <div key={k} hidden={k !== c} className="anim-rise" data-card={k}>
                <LessonCardView card={card} keyLine={l.keyLine} active={k === c} mine={raw.meta} noteKey={key} note={raw.meta.thinkNotes?.[key]?.text} notes={raw.meta.thinkNotes} onReady={readyFns[k]} onLight={() => {}} />
              </div>
            );
          })}
        </div>
        <div className="mt-6 flex items-center justify-center gap-1.5" aria-label={`Card ${c + 1} of ${total}`}>
          {l.cards.map((_, k) => (
            <span key={k} className={`h-2 rounded-full transition-all ${k === c ? "w-6 bg-tide" : k < c ? "w-2 bg-tide/50" : "w-2 bg-line"}`} />
          ))}
        </div>
        <div className="mt-6 flex gap-3">
          {c > 0 && (
            <Button tone="secondary" onClick={() => setC(c - 1)}>
              Back
            </Button>
          )}
          <Button full disabled={!ready.has(c)} onClick={() => (last ? void finish() : setC(c + 1))}>
            {last ? "Finish" : "Next"}
          </Button>
        </div>
        {item && done.has(item.id) && <p className="mt-4 text-center text-[0.875rem] text-muted">You&apos;ve done this one before. Going through it again is fine.</p>}
      </article>
    </Screen>
  );
}
