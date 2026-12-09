"use client";
/**
 * The course as a level path, top to bottom: one coloured banner per unit (module), round level
 * buttons that zigzag down, a START bubble on the next one, gray locked levels after it.
 */
import { useEffect, useRef, useState } from "react";
import { getSession, PLACES } from "@content/course";
import type { ModuleNumber } from "@content/types";
import { Milo } from "@/components/art";
import { ButtonLink, Sheet } from "@/components/ui";
import { PathNode, UNIT_COLORS, edgeOf, type NodeIconName, type NodeState } from "@/components/path";
import { useAppData } from "@/components/shell";
import { Home } from "@/components/home";
import { DAILY_LEVELS, moduleOrderOf, nextFinishLine, projectedDays, unitTitle } from "@/lib/calendar";
import { formatDay } from "@/lib/appday";
import type { Unit } from "@/lib/types";

/** Zigzag offsets in px, repeating: centre, right, far right, right, centre, left, far left, left. */
const ZIG = [0, 52, 78, 52, 0, -52, -78, -52];

const KIND_ICON: Record<Unit["kind"], NodeIconName> = {
  session: "lesson",
  apply: "apply",
  review: "review",
  practice: "practice",
  targeted: "review",
  graduation: "trophy",
};
const KIND_NAME: Record<Unit["kind"], string> = {
  session: "Lesson",
  apply: "Real-world task",
  review: "Weekly review",
  practice: "Practice",
  targeted: "Review",
  graduation: "Graduation",
};

type Picked = { u: Unit; state: NodeState; color: string; when: string | null; level: string };

