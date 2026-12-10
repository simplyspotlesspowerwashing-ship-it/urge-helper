/**
 * Scene illustrations for unit title cards and milestones. One drawing kit: gradient skies,
 * soft light, layered sea, and a landmark per place. Nothing in any image reveals what the
 * app is for. Gradient ids are prefixed per scene so several scenes can share a page.
 */
import type { ReactNode } from "react";
import type { ModuleNumber } from "@content/types";

type Stops = [string, string, string];

const SKY: Record<string, Stops> = {
  night: ["#0A1220", "#15253D", "#2C4766"],
  blue: ["#142238", "#34557A", "#C58D78"],
  storm: ["#26303E", "#4A5A6B", "#B59A86"],
  morning: ["#7EB6DD", "#C9E2EE", "#F6DDB4"],
  fog: ["#AFC0CA", "#D3DCDF", "#ECEBE5"],
  dawn: ["#2F4C74", "#D98E74", "#F7CF7C"],
};

const SEA: Record<string, [string, string, string]> = {
  night: ["#24506A", "#173A4F", "#0C2232"],
  blue: ["#3A6A7E", "#24505F", "#133340"],
  storm: ["#4E6F78", "#355760", "#1E3940"],
  morning: ["#5CC6B4", "#2B9A89", "#17695F"],
  fog: ["#9DB8B9", "#7A9C9E", "#557B7E"],
  dawn: ["#C99A7C", "#4F7E88", "#1E4A57"],
};

/** A smooth band of waves from x=0 to w, filled down to `bottom`. */
function wave(w: number, y: number, amp: number, len: number, bottom: number, shift = 0) {
  let d = `M${-len + shift} ${y}`;
  for (let x = -len + shift; x <= w + len; x += len) {
    d += ` q${len / 4} ${-amp} ${len / 2} 0 t${len / 2} 0`;
  }
  return `${d} V${bottom} H${-len + shift} Z`;
}

const STARS: [number, number, number][] = [
  [18, 14, 1.1], [44, 32, 0.8], [70, 10, 1.3], [96, 40, 0.7], [128, 20, 1], [152, 8, 0.8], [176, 34, 1.2],
  [204, 16, 0.7], [236, 28, 1], [262, 10, 1.3], [290, 30, 0.8], [308, 14, 1], [60, 56, 0.7], [140, 52, 0.9], [276, 54, 0.7],
];

function Stars({ maxY, opacity = 0.9 }: { maxY: number; opacity?: number }) {
  return (
    <g fill="#F4EEDC" opacity={opacity}>
      {STARS.filter(([, y]) => y < maxY).map(([x, y, r]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={r} />
      ))}
    </g>
  );
}

