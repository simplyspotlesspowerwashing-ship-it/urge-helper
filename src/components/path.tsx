"use client";
/**
 * Level path pieces, used by the Course map and Today: big round 3D buttons, a bouncing START
 * bubble on the next one, gray for locked. One colour per unit (module).
 */
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";

/** done: finished. current: the next step (ring + bubble). open: available, not next. locked: not yet. */
export type NodeState = "done" | "current" | "open" | "locked";

import { UNIT_COLORS, edgeOf } from "@/lib/unit-colors";
export { UNIT_COLORS, edgeOf };

export type NodeIconName = "lesson" | "practice" | "review" | "apply" | "trophy" | "plan" | "sun" | "moon" | "check" | "lock" | "chest";

export function NodeGlyph({ name, size = 34, color = "currentColor" }: { name: NodeIconName; size?: number; color?: string }) {
  const p = { width: size, height: size, viewBox: "0 0 32 32", "aria-hidden": true, fill: "none", stroke: color, strokeWidth: 3, strokeLinecap: "round", strokeLinejoin: "round" } as const;
  switch (name) {
    case "check":
      return (
        <svg {...p}>
          <path d="M7 16.5l6 6L25 10" strokeWidth="4" />
        </svg>
      );
    case "lock":
      return (
        <svg {...p}>
          <rect x="8" y="14" width="16" height="12" rx="3" fill={color} stroke="none" />
          <path d="M11 14v-3a5 5 0 0 1 10 0v3" />
        </svg>
      );
    case "lesson":
      return (
        <svg {...p}>
          <path d="M16 4l3.6 7.4 8.1 1.2-5.9 5.7 1.4 8.1L16 22.6l-7.2 3.8 1.4-8.1-5.9-5.7 8.1-1.2z" fill={color} stroke="none" />
        </svg>
      );
    case "practice":
      return (
        <svg {...p}>
          <path d="M3 16c3-5 6-5 9 0s6 5 9 0 6-5 8-2" strokeWidth="3.5" />
          <path d="M3 23c3-5 6-5 9 0s6 5 9 0 6-5 8-2" strokeWidth="3.5" opacity="0.6" />
        </svg>
      );
    case "review":
      return (
        <svg {...p}>
          <path d="M26 16a10 10 0 1 1-3-7.1" strokeWidth="3.5" />
          <path d="M26 5v6h-6" strokeWidth="3.5" />
        </svg>
      );
    case "apply":
      return (
        <svg {...p}>
          <path d="M9 28V5" strokeWidth="3.5" />
          <path d="M10 6h15l-4 5 4 5H10z" fill={color} stroke="none" />
        </svg>
      );
    case "chest":
      return (
        <svg {...p}>
          <path d="M5 14v-2a6 6 0 0 1 6-6h10a6 6 0 0 1 6 6v2z" fill={color} stroke="none" />
          <rect x="5" y="15" width="22" height="12" rx="2.5" fill={color} stroke="none" />
          <rect x="14" y="13" width="4" height="6" rx="1" fill={color === "#fff" ? "rgba(0,0,0,0.25)" : "#fff"} stroke="none" />
        </svg>
      );
    case "trophy":
      return (
        <svg {...p}>
          <path d="M10 5h12v7a6 6 0 0 1-12 0z" fill={color} stroke="none" />
          <path d="M10 8H6a4 4 0 0 0 4 5M22 8h4a4 4 0 0 1-4 5M16 18v5M11 27h10" />
        </svg>
      );
    case "plan":
      return (
        <svg {...p}>
          <rect x="7" y="5" width="18" height="23" rx="3" />
          <path d="M11 12h10M11 17h10M11 22h6" />
        </svg>
      );
    case "sun":
      return (
        <svg {...p}>
          <circle cx="16" cy="16" r="6" fill={color} stroke="none" />
          <path d="M16 3v3M16 26v3M3 16h3M26 16h3M6.8 6.8l2.1 2.1M23.1 23.1l2.1 2.1M25.2 6.8l-2.1 2.1M8.9 23.1l-2.1 2.1" />
        </svg>
      );
    case "moon":
      return (
        <svg {...p}>
          <path d="M24 20.5A10 10 0 0 1 11.5 8 10 10 0 1 0 24 20.5z" fill={color} stroke="none" />
        </svg>
      );
  }
}

/** The bouncing speech bubble over the next level. */
export function StartBubble({ text = "START", color }: { text?: string; color: string }) {
  return (
    <span className="anim-bob pointer-events-none absolute -top-11 left-1/2 z-10 -translate-x-1/2" aria-hidden>
      <span className="relative block rounded-xl border-2 border-line bg-surface px-3 py-1.5 font-display text-[0.9375rem] font-extrabold tracking-wide whitespace-nowrap" style={{ color }}>
        {text}
        <span className="absolute -bottom-[7px] left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 border-r-2 border-b-2 border-line bg-surface" />
      </span>
    </span>
  );
}

