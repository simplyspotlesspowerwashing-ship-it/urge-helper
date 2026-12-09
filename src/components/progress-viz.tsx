"use client";
/**
 * Progress page graphics: course ring, stat tiles, a 5-week day calendar, and faint placeholder
 * charts for empty states (clearly labelled as examples, never as data).
 */
import type { ReactNode } from "react";
import { addDays, diffDays, formatDay } from "@/lib/appday";
import type { DayKey } from "@/lib/appday";

export function CourseRing({ done, total, title, sub, color = "var(--c-tide)", children }: { done: number; total: number; title: string; sub: string; color?: string; children?: ReactNode }) {
  const pct = total ? Math.min(1, done / total) : 0;
  const r = 52;
  const c = 2 * Math.PI * r;
  return (
    <div className="flex items-center gap-5">
      <div className="relative shrink-0" style={{ width: 128, height: 128 }}>
        <svg viewBox="0 0 128 128" width={128} height={128} role="img" aria-label={`${title}: ${Math.round(pct * 100)} percent`}>
          <circle cx="64" cy="64" r={r} fill="none" stroke="var(--c-line)" strokeWidth="14" />
          <circle
            cx="64"
            cy="64"
            r={r}
            fill="none"
            stroke={color}
            strokeWidth="14"
            strokeLinecap="round"
            strokeDasharray={`${pct * c} ${c}`}
            transform="rotate(-90 64 64)"
            style={{ transition: "stroke-dasharray 600ms ease" }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          {children ?? (
            <>
              <span className="font-display text-[1.75rem] leading-none">{Math.round(pct * 100)}%</span>
            </>
          )}
        </div>
      </div>
      <div className="min-w-0">
        <p className="font-display text-[1.25rem] leading-tight">{title}</p>
        <p className="mt-1 text-[0.9375rem] text-muted">{sub}</p>
      </div>
    </div>
  );
}

/** A bordered tile with a coloured icon disc, value and label. */
export function StatTile({ icon, value, label, color }: { icon: ReactNode; value: ReactNode; label: string; color: string }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border-2 border-line bg-surface px-3 py-3">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full" style={{ background: `color-mix(in oklab, ${color} 16%, var(--c-surface))`, color }}>
        {icon}
      </span>
      <span className="min-w-0">
        <span className="font-display block text-[1.375rem] leading-none">{value}</span>
        <span className="mt-1 block text-[0.8125rem] leading-tight text-muted">{label}</span>
      </span>
    </div>
  );
}

const WD = ["M", "T", "W", "T", "F", "S", "S"];

/** Mon=0 … Sun=6 for a DayKey. */
function weekdayOf(day: DayKey) {
  return (new Date(`${day}T12:00:00`).getDay() + 6) % 7;
}

/**
 * The last five weeks as a calendar. Clean days are a filled disc with a check, lapse days a soft
 * outlined disc, days with practice but no confirmation a dot. Days before the start stay blank.
 */