/** Sky, sea and horizon. Children draw between sky and sea (sun, land) via `behind`, and on top via children. */
function Frame({
  id,
  w,
  h,
  mood,
  horizon,
  behind,
  children,
  calm = false,
}: {
  id: string;
  w: number;
  h: number;
  mood: keyof typeof SKY;
  horizon: number;
  behind?: ReactNode;
  children?: ReactNode;
  calm?: boolean;
}) {
  const [s0, s1, s2] = SKY[mood];
  const [w0, w1, w2] = SEA[mood];
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="block w-full" aria-hidden preserveAspectRatio="xMidYMid slice" data-scene={id}>
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={s0} />
          <stop offset="0.62" stopColor={s1} />
          <stop offset="1" stopColor={s2} />
        </linearGradient>
        <linearGradient id={`${id}-sea`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={w0} />
          <stop offset="0.35" stopColor={w1} />
          <stop offset="1" stopColor={w2} />
        </linearGradient>
        <linearGradient id={`${id}-shade`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="0.55" stopColor="#E9E4DA" />
          <stop offset="1" stopColor="#B9B3A8" />
        </linearGradient>
        <radialGradient id={`${id}-warm`}>
          <stop offset="0" stopColor="#FFE6A3" stopOpacity="0.95" />
          <stop offset="0.35" stopColor="#FFD27A" stopOpacity="0.45" />
          <stop offset="1" stopColor="#FFD27A" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}-cool`}>
          <stop offset="0" stopColor="#F4EEDC" stopOpacity="0.55" />
          <stop offset="1" stopColor="#F4EEDC" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-beamR`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#FFE6A3" stopOpacity="0.55" />
          <stop offset="1" stopColor="#FFE6A3" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${id}-beamL`} x1="1" y1="0" x2="0" y2="0">
          <stop offset="0" stopColor="#FFE6A3" stopOpacity="0.4" />
          <stop offset="1" stopColor="#FFE6A3" stopOpacity="0" />
        </linearGradient>
        <filter id={`${id}-soft`} x="-20%" y="-50%" width="140%" height="200%">
          <feGaussianBlur stdDeviation="4" />
        </filter>
      </defs>
      <rect width={w} height={h} fill={`url(#${id}-sky)`} />
      {behind}
      <path d={wave(w, horizon, calm ? 0.8 : 1.6, 46, h)} fill={w0} opacity="0.9" />
      <path d={wave(w, horizon + 6, calm ? 1 : 2.2, 70, h, 18)} fill={`url(#${id}-sea)`} />
      <path d={wave(w, horizon + (h - horizon) * 0.55, calm ? 1.2 : 3, 96, h, 40)} fill={w2} opacity="0.55" />
      {children}
    </svg>
  );
}

/** Light on the water under a source at x: short streaks that thin out towards the viewer. */
function Reflection({ x, y, h, color = "#FFE6A3", spread = 1 }: { x: number; y: number; h: number; color?: string; spread?: number }) {
  const rows = Math.floor(h / 6);
  return (
    <g fill={color}>
      {Array.from({ length: rows }, (_, i) => {
        const len = (26 - i * (18 / rows)) * spread * (i % 2 ? 0.7 : 1);
        return <rect key={i} x={x - len / 2 + (i % 3 - 1) * 3} y={y + 3 + i * 6} width={len} height="1.8" rx="0.9" opacity={0.75 - i * (0.6 / rows)} />;
      })}
    </g>
  );
}

function Lighthouse({ id, x, base, h, lit = true, beams = true, w = 320 }: { id: string; x: number; base: number; h: number; lit?: boolean; beams?: boolean; w?: number }) {
  const bw = h * 0.2; // base width
  const tw = h * 0.13; // top width
  const top = base - h;
  const L = (t: number) => x - (bw + (tw - bw) * t) / 2;
  const R = (t: number) => x + (bw + (tw - bw) * t) / 2;
  const band = (t0: number, t1: number) => `M${L(t0)} ${base - h * t0} L${R(t0)} ${base - h * t0} L${R(t1)} ${base - h * t1} L${L(t1)} ${base - h * t1} Z`;
  const lampY = top - h * 0.1;
  return (
    <g>
      {lit && beams && (
        <>
          <polygon points={`${x + 4},${lampY - 3} ${w + 10},${lampY - 34} ${w + 10},${lampY + 22} ${x + 4},${lampY + 3}`} fill={`url(#${id}-beamR)`} />
          <polygon points={`${x - 4},${lampY - 3} -10,${lampY - 26} -10,${lampY + 14} ${x - 4},${lampY + 3}`} fill={`url(#${id}-beamL)`} />
        </>
      )}
      {lit && <circle cx={x} cy={lampY} r={h * 0.55} fill={`url(#${id}-warm)`} />}
      <path d={band(0, 1)} fill={`url(#${id}-shade)`} />
      <path d={band(0.22, 0.36)} fill="#C8513F" />
      <path d={band(0.6, 0.74)} fill="#C8513F" />
      <path d={`M${R(0)} ${base} L${R(1)} ${top} L${x + tw * 0.1} ${top} L${x + bw * 0.12} ${base} Z`} fill="#000" opacity="0.12" />
      <rect x={x - tw * 0.85} y={top - 2} width={tw * 1.7} height="3" rx="1.2" fill="#2A3440" />
      <rect x={x - tw * 0.5} y={lampY - h * 0.06} width={tw} height={h * 0.12} rx="1.5" fill={lit ? "#FFE3A0" : "#8DA0AE"} />
      <path d={`M${x - tw * 0.62} ${lampY - h * 0.06} Q${x} ${lampY - h * 0.2} ${x + tw * 0.62} ${lampY - h * 0.06} Z`} fill="#2A3440" />
      <rect x={x - 0.8} y={lampY - h * 0.24} width="1.6" height={h * 0.06} fill="#2A3440" />
    </g>
  );
}

function Rocks({ x, y, w, color = "#16222E" }: { x: number; y: number; w: number; color?: string }) {
  return (
    <path
      d={`M${x - w / 2} ${y + 6} C${x - w * 0.42} ${y - 4} ${x - w * 0.3} ${y - 10} ${x - w * 0.14} ${y - 8} C${x - w * 0.02} ${y - 16} ${x + w * 0.16} ${y - 14} ${x + w * 0.26} ${y - 7} C${x + w * 0.38} ${y - 9} ${x + w * 0.46} ${y - 2} ${x + w / 2} ${y + 6} Z`}
      fill={color}
    />
  );
}

function Sailboat({ x, y, s = 1, sail = "#F6F1E6", hull = "#22313E", shadow = "#CFC6B6" }: { x: number; y: number; s?: number; sail?: string; hull?: string; shadow?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-26 0 H26 L18 9 H-19 Z" fill={hull} />
      <rect x="-1.2" y="-54" width="2.4" height="54" rx="1" fill={hull} />
      <path d="M1.5 -52 C14 -36 20 -18 22 -4 H1.5 Z" fill={sail} />
      <path d="M1.5 -52 C8 -36 10 -18 11 -4 H1.5 Z" fill={shadow} opacity="0.35" />
      <path d="M-2 -46 C-12 -32 -17 -16 -19 -4 H-2 Z" fill={sail} opacity="0.92" />
    </g>
  );
}

function Cloud({ x, y, s = 1, color = "#fff", opacity = 0.85 }: { x: number; y: number; s?: number; color?: string; opacity?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill={color} opacity={opacity}>
      <rect x="-30" y="-4" width="60" height="10" rx="5" />
      <circle cx="-10" cy="-6" r="10" />
      <circle cx="8" cy="-9" r="13" />
      <circle cx="22" cy="-3" r="7" />
    </g>
  );
}

function Birds({ x, y, color = "#3E5468" }: { x: number; y: number; color?: string }) {
  return (
    <g fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round">
      <path d={`M${x} ${y} q4 -4 8 0 q4 -4 8 0`} />
      <path d={`M${x + 20} ${y - 8} q3 -3 6 0 q3 -3 6 0`} />
    </g>
  );
}

/* ---------- Unit scenes ---------- */

function LighthouseScene({ id, w, h, mood = "night" }: { id: string; w: number; h: number; mood?: "night" | "blue" }) {
  const hy = h * 0.68;
  return (
    <Frame
      id={id}
      w={w}
      h={h}
      mood={mood}
      horizon={hy}
      behind={
        <>
          <Stars maxY={hy - 30} />
          <circle cx={58} cy={h * 0.22} r="22" fill={`url(#${id}-cool)`} />
          <circle cx={58} cy={h * 0.22} r="8" fill="#F4EEDC" />
          <path d={`M0 ${hy} C40 ${hy - 8} 80 ${hy - 6} 120 ${hy} Z`} fill="#1B2D40" />
        </>
      }
    >
      <Reflection x={w * 0.7} y={hy + 4} h={h - hy - 8} spread={0.8} />
      <Rocks x={w * 0.72} y={hy + 6} w={110} />
      <Lighthouse id={id} x={w * 0.7} base={hy - 2} h={h * 0.42} w={w} />
    </Frame>
  );
}

function ChartRoomScene({ id, w, h }: { id: string; w: number; h: number }) {
  // Inside, looking out: a round window on the sea at blue hour, a lamp, and a chart on the desk.
  const cx = w * 0.62;
  const cy = h * 0.4;
  const r = h * 0.3;
  const deskY = h * 0.74;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="block w-full" aria-hidden preserveAspectRatio="xMidYMid slice" data-scene={id}>
      <defs>
        <linearGradient id={`${id}-wall`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1C2A3A" />
          <stop offset="1" stopColor="#2C3B4C" />
        </linearGradient>
        <linearGradient id={`${id}-out`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1F3554" />
          <stop offset="0.6" stopColor="#4F6F92" />
          <stop offset="1" stopColor="#D9997E" />
        </linearGradient>
        <linearGradient id={`${id}-desk`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8A5E3B" />
          <stop offset="1" stopColor="#5A3B24" />
        </linearGradient>
        <radialGradient id={`${id}-lamp`}>
          <stop offset="0" stopColor="#FFE2A0" stopOpacity="0.75" />
          <stop offset="1" stopColor="#FFE2A0" stopOpacity="0" />
        </radialGradient>
        <clipPath id={`${id}-win`}>
          <circle cx={cx} cy={cy} r={r} />
        </clipPath>
      </defs>
      <rect width={w} height={h} fill={`url(#${id}-wall)`} />
      <circle cx={w * 0.2} cy={h * 0.42} r={h * 0.55} fill={`url(#${id}-lamp)`} />
      <g clipPath={`url(#${id}-win)`}>
        <rect x={cx - r} y={cy - r} width={r * 2} height={r * 2} fill={`url(#${id}-out)`} />
        <circle cx={cx + r * 0.35} cy={cy + r * 0.3} r="6" fill="#FBE3B0" />
        <rect x={cx - r} y={cy + r * 0.38} width={r * 2} height={r} fill="#2B5566" />
        <rect x={cx - r} y={cy + r * 0.38} width={r * 2} height="2" fill="#6E9AA6" />
        <rect x={cx + r * 0.18} y={cy + r * 0.5} width="18" height="1.5" rx="0.75" fill="#FBE3B0" opacity="0.7" />
        <rect x={cx + r * 0.24} y={cy + r * 0.64} width="10" height="1.5" rx="0.75" fill="#FBE3B0" opacity="0.5" />
        <circle cx={cx - r * 0.5} cy={cy - r * 0.55} r="0.9" fill="#F4EEDC" />
        <circle cx={cx - r * 0.1} cy={cy - r * 0.75} r="1.1" fill="#F4EEDC" />
        <circle cx={cx + r * 0.45} cy={cy - r * 0.5} r="0.8" fill="#F4EEDC" />
      </g>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="#9C7A52" strokeWidth="7" />
      <circle cx={cx} cy={cy} r={r + 3.5} fill="none" stroke="#5E4630" strokeWidth="1.5" />
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2;
        return <circle key={i} cx={cx + Math.cos(a) * r} cy={cy + Math.sin(a) * r} r="1.6" fill="#E8C98E" />;
      })}
      {/* Lamp */}
      <rect x={w * 0.2 - 1} y={0} width="2" height={h * 0.26} fill="#3C2E22" />
      <path d={`M${w * 0.2 - 16} ${h * 0.36} L${w * 0.2 - 8} ${h * 0.25} H${w * 0.2 + 8} L${w * 0.2 + 16} ${h * 0.36} Z`} fill="#B9832F" />
      <ellipse cx={w * 0.2} cy={h * 0.36} rx="14" ry="3" fill="#FFE2A0" />
      {/* Desk and chart */}
      <rect x="0" y={deskY} width={w} height={h - deskY} fill={`url(#${id}-desk)`} />
      <rect x="0" y={deskY} width={w} height="2.5" fill="#A87A52" />
      <path d={`M${w * 0.08} ${h - 2} L${w * 0.16} ${deskY + 6} H${w * 0.6} L${w * 0.68} ${h - 2} Z`} fill="#EFE4CB" />
      <path d={`M${w * 0.08} ${h - 2} L${w * 0.16} ${deskY + 6} H${w * 0.6} L${w * 0.68} ${h - 2} Z`} fill="none" stroke="#C9B48C" strokeWidth="1" />
      <path d={`M${w * 0.2} ${h - 8} C${w * 0.28} ${deskY + 14} ${w * 0.38} ${h - 6} ${w * 0.48} ${deskY + 14}`} fill="none" stroke="#C8513F" strokeWidth="1.6" strokeDasharray="4 3" strokeLinecap="round" />
      <path d={`M${w * 0.48 - 3} ${deskY + 11} l6 6 m0 -6 l-6 6`} stroke="#C8513F" strokeWidth="1.6" strokeLinecap="round" />
      <path d={`M${w * 0.3} ${deskY + 12} c6 -2 10 2 16 0`} fill="none" stroke="#7FA7C9" strokeWidth="1.2" />
      <path d={`M${w * 0.36} ${h - 12} c8 -3 12 2 20 -1`} fill="none" stroke="#7FA7C9" strokeWidth="1.2" />
      {/* Compass */}
      <g transform={`translate(${w * 0.82} ${deskY + (h - deskY) * 0.5})`}>
        <ellipse rx="16" ry="7" fill="#3B2A1C" opacity="0.5" transform="translate(0 4)" />
        <ellipse rx="15" ry="7" fill="#C9A15E" />
        <ellipse rx="11.5" ry="5" fill="#F4EEDC" />
        <path d="M-9 0 L0 -1.4 L9 0 L0 1.4 Z" fill="#C8513F" />
      </g>
    </svg>
  );
}

