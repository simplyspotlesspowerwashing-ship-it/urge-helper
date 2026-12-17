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
import { Article, ArrowsClockwise, Barbell, BookOpen, Check, Compass, FileText, Headphones, Lightning, LockSimple, Moon, Play, Sun, Target, TreasureChest, Trophy } from "@phosphor-icons/react/dist/ssr";
import type { Icon as PhosphorIcon } from "@phosphor-icons/react";
export { UNIT_COLORS, edgeOf };

export type NodeIconName = "lesson" | "practice" | "review" | "apply" | "trophy" | "plan" | "sun" | "moon" | "check" | "lock" | "chest" | "read" | "video" | "podcast" | "study" | "skill";

const NODE_ICONS: Record<NodeIconName, PhosphorIcon> = {
  lesson: BookOpen,
  practice: Barbell,
  review: ArrowsClockwise,
  apply: Target,
  trophy: Trophy,
  plan: Compass,
  sun: Sun,
  moon: Moon,
  check: Check,
  lock: LockSimple,
  chest: TreasureChest,
  read: Article,
  video: Play,
  podcast: Headphones,
  study: FileText,
  skill: Lightning,
};

export function NodeGlyph({ name, size = 34, color = "currentColor" }: { name: NodeIconName; size?: number; color?: string }) {
  const I = NODE_ICONS[name];
  return <I size={size} weight={name === "check" ? "bold" : "fill"} color={color} aria-hidden />;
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