export function DayCalendar({ today, start, map, active }: { today: DayKey; start: DayKey; map: Map<DayKey, boolean>; active: Set<DayKey> }) {
  // From the week you started, up to five weeks back; no empty weeks before day one.
  const weeksBack = Math.min(4, Math.max(0, Math.floor((diffDays(start, today) + weekdayOf(start)) / 7)));
  const first = addDays(today, -(weekdayOf(today) + 7 * weeksBack));
  const days = Array.from({ length: 7 * (weeksBack + 1) }, (_, i) => addDays(first, i));
  const cell = (day: DayKey) => {
    const future = diffDays(today, day) > 0;
    const before = diffDays(start, day) < 0;
    const v = map.get(day);
    const isToday = day === today;
    const label = `${formatDay(day)}: ${future || before ? "" : v === false ? "clean" : v === true ? "lapse" : active.has(day) ? "practice, not confirmed" : "no check-in"}`;
    let body: ReactNode = null;
    let style: React.CSSProperties = {};
    if (future || before) {
      style = { background: "transparent" };
    } else if (v === false) {
      style = { background: "var(--c-tide)", color: "#fff" };
      body = (
        <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3.5 8.5l3 3 6-7" />
        </svg>
      );
    } else if (v === true) {
      style = { background: "color-mix(in oklab, var(--c-ember) 14%, var(--c-surface))", boxShadow: "inset 0 0 0 2px color-mix(in oklab, var(--c-ember) 55%, var(--c-surface))" };
    } else {
      style = { background: "var(--c-surface-2)" };
      if (active.has(day)) body = <span className="h-1.5 w-1.5 rounded-full" style={{ background: "var(--c-dawn)" }} />;
    }
    return (
      <span key={day} role="img" aria-label={label} title={label} className="flex aspect-square items-center justify-center">
        <span
          className={`flex h-[78%] w-[78%] items-center justify-center rounded-full text-[0.6875rem] ${isToday ? "outline-2 outline-offset-2 outline-text" : ""}`}
          style={style}
        >
          {body ?? (future || before ? <span className="text-muted/40">{Number(day.slice(8))}</span> : null)}
        </span>
      </span>
    );
  };
  return (
    <div>
      <div className="grid grid-cols-7 gap-1">
        {WD.map((w, i) => (
          <span key={i} className="pb-1 text-center text-[0.75rem] font-semibold text-muted">
            {w}
          </span>
        ))}
        {days.map(cell)}
      </div>
      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[0.8125rem] text-muted">
        <Legend swatch={<span className="h-3 w-3 rounded-full" style={{ background: "var(--c-tide)" }} />}>Clean</Legend>
        <Legend swatch={<span className="h-3 w-3 rounded-full" style={{ background: "color-mix(in oklab, var(--c-ember) 14%, var(--c-surface))", boxShadow: "inset 0 0 0 2px color-mix(in oklab, var(--c-ember) 55%, var(--c-surface))" }} />}>Lapse</Legend>
        <Legend swatch={<span className="flex h-3 w-3 items-center justify-center rounded-full bg-surface-2"><span className="h-1 w-1 rounded-full" style={{ background: "var(--c-dawn)" }} /></span>}>Practised</Legend>
        <Legend swatch={<span className="h-3 w-3 rounded-full bg-surface-2" />}>Not confirmed</Legend>
      </div>
    </div>
  );
}

function Legend({ swatch, children }: { swatch: ReactNode; children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      {swatch}
      {children}
    </span>
  );
}

/** A faint example chart behind an empty state, marked "Example" so it never reads as data. */
export function GhostChart({ kind, title, children }: { kind: "line" | "bar" | "heat"; title: string; children: ReactNode }) {
  return (
    <div>
      <p className="font-semibold">{title}</p>
      <div className="relative mt-2">
        <svg viewBox="0 0 320 120" className="w-full opacity-60" aria-hidden>
          {[20, 60, 100].map((y) => (
            <line key={y} x1="0" x2="320" y1={y} y2={y} stroke="var(--c-line)" strokeWidth="1" />
          ))}
          {kind === "line" && <path d="M10 40 L60 55 L110 48 L160 70 L210 66 L260 84 L310 90" fill="none" stroke="var(--c-muted)" strokeWidth="2.5" strokeDasharray="6 6" strokeLinecap="round" />}
          {kind === "bar" &&
            [3, 4, 2, 5, 4, 6, 5, 6].map((v, i) => <rect key={i} x={12 + i * 38} y={100 - v * 13} width="26" height={v * 13} rx="4" fill="none" stroke="var(--c-muted)" strokeWidth="2" strokeDasharray="4 4" />)}
          {kind === "heat" &&
            Array.from({ length: 24 }, (_, i) => (
              <rect key={i} x={10 + (i % 6) * 50} y={8 + Math.floor(i / 6) * 28} width="44" height="22" rx="4" fill="var(--c-muted)" opacity={[0.15, 0.3, 0.5, 0.2][(i * 7) % 4]} />
            ))}
        </svg>
        <span className="absolute top-1 right-1 rounded-full bg-surface-2 px-2 py-0.5 text-[0.6875rem] font-bold tracking-wide text-muted uppercase">Example</span>
        <div className="absolute inset-0 flex items-center justify-center px-6">
          <p className="rounded-xl bg-surface/90 px-3 py-2 text-center text-[0.9375rem] text-muted">{children}</p>
        </div>
      </div>
    </div>
  );
}