function HarborScene({ id, w, h }: { id: string; w: number; h: number }) {
  const hy = h * 0.66;
  return (
    <Frame
      id={id}
      w={w}
      h={h}
      mood="storm"
      horizon={hy}
      calm
      behind={
        <>
          <g filter={`url(#${id}-soft)`}>
            <ellipse cx={w * 0.78} cy={h * 0.16} rx="80" ry="18" fill="#1C2532" opacity="0.8" />
            <ellipse cx={w * 0.95} cy={h * 0.3} rx="60" ry="14" fill="#202A38" opacity="0.7" />
            <ellipse cx={w * 0.3} cy={h * 0.12} rx="70" ry="12" fill="#3A4757" opacity="0.6" />
          </g>
          <path d={`M0 ${hy} V${hy - 10} C${w * 0.1} ${hy - 16} ${w * 0.22} ${hy - 12} ${w * 0.32} ${hy - 6} C${w * 0.4} ${hy - 4} ${w * 0.46} ${hy - 2} ${w * 0.5} ${hy} Z`} fill="#2B3644" />
          {[0.06, 0.12, 0.2, 0.27].map((p, i) => (
            <g key={p}>
              <rect x={w * p} y={hy - 18 + (i % 2) * 3} width="12" height="10" fill="#334050" />
              <path d={`M${w * p - 1} ${hy - 18 + (i % 2) * 3} l7 -6 l7 6 Z`} fill="#334050" />
              <rect x={w * p + 4} y={hy - 15 + (i % 2) * 3} width="3" height="3" fill="#F5C978" />
            </g>
          ))}
        </>
      }
    >
      <Reflection x={w * 0.1 + 6} y={hy} h={18} spread={0.5} color="#F5C978" />
      {/* Pier */}
      <rect x={w * 0.52} y={hy + 6} width={w * 0.48} height="6" rx="1.5" fill="#5A3E28" />
      <rect x={w * 0.52} y={hy + 6} width={w * 0.48} height="1.5" fill="#8A6444" />
      {[0.55, 0.67, 0.79, 0.91].map((p) => (
        <rect key={p} x={w * p} y={hy + 4} width="4" height={h - hy} rx="1" fill="#3E2A1A" />
      ))}
      {/* Harbor lamp */}
      <circle cx={w * 0.94} cy={hy - 26} r="22" fill={`url(#${id}-warm)`} />
      <rect x={w * 0.94 - 1} y={hy - 24} width="2" height="30" fill="#1E2833" />
      <rect x={w * 0.94 - 3.5} y={hy - 31} width="7" height="7" rx="1.5" fill="#FFE3A0" />
      {/* Moored boat, lines to the posts */}
      <path d={`M${w * 0.67 + 2} ${hy + 8} Q${w * 0.6} ${hy + 22} ${w * 0.5} ${hy + 18}`} fill="none" stroke="#E9E1CF" strokeWidth="0.9" opacity="0.7" />
      <Sailboat x={w * 0.4} y={hy + 16} s={h / 170} sail="#E9E2D3" hull="#1C2733" shadow="#A79F90" />
    </Frame>
  );
}

