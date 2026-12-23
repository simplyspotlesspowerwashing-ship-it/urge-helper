/**
 * Illustrations and icons. Milestone scenes live in scenes.tsx; the check-in header
 * art is here. Nothing in any image reveals what the app is for.
 */
import { ChartLineUp, Compass, Flame, House, Lifebuoy, Path, Sun, Toolbox, User, Waves } from "@phosphor-icons/react/dist/ssr";
import type { Icon as PhosphorIcon } from "@phosphor-icons/react";


export { MilestoneScene } from "./scenes";

/** Small sunrise or sunset at the top of each check-in sheet. */
/** Smooth wave band across a scene: a sine-like path from x=0 to w at height y. */
function wavePath(w: number, y: number, amp: number, len: number, phase = 0, bottom = 200) {
  let d = `M0 ${y + Math.sin(phase) * amp}`;
  for (let x = 0; x <= w; x += len / 2) {
    const cx = x + len / 4;
    const k = Math.round((x / (len / 2)) % 2);
    d += ` Q${cx} ${y + (k ? amp : -amp) * 1.6} ${x + len / 2} ${y}`;
  }
  return `${d} V${bottom} H0 Z`;
}

/** Check-in header art: a sunrise over the sea, or a moonlit evening. Gradients, soft light, curved waves. */
export function CheckinScene({ kind }: { kind: "morning" | "afternoon" | "evening" }) {
  // The afternoon is a bright, high-sun version of the morning.
  const noon = kind === "afternoon";
  const m = kind !== "evening";
  const id = `cs-${kind}`;
  const W = 320;
  const H = 120;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="block w-full rounded-[var(--radius-card)]" aria-hidden preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          {noon ? (
            <>
              <stop offset="0" stopColor="#6FB3E0" />
              <stop offset="0.7" stopColor="#BFE0F2" />
              <stop offset="1" stopColor="#E6F3F8" />
            </>
          ) : m ? (
            <>
              <stop offset="0" stopColor="#A9CBE6" />
              <stop offset="0.55" stopColor="#F3DDB8" />
              <stop offset="1" stopColor="#F6C38A" />
            </>
          ) : (
            <>
              <stop offset="0" stopColor="#1B2838" />
              <stop offset="0.6" stopColor="#3D5878" />
              <stop offset="1" stopColor="#C97B62" />
            </>
          )}
        </linearGradient>
        <radialGradient id={`${id}-glow`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor={m ? "#FFE7A8" : "#F4EEDC"} stopOpacity={m ? 0.9 : 0.45} />
          <stop offset="1" stopColor={m ? "#FFE7A8" : "#F4EEDC"} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-sea`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={m ? "#3FB8A5" : "#2A7F77"} />
          <stop offset="1" stopColor={m ? "#1F8A7A" : "#164E4B"} />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#${id}-sky)`} />
      {m ? (
        <>
          <circle cx="226" cy={noon ? 30 : 78} r="46" fill={`url(#${id}-glow)`} />
          <circle cx="226" cy={noon ? 30 : 80} r="19" fill="#F7C552" />
          <g fill="#fff" opacity="0.85">
            <rect x="40" y="24" width="54" height="11" rx="5.5" />
            <rect x="56" y="17" width="26" height="14" rx="7" />
            <rect x="150" y="38" width="38" height="8" rx="4" opacity="0.7" />
          </g>
          <path d="M110 30 q5 -5 10 0 q5 -5 10 0" fill="none" stroke="#4A6A86" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M130 42 q3.5 -3.5 7 0 q3.5 -3.5 7 0" fill="none" stroke="#4A6A86" strokeWidth="1.4" strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx="80" cy="34" r="34" fill={`url(#${id}-glow)`} />
          <mask id={`${id}-moon`}>
            <rect width={W} height={H} fill="#fff" />
            <circle cx="87" cy="29" r="11" fill="#000" />
          </mask>
          <circle cx="80" cy="34" r="13" fill="#F4EEDC" mask={`url(#${id}-moon)`} />
          {[
            [150, 16, 1.4],
            [196, 30, 1],
            [240, 12, 1.6],
            [280, 36, 1.1],
            [30, 20, 1],
            [120, 44, 0.9],
          ].map(([x, y, r]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill="#F4EEDC" opacity="0.9" />
          ))}
        </>
      )}
      <path d={wavePath(W, 84, 2.2, 64, 0, H)} fill={m ? "#8BD3C6" : "#3E8C86"} />
      <path d={wavePath(W, 92, 2.8, 80, 1, H)} fill={`url(#${id}-sea)`} />
      {m && !noon && <rect x="196" y="88" width="60" height="2.5" rx="1.25" fill="#FFE7A8" opacity="0.8" />}
      <g fill="none" stroke="#fff" strokeOpacity={m ? 0.55 : 0.3} strokeWidth="2" strokeLinecap="round">
        <path d="M30 106 q8 -4 16 0" />
        <path d="M120 112 q10 -5 20 0" />
        <path d="M262 106 q8 -4 16 0" />
      </g>
    </svg>
  );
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

export type TabIconName = "today" | "course" | "explore" | "tools" | "progress" | "me";

const TAB_ICONS: Record<TabIconName, PhosphorIcon> = { today: House, course: Path, explore: Compass, tools: Toolbox, progress: ChartLineUp, me: User };

export function TabIcon({ name, active, size = 26 }: { name: TabIconName; active: boolean; size?: number }) {
  const I = TAB_ICONS[name];
  return <I size={size} weight={active ? "fill" : "bold"} color={active ? "var(--c-tide)" : "var(--c-muted)"} aria-hidden />;
}
