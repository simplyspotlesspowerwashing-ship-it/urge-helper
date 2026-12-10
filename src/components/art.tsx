/**
 * Illustrated scenes: public-domain 19th-century marine paintings, graded to one palette and
 * served from /art as webp. Credits and licences: public/art/CREDITS.md. The boxes keep the
 * sizes the earlier drawn stand-ins used, so layouts do not move. Decorative only (alt="").
 * Nothing in any image reveals what the app is for.
 */
import type { ModuleNumber } from "@content/types";
import { withBase } from "@/lib/base";
import { ChartLineUp, Flame, House, Lifebuoy, Path, Sun, Toolbox, User, Waves } from "@phosphor-icons/react/dist/ssr";
import type { Icon as PhosphorIcon } from "@phosphor-icons/react";

/** A painting cropped to a fixed aspect ratio. `pos` is the CSS object-position focal point. */
function Painting({ name, ratio, pos = "50% 50%", className = "" }: { name: string; ratio: string; pos?: string; className?: string }) {
  return (
    <div className={`relative block w-full overflow-hidden bg-[#17222D] ${className}`} style={{ aspectRatio: ratio }} data-art={name}>
      {/* eslint-disable-next-line @next/next/no-img-element -- static export, no image optimizer */}
      <img src={withBase(`/art/${name}.webp`)} alt="" aria-hidden decoding="async" className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: pos }} draggable={false} />
    </div>
  );
}

/** Lighthouse, Chart Room, Harbor, Surf Break, Fog Bank, Open Water at Dawn. */
const MODULE_POS: Record<ModuleNumber, string> = { 1: "50% 50%", 2: "50% 45%", 3: "50% 55%", 4: "50% 60%", 5: "50% 50%", 6: "50% 55%" };

/** Module title card scene. Wide format, 320x150. */
export function ModuleScene({ module, className = "" }: { module: ModuleNumber; className?: string }) {
  return <Painting name={`module-${module}`} ratio="320 / 150" pos={MODULE_POS[module]} className={className} />;
}

const MILESTONES = [7, 30, 90, 180, 365];

/** The coast getting brighter: night, lighthouse, harbor at sunrise, open water, morning. */
export function MilestoneScene({ days, className = "" }: { days: number; className?: string }) {
  const d = MILESTONES.includes(days) ? days : 7;
  return <Painting name={`milestone-${d}`} ratio="320 / 220" className={className} />;
}

/** Check-in header art: morning light on the water, or moonrise on the shore. */
export function CheckinScene({ kind }: { kind: "morning" | "evening" }) {
  return <Painting name={`checkin-${kind}`} ratio="320 / 120" pos={kind === "morning" ? "50% 45%" : "50% 40%"} className="rounded-[var(--radius-card)]" />;
}

/* ---- Icons: Phosphor (MIT), filled for stats, regular/filled for the tab bar. ---- */

export function WaveIcon({ size = 28, className = "" }: { size?: number; className?: string }) {
  return <Waves size={size} weight="fill" color="var(--c-tide)" className={className} aria-hidden />;
}

export function SunIcon({ size = 28, className = "" }: { size?: number; className?: string }) {
  return <Sun size={size} weight="fill" color="var(--c-dawn)" className={className} aria-hidden />;
}

export function FlameIcon({ size = 28, className = "" }: { size?: number; className?: string }) {
  return <Flame size={size} weight="fill" color="var(--c-dawn)" className={className} aria-hidden />;
}

export function BuoyIcon({ size = 28, className = "" }: { size?: number; className?: string }) {
  return <Lifebuoy size={size} weight="fill" color="var(--c-ember)" className={className} aria-hidden />;
}

/** The brand mark: the original leaf, kept as drawn. */
export function LeafIcon({ size = 28, className = "" }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" className={className} aria-hidden>
      <path d="M6 26C6 14 14 6 27 5c0 13-8 21-20 21z" fill="var(--c-tide)" />
      <path d="M7 25L20 12" stroke="var(--c-surface)" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

export type TabIconName = "today" | "course" | "tools" | "progress" | "me";

const TAB_ICONS: Record<TabIconName, PhosphorIcon> = { today: House, course: Path, tools: Toolbox, progress: ChartLineUp, me: User };

export function TabIcon({ name, active, size = 26 }: { name: TabIconName; active: boolean; size?: number }) {
  const I = TAB_ICONS[name];
  return <I size={size} weight={active ? "fill" : "bold"} color={active ? "var(--c-tide)" : "var(--c-muted)"} aria-hidden />;
}