function SurfScene({ id, w, h }: { id: string; w: number; h: number }) {
  const hy = h * 0.6;
  return (
    <Frame
      id={id}
      w={w}
      h={h}
      mood="morning"
      horizon={hy}
      behind={
        <>
          <circle cx={w * 0.2} cy={h * 0.3} r="34" fill={`url(#${id}-warm)`} />
          <circle cx={w * 0.2} cy={h * 0.3} r="12" fill="#FBD77A" />
          <Cloud x={w * 0.5} y={h * 0.18} s={0.8} />
          <Cloud x={w * 0.84} y={h * 0.3} s={0.6} opacity={0.7} />
          <Birds x={w * 0.34} y={h * 0.34} />
        </>
      }
    >
      <defs>
        <linearGradient id={`${id}-wave`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7FDCCB" />
          <stop offset="0.5" stopColor="#2FA894" />
          <stop offset="1" stopColor="#17695F" />
        </linearGradient>
      </defs>
      {/* The breaking wave: a rising face that curls over to the left. */}
      <path
        d={`M${w * 0.28} ${h} C${w * 0.36} ${h * 0.86} ${w * 0.44} ${h * 0.5} ${w * 0.6} ${h * 0.32} C${w * 0.72} ${h * 0.2} ${w * 0.9} ${h * 0.24} ${w * 0.98} ${h * 0.4} C${w * 1.04} ${h * 0.52} ${w} ${h * 0.7} ${w} ${h} Z`}
        fill={`url(#${id}-wave)`}
      />
      <path
        d={`M${w * 0.6} ${h * 0.32} C${w * 0.54} ${h * 0.38} ${w * 0.5} ${h * 0.46} ${w * 0.53} ${h * 0.52} C${w * 0.57} ${h * 0.46} ${w * 0.62} ${h * 0.42} ${w * 0.68} ${h * 0.42} C${w * 0.66} ${h * 0.38} ${w * 0.64} ${h * 0.34} ${w * 0.6} ${h * 0.32} Z`}
        fill="#0F5A52"
        opacity="0.55"
      />
      <path
        d={`M${w * 0.6} ${h * 0.32} C${w * 0.72} ${h * 0.2} ${w * 0.9} ${h * 0.24} ${w * 0.98} ${h * 0.4}`}
        fill="none"
        stroke="#F2FBF8"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path d={`M${w * 0.62} ${h * 0.5} C${w * 0.72} ${h * 0.46} ${w * 0.82} ${h * 0.5} ${w * 0.92} ${h * 0.6}`} fill="none" stroke="#BDEFE5" strokeWidth="1.6" strokeLinecap="round" opacity="0.7" />
      <path d={`M${w * 0.56} ${h * 0.7} C${w * 0.68} ${h * 0.64} ${w * 0.8} ${h * 0.7} ${w * 0.94} ${h * 0.8}`} fill="none" stroke="#BDEFE5" strokeWidth="1.4" strokeLinecap="round" opacity="0.5" />
      <g fill="#F2FBF8">
        {[
          [0.55, 0.3, 2.4], [0.52, 0.36, 1.6], [0.57, 0.24, 1.4], [0.5, 0.28, 1.2], [0.62, 0.22, 1.8], [0.66, 0.18, 1.2],
        ].map(([x, y, r]) => (
          <circle key={`${x}-${y}`} cx={w * x} cy={h * y} r={r} opacity="0.9" />
        ))}
      </g>
    </Frame>
  );
}

function FogScene({ id, w, h }: { id: string; w: number; h: number }) {
  const hy = h * 0.64;
  return (
    <Frame
      id={id}
      w={w}
      h={h}
      mood="fog"
      horizon={hy}
      calm
      behind={
        <>
          <circle cx={w * 0.7} cy={h * 0.36} r="30" fill="#FFF7E2" opacity="0.5" />
          <circle cx={w * 0.7} cy={h * 0.36} r="13" fill="#FFF7E2" opacity="0.85" />
          <g opacity="0.3">
            <Lighthouse id={id} x={w * 0.2} base={hy} h={h * 0.3} lit={false} />
          </g>
        </>
      }
    >
      <g transform={`translate(${w * 0.44} ${hy + (h - hy) * 0.45})`}>
        <circle cy="-24" r="10" fill={`url(#${id}-warm)`} />
        <path d="M-7 4 L-4 -16 H4 L7 4 Z" fill="#C8513F" />
        <rect x="-5.5" y="-8" width="11" height="3.5" fill="#F4EEDC" />
        <rect x="-0.8" y="-24" width="1.6" height="8" fill="#3A4652" />
        <circle cy="-25" r="2.4" fill="#FFE3A0" />
        <ellipse cy="5" rx="12" ry="2.5" fill="#557B7E" />
      </g>
      <g filter={`url(#${id}-soft)`} fill="#F3F1EA">
        <rect x={-20} y={hy - 30} width={w * 0.7} height="12" rx="6" opacity="0.75" />
        <rect x={w * 0.35} y={hy - 12} width={w * 0.8} height="14" rx="7" opacity="0.8" />
        <rect x={-30} y={hy + 6} width={w * 0.6} height="12" rx="6" opacity="0.7" />
        <rect x={w * 0.4} y={hy + 28} width={w * 0.7} height="14" rx="7" opacity="0.6" />
        <rect x={-10} y={h * 0.18} width={w * 0.5} height="10" rx="5" opacity="0.5" />
      </g>
    </Frame>
  );
}

function DawnScene({ id, w, h, boat = true }: { id: string; w: number; h: number; boat?: boolean }) {
  const hy = h * 0.66;
  const sx = w * 0.64;
  return (
    <Frame
      id={id}
      w={w}
      h={h}
      mood="dawn"
      horizon={hy}
      calm
      behind={
        <>
          <Stars maxY={h * 0.16} opacity={0.4} />
          <circle cx={sx} cy={hy} r={h * 0.55} fill={`url(#${id}-warm)`} />
          <circle cx={sx} cy={hy} r={h * 0.13} fill="#FFE3A0" />
          <Cloud x={w * 0.22} y={h * 0.3} s={0.9} color="#F2B39A" opacity={0.55} />
          <Cloud x={w * 0.84} y={h * 0.2} s={0.6} color="#F2B39A" opacity={0.45} />
          <Birds x={w * 0.36} y={h * 0.4} color="#5A4B5E" />
        </>
      }
    >
      <Reflection x={sx} y={hy + 2} h={h - hy - 6} spread={1.3} />
      {boat && <Sailboat x={w * 0.28} y={hy + (h - hy) * 0.4} s={h / 160} sail="#2B3442" hull="#1C2430" shadow="#1C2430" />}
    </Frame>
  );
}

function BuoyScene({ id, w, h }: { id: string; w: number; h: number }) {
  const hy = h * 0.64;
  return (
    <Frame
      id={id}
      w={w}
      h={h}
      mood="night"
      horizon={hy}
      behind={
        <>
          <Stars maxY={hy - 40} opacity={0.8} />
          <path d={`M${w * 0.55} ${hy} C${w * 0.66} ${hy - 12} ${w * 0.8} ${hy - 14} ${w} ${hy - 8} V${hy} Z`} fill="#24364B" />
        </>
      }
    >
      <Reflection x={w / 2} y={hy + 26} h={h - hy - 30} color="#FFD27A" spread={0.6} />
      <g transform={`translate(${w / 2} ${hy + (h - hy) * 0.42}) scale(${h / 150})`}>
        <circle cy="-36" r="34" fill={`url(#${id}-warm)`} />
        <path d="M-12 6 L-7 -26 H7 L12 6 Z" fill="#C8513F" />
        <path d="M-9 -12 L-8 -18 H8 L9 -12 Z" fill="#F4EEDC" />
        <rect x="-1.2" y="-36" width="2.4" height="10" fill="#22313E" />
        <circle cy="-37" r="4" fill="#FFE3A0" />
        <ellipse cy="7" rx="18" ry="3.5" fill="#133340" />
      </g>
    </Frame>
  );
}

/* ---------- Exports ---------- */

const UNIT_SCENES: Record<ModuleNumber, (p: { id: string; w: number; h: number }) => ReactNode> = {
  1: LighthouseScene,
  2: ChartRoomScene,
  3: HarborScene,
  4: SurfScene,
  5: FogScene,
  6: DawnScene,
};

/** Unit title card scene. Wide format, 320x150. */
export function ModuleScene({ module, className = "" }: { module: ModuleNumber; className?: string }) {
  const S = UNIT_SCENES[module] ?? LighthouseScene;
  return <div className={`block w-full ${className}`}>{S({ id: `unit${module}`, w: 320, h: 150 })}</div>;
}

const MILESTONES: Record<number, (p: { id: string; w: number; h: number }) => ReactNode> = {
  7: BuoyScene,
  30: (p) => LighthouseScene({ ...p, mood: "blue" }),
  90: SurfScene,
  180: (p) => DawnScene({ ...p, boat: true }),
  365: (p) => DawnScene({ ...p, boat: false }),
};

/** The same coast getting brighter as the milestones grow. 320x220. */
export function MilestoneScene({ days, className = "" }: { days: number; className?: string }) {
  const S = MILESTONES[days] ?? BuoyScene;
  return <div className={`block w-full ${className}`}>{S({ id: `ms${days}`, w: 320, h: 220 })}</div>;
}

/** Every scene, for the art review page and tests. */
export const SCENE_KEYS = { units: [1, 2, 3, 4, 5, 6] as ModuleNumber[], milestones: [7, 30, 90, 180, 365] };