/** A round, raised level button. Renders a Link with href, else a button. */
export function PathNode({
  state,
  color,
  icon,
  label,
  href,
  onClick,
  size = 76,
  bubble,
}: {
  state: NodeState;
  color: string;
  icon: NodeIconName;
  label: string;
  href?: string;
  onClick?: () => void;
  size?: number;
  bubble?: string;
}) {
  const locked = state === "locked";
  const style = {
    width: size,
    height: size,
    background: locked ? "var(--c-line)" : color,
    "--edge": locked ? "color-mix(in oklab, var(--c-line) 78%, black)" : edgeOf(color),
    boxShadow: `0 7px 0 0 var(--edge)`,
  } as CSSProperties;
  const glyph: NodeIconName = state === "done" ? "check" : locked ? (icon === "trophy" || icon === "chest" ? icon : "lock") : icon;
  const glyphColor = locked ? "color-mix(in oklab, var(--c-muted) 70%, var(--c-line))" : "#fff";
  const inner: ReactNode = (
    <>
      {state === "current" && (
        <span
          className="pointer-events-none absolute -inset-[9px] rounded-full border-[5px]"
          style={{ borderColor: `color-mix(in oklab, ${color} 35%, transparent)` }}
          aria-hidden
        />
      )}
      <NodeGlyph name={glyph} size={Math.round(size * 0.46)} color={glyphColor} />
    </>
  );
  const cls = "pressable relative flex shrink-0 items-center justify-center rounded-full";
  if (!href && !onClick) {
    return (
      <span className="relative inline-flex">
        {bubble && <StartBubble text={bubble} color={color} />}
        <span role="img" aria-label={label} className="relative flex shrink-0 items-center justify-center rounded-full" style={style}>
          {inner}
        </span>
      </span>
    );
  }
  return (
    <span className="relative inline-flex">
      {bubble && <StartBubble text={bubble} color={color} />}
      {href ? (
        <Link href={href} aria-label={label} className={cls} style={style}>
          {inner}
        </Link>
      ) : (
        <button type="button" aria-label={label} onClick={onClick} className={cls} style={style}>
          {inner}
        </button>
      )}
    </span>
  );
}

export type DayStep = {
  key: string;
  state: NodeState;
  color: string;
  icon: NodeIconName;
  title: string;
  sub?: ReactNode;
  href?: string;
  cta?: string;
  extra?: ReactNode;
};

/** Today's steps as a short vertical path: node on the left, a rail joining them, text and a button on the right. */
export function DayPath({ steps }: { steps: DayStep[] }) {
  return (
    <ol className="relative">
      {steps.map((s, i) => {
        const last = i === steps.length - 1;
        const doneRail = s.state === "done";
        return (
          <li key={s.key} className="relative flex gap-4 pb-7 last:pb-0" data-step={s.key} data-state={s.state}>
            {!last && (
              <span
                className="absolute top-[64px] bottom-1 left-[29px] w-[6px] rounded-full"
                style={{ background: doneRail ? s.color : "var(--c-line)" }}
                aria-hidden
              />
            )}
            <div className={s.state === "current" ? "pt-1" : ""}>
              <PathNode
                state={s.state}
                color={s.color}
                icon={s.icon}
                size={64}
                label={`${s.title}. ${s.state === "done" ? "Done" : s.state === "locked" ? "Locked" : "Open"}`}
                href={s.state === "done" || s.state === "locked" ? undefined : s.href}
              />
            </div>
            <div className="min-w-0 flex-1 pt-1">
              {s.state === "current" && (
                <p className="text-[0.75rem] font-extrabold tracking-wider uppercase" style={{ color: s.color }}>
                  Up next
                </p>
              )}
              <p className={`text-[1.125rem] leading-snug font-bold ${s.state === "locked" ? "text-muted" : ""}`}>{s.title}</p>
              {s.sub && <div className="mt-0.5 text-[0.9375rem] text-muted">{s.sub}</div>}
              {s.extra}
              {s.href && s.cta && s.state !== "done" && s.state !== "locked" && (
                <Link
                  href={s.href}
                  className="pressable mt-3 inline-flex min-h-11 items-center rounded-xl px-5 font-bold"
                  style={
                    s.state === "current"
                      ? { background: s.color, color: "#fff", boxShadow: `0 4px 0 0 ${edgeOf(s.color)}` }
                      : { background: "var(--c-surface)", color: s.color, border: "2px solid var(--c-line)", boxShadow: "0 4px 0 0 var(--c-line)" }
                  }
                >
                  {s.cta}
                </Link>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
