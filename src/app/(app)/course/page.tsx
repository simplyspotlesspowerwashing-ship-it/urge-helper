"use client";
/**
 * The Voyage path. Read bottom to top: the course starts at night ("Your plan", already gold)
 * and climbs to dawn. Flat color bands per place, not a gradient.
 */
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { getSession, PLACES } from "@content/course";
import type { ModuleNumber } from "@content/types";
import { Milo } from "@/components/art";
import { Sheet } from "@/components/ui";
import { useAppData } from "@/components/shell";
import { moduleOrderOf, nextFinishLine, projectedDays, unitTitle } from "@/lib/calendar";
import { formatDay } from "@/lib/appday";
import type { Unit } from "@/lib/types";

/** Night to dawn, one flat band per stop (index 0 = first place, 6 = graduation). */
const BANDS = ["#1b2a3a", "#22364a", "#2b4459", "#3a5468", "#5b6878", "#a08479", "#e9b98a"];
const BAND_INK = ["#e8eef2", "#e8eef2", "#e8eef2", "#e8eef2", "#f5f1ea", "#1c2630", "#1c2630"];

type NodeState = "done" | "current" | "upcoming";

function NodeIcon({ kind, state }: { kind: Unit["kind"] | "plan"; state: NodeState }) {
  const fill = state === "done" ? "var(--c-dawn)" : state === "current" ? "var(--c-surface)" : "transparent";
  const stroke = state === "upcoming" ? "currentColor" : "var(--c-dawn-edge, #8c6220)";
  const common = { fill, stroke, strokeWidth: 3 } as const;
  switch (kind) {
    case "apply":
      return (
        <svg viewBox="0 0 48 48" width="40" height="40" aria-hidden>
          <path d="M14 42V8" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
          <path d="M15 9h20l-5 7 5 7H15z" {...common} strokeLinejoin="round" />
        </svg>
      );
    case "review":
      return (
        <svg viewBox="0 0 48 48" width="44" height="44" aria-hidden>
          <path d="M18 42l3-26h6l3 26z" {...common} strokeLinejoin="round" />
          <rect x="19" y="9" width="10" height="7" rx="2" {...common} />
          <path d="M24 5v4" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case "practice":
    case "targeted":
      return (
        <svg viewBox="0 0 48 48" width="40" height="40" aria-hidden>
          <path d="M24 8c9 0 16 8 16 18 0 7-4 12-16 12S8 33 8 26C8 16 15 8 24 8z" {...common} />
          <path d="M24 12v24M17 15l3 20M31 15l-3 20" stroke="currentColor" strokeWidth="2" opacity="0.6" />
        </svg>
      );
    case "graduation":
      return (
        <svg viewBox="0 0 48 48" width="48" height="48" aria-hidden>
          <circle cx="24" cy="24" r="12" {...common} />
          <path d="M24 3v6M24 39v6M3 24h6M39 24h6M9 9l4 4M35 35l4 4M39 9l-4 4M9 39l4-4" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 48 48" width="48" height="48" aria-hidden>
          <circle cx="24" cy="24" r="18" {...common} />
          <circle cx="24" cy="24" r="8" fill="none" stroke={state === "upcoming" ? "currentColor" : stroke} strokeWidth="3" />
          <path d="M24 6v10M24 32v10M6 24h10M32 24h10" stroke={state === "upcoming" ? "currentColor" : stroke} strokeWidth="3" />
        </svg>
      );
  }
}

export default function Course() {
  const { raw, d } = useAppData();
  const course = d.course;
  const [preview, setPreview] = useState<{ title: string; when: string } | null>(null);
  const currentRef = useRef<HTMLLIElement>(null);
  useEffect(() => {
    currentRef.current?.scrollIntoView({ block: "center" });
  }, []);
  if (!course) return null;
  const order = moduleOrderOf(course);
  const finish = nextFinishLine(course);
  const projected = projectedDays(course, d.today);
  const title = (u: Unit) => unitTitle(u, (m, n) => getSession(m, n).title);

  // Group units by place, in course order; graduation is its own last group.
  const groups: { key: string; module: ModuleNumber | null; band: number; units: { u: Unit; idx: number }[] }[] = [];
  course.units.forEach((u, idx) => {
    const key = u.kind === "graduation" ? "grad" : `m${u.module}`;
    let g = groups.find((x) => x.key === key && x === groups.at(-1));
    if (!g) {
      const band = u.kind === "graduation" ? 6 : Math.max(0, order.indexOf(u.module as ModuleNumber));
      g = { key, module: u.kind === "graduation" ? null : (u.module as ModuleNumber), band, units: [] };
      groups.push(g);
    }
    g.units.push({ u, idx });
  });

  const stateOf = (idx: number): NodeState => (course.completed[course.units[idx].id] ? "done" : idx === course.position ? "current" : "upcoming");

  return (
    <div className="pb-40">
      <header className="sticky top-0 z-30 border-b border-line bg-bg/95 px-4 py-3 backdrop-blur">
        <div className="mx-auto max-w-[34rem]">
          <h1 className="font-display text-xl">Your voyage</h1>
          <p className="text-[0.9375rem] text-muted">
            {course.graduatedDay ? "Course complete. You're on the Coastline now." : finish ? `${finish.count} ${finish.count === 1 ? "session" : "sessions"} to ${finish.label}` : ""}
          </p>
        </div>
      </header>
      <ol className="flex flex-col-reverse" aria-label="Course path, first stop at the bottom">
        {/* First node: Your plan, already done. */}
        <li style={{ background: BANDS[0], color: BAND_INK[0] }} className="py-8">
          <div className="mx-auto flex max-w-[34rem] items-center gap-4 px-6">
            <NodeIcon kind="plan" state="done" />
            <div>
              <p className="font-display text-lg">Your plan</p>
              <p className="text-sm opacity-80">Built {formatDay(d.start)}</p>
            </div>
          </div>
        </li>
        {groups.map((g, gi) => (
          <li key={`${g.key}-${gi}`} style={{ background: BANDS[g.band], color: BAND_INK[g.band] }}>
            <ol className="mx-auto flex max-w-[34rem] flex-col-reverse px-6 py-6">
              <li className="mb-2">
                <div className="rounded-[var(--radius-card)] border-2 border-current/20 p-4">
                  <p className="text-xs font-bold tracking-wider uppercase opacity-75">{g.module ? `Module ${g.band + 1}` : "Dawn"}</p>
                  <p className="font-display text-xl">{g.module ? PLACES[g.module].place : "Graduation"}</p>
                  <p className="text-sm opacity-80">{g.module ? PLACES[g.module].idea : "What changed, in numbers"}</p>
                </div>
              </li>
              {g.units.map(({ u, idx }, k) => {
                const st = stateOf(idx);
                const offset = ["ml-0", "ml-16", "ml-28", "ml-16"][k % 4];
                const label = `${title(u)}, ${st === "done" ? "done" : st === "current" ? "current" : "upcoming"}`;
                const inner = (
                  <span className={`flex items-center gap-3 ${st === "current" ? "anim-bob" : ""}`}>
                    <NodeIcon kind={u.kind} state={st} />
                    <span className="text-left">
                      <span className="block font-semibold">{title(u)}</span>
                      {st === "upcoming" && projected[idx - course.position] && <span className="block text-sm opacity-75">{formatDay(projected[idx - course.position])}</span>}
                      {st === "current" && <span className="block text-sm font-bold">Today</span>}
                    </span>
                    {st === "current" && raw.settings.milo && <Milo pose="paddling" size={56} />}
                  </span>
                );
                const doneHref = u.kind === "session" && u.sessions ? `/learn#m${u.module}s${u.sessions[0]}` : null;
                return (
                  <li key={u.id} ref={st === "current" ? currentRef : undefined} className={`my-2 ${offset}`}>
                    {st === "current" && !course.graduatedDay ? (
                      <Link href="/session" aria-label={label} className="inline-flex min-h-12 items-center">
                        {inner}
                      </Link>
                    ) : st === "done" && doneHref ? (
                      <Link href={doneHref} aria-label={`${label}. Reopen in Learn`} className="inline-flex min-h-12 items-center">
                        {inner}
                      </Link>
                    ) : (
                      <button
                        type="button"
                        aria-label={label}
                        className="inline-flex min-h-12 items-center"
                        onClick={() => setPreview({ title: title(u), when: st === "done" ? "Done" : projected[idx - course.position] ? `Planned for ${formatDay(projected[idx - course.position])}` : "" })}
                      >
                        {inner}
                      </button>
                    )}
                  </li>
                );
              })}
            </ol>
          </li>
        ))}
      </ol>
      <Sheet open={!!preview} onClose={() => setPreview(null)} title={preview?.title ?? ""}>
        <p className="text-muted">{preview?.when}</p>
        <p className="mt-2">The course opens one stop a day. Missed days never count against you: it waits.</p>
      </Sheet>
    </div>
  );
}