export default function Course() {
  const { raw, d } = useAppData();
  const course = d.course;
  const [picked, setPicked] = useState<Picked | null>(null);
  const currentRef = useRef<HTMLDivElement>(null);
  // Which unit's banner has scrolled under the top edge; null while the first banner is in view.
  const [inUnit, setInUnit] = useState<number | null>(null);
  useEffect(() => {
    currentRef.current?.scrollIntoView({ block: "center" });
    const onScroll = () => {
      let found: number | null = null;
      document.querySelectorAll<HTMLElement>("[data-unit-banner]").forEach((el) => {
        if (el.getBoundingClientRect().bottom < 8) found = Number(el.dataset.unitBanner);
      });
      setInUnit(found);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  if (!course) return null;
  const order = moduleOrderOf(course);
  const finish = nextFinishLine(course);
  const projected = projectedDays(course, d.today);
  const title = (u: Unit) => unitTitle(u, (m, n) => getSession(m, n).title);
  const doneToday = course.unitDays.at(-1) === d.today && !course.halfDone;
  const canStartNow = !d.paused && !course.graduatedDay && (!doneToday || d.canStart);

  // Group units by unit (module) in course order; graduation is its own last group.
  const groups: { key: string; module: ModuleNumber | null; n: number; units: { u: Unit; idx: number }[] }[] = [];
  course.units.forEach((u, idx) => {
    const key = u.kind === "graduation" ? "grad" : `m${u.module}`;
    let g = groups.at(-1);
    if (!g || g.key !== key) {
      g = { key, module: u.kind === "graduation" ? null : (u.module as ModuleNumber), n: u.kind === "graduation" ? 7 : order.indexOf(u.module as ModuleNumber) + 1, units: [] };
      groups.push(g);
    }
    g.units.push({ u, idx });
  });

  const stateOf = (idx: number): NodeState => (course.completed[course.units[idx].id] ? "done" : idx === course.position ? "current" : "locked");
  const colorOf = (n: number) => UNIT_COLORS[Math.min(n, 7) - 1];
  const curGroup = inUnit == null ? null : groups[inUnit];
  const curColor = curGroup ? colorOf(curGroup.n) : UNIT_COLORS[0];
  let zig = 0;

  return (
    <div className="pb-40">
      {/* Sticky banner for the unit you're in, like a chapter heading. */}
      <header
        className={`sticky top-0 z-30 px-3 pt-3 pb-2 transition-opacity duration-200 ${curGroup ? "opacity-100" : "pointer-events-none opacity-0"}`}
        style={{ background: "var(--c-course-bg)", marginBottom: -72 }}
        aria-hidden={!curGroup}
      >
        <div className="mx-auto flex max-w-[34rem] items-center justify-between gap-3 rounded-2xl px-4 py-3 text-white" style={{ background: curColor, boxShadow: `0 4px 0 0 ${edgeOf(curColor)}` }}>
          <div className="min-w-0">
            <p className="text-[0.8125rem] font-extrabold tracking-wide uppercase opacity-90">
              {curGroup?.module ? `Unit ${curGroup.n}` : "Finish line"}
            </p>
            <p className="font-display truncate text-lg leading-tight">{curGroup?.module ? PLACES[curGroup.module].place : "Graduation"}</p>
          </div>
          {finish && <p className="shrink-0 text-right text-[0.8125rem] font-semibold opacity-90">{finish.count} {finish.count === 1 ? "level" : "levels"}<br />to {finish.label}</p>}
        </div>
      </header>

      <div className="mx-auto max-w-[34rem] px-4">
        <div className="pt-4">
          <Home part="learn" />
        </div>
        {/* Day one: building the plan already counts. */}
        <div className="mt-6 flex flex-col items-center">
          <PathNode state="done" color={UNIT_COLORS[0]} icon="plan" label={`Your plan, built ${formatDay(d.start)}. Done`} size={64} href="/plan" />
          <p className="mt-3 text-center text-[0.875rem] font-semibold text-muted">Your plan · built {formatDay(d.start, { month: "short", day: "numeric" })}</p>
        </div>

        {groups.map((g, gi) => {
          const color = colorOf(g.n);
          const doneCount = g.units.filter(({ idx }) => stateOf(idx) === "done").length;
          return (
            <section key={`${g.key}-${gi}`} className="mt-10" aria-label={g.module ? `Unit ${g.n}, ${PLACES[g.module].place}` : "Graduation"}>
              <div data-unit-banner={gi} className="rounded-2xl px-5 py-4 text-white" style={{ background: color, boxShadow: `0 5px 0 0 ${edgeOf(color)}` }}>
                <p className="text-[0.8125rem] font-extrabold tracking-wide uppercase opacity-90">{g.module ? `Unit ${g.n}` : "Finish line"}</p>
                <h2 className="font-display text-[1.375rem] leading-tight">{g.module ? PLACES[g.module].place : "Graduation"}</h2>
                <p className="mt-0.5 text-[0.9375rem] opacity-95">{g.module ? PLACES[g.module].idea : "See what changed, in your own numbers"}</p>
                {g.module && (
                  <div className="mt-3 flex items-center gap-2">
                    <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-white/30">
                      <div className="h-full rounded-full bg-white" style={{ width: `${(doneCount / g.units.length) * 100}%` }} />
                    </div>
                    <span className="text-[0.8125rem] font-bold">
                      {doneCount}/{g.units.length}
                    </span>
                  </div>
                )}
              </div>

              <ol className="relative mt-10 flex flex-col items-center gap-9">
                {g.units.map(({ u, idx }, k) => {
                  const st = stateOf(idx);
                  const x = ZIG[zig++ % ZIG.length];
                  const when = st === "locked" && projected[idx - course.position] ? formatDay(projected[idx - course.position]) : null;
                  const level = `${KIND_NAME[u.kind]} · level ${k + 1} of ${g.units.length}`;
                  const isNext = st === "current";
                  const startable = isNext && canStartNow;
                  const label = `${title(u)}. ${st === "done" ? "Done" : isNext ? (startable ? "Start" : "Up next") : "Locked"}`;
                  return (
                    <li key={u.id} className="relative flex flex-col items-center" style={{ transform: `translateX(${x}px)` }}>
                      <div ref={isNext ? currentRef : undefined} className={isNext ? "mt-6" : ""}>
                        <PathNode
                          state={st}
                          color={color}
                          icon={KIND_ICON[u.kind]}
                          label={label}
                          size={u.kind === "graduation" ? 88 : 76}
                          bubble={isNext ? (startable ? "START" : course.graduatedDay ? undefined : "TOMORROW") : undefined}
                          href={startable ? "/session" : undefined}
                          onClick={startable ? undefined : () => setPicked({ u, state: st, color, when, level })}
                        />
                      </div>
                      {isNext && (
                        <p className="mt-4 max-w-[15rem] text-center text-[0.9375rem] font-bold" style={{ color: "var(--c-text)" }}>
                          {title(u)}
                        </p>
                      )}
                      {isNext && raw.settings.milo && (
                        <span className="pointer-events-none absolute top-6" style={{ [x > 0 ? "right" : "left"]: "calc(100% + 18px)" }} aria-hidden>
                          <Milo pose="paddling" size={64} />
                        </span>
                      )}
                    </li>
                  );
                })}
              </ol>
            </section>
          );
        })}
      </div>

      <Sheet open={!!picked} onClose={() => setPicked(null)} title={picked ? title(picked.u) : ""}>
        {picked && (
          <>
            <p className="text-[0.8125rem] font-extrabold tracking-wide uppercase" style={{ color: picked.color }}>
              {picked.level}
            </p>
            {picked.state === "done" ? (
              <>
                <p className="mt-2">Done. You can reread the lessons any time.</p>
                {picked.u.kind === "session" && picked.u.sessions && (
                  <ButtonLink href={`/learn#m${picked.u.module}s${picked.u.sessions[0]}`} full tone="secondary" className="mt-4">
                    Reread in Learn
                  </ButtonLink>
                )}
              </>
            ) : picked.state === "current" ? (
              <p className="mt-2">{d.paused ? "The course is paused. Resume it in Settings on the Me tab." : `You've done ${DAILY_LEVELS} levels today. This one opens tomorrow.`}</p>
            ) : (
              <p className="mt-2">
                Locked. Finish the level before it to open this one. You can do up to {DAILY_LEVELS} levels a day, and missed days never count against you.
              </p>
            )}
          </>
        )}
      </Sheet>
    </div>
  );
}
