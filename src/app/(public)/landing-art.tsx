/**
 * Landing illustrations. One small world shared with the hero: night sea, a lighthouse, a harbour.
 * Flat shapes, a fixed palette, no mascot and no icon set. All decorative: the text beside each says the same.
 */

const INK = "#14202b";
const NIGHT = "#1b2a3a";
const SEA = "#1f7d72";
const SEA_LIGHT = "#2f9a8b";
const FOAM = "#8bd3c6";
const SAND = "#efe2c6";
const PAPER = "#f6efe0";
const LAMP = "#f7c552";
const CORAL = "#c8553d";
const WHITE = "#f6f4ef";

/** A small lighthouse, drawn from its base at (x, y). */
function Lighthouse({ x, y, h, lit = true }: { x: number; y: number; h: number; lit?: boolean }) {
  const w = h * 0.22;
  return (
    <g>
      {lit && <circle cx={x} cy={y - h * 0.9} r={h * 0.16} fill={LAMP} opacity="0.3" />}
      <path d={`M${x - w / 2} ${y} L${x - w / 3} ${y - h * 0.82} H${x + w / 3} L${x + w / 2} ${y} Z`} fill={WHITE} />
      <path d={`M${x - w * 0.46} ${y - h * 0.24} H${x + w * 0.46} L${x + w * 0.44} ${y - h * 0.34} H${x - w * 0.44} Z`} fill={CORAL} />
      <path d={`M${x - w * 0.4} ${y - h * 0.52} H${x + w * 0.4} L${x + w * 0.38} ${y - h * 0.62} H${x - w * 0.38} Z`} fill={CORAL} />
      <rect x={x - w * 0.36} y={y - h * 0.97} width={w * 0.72} height={h * 0.15} rx={w * 0.12} fill={lit ? LAMP : "#3a3a36"} />
      <path d={`M${x - w * 0.45} ${y - h * 0.96} L${x} ${y - h * 1.08} L${x + w * 0.45} ${y - h * 0.96} Z`} fill={CORAL} />
    </g>
  );
}

/** Step 1: a hand-drawn chart with the route your answers set. */
export function ChartArt() {
  return (
    <svg viewBox="0 0 480 320" className="h-full w-full" aria-hidden>
      <rect width="480" height="320" fill="#d9ece7" />
      {/* Faint grid, like a sea chart. */}
      {[80, 160, 240, 320, 400].map((x) => (
        <line key={`v${x}`} x1={x} y1="0" x2={x} y2="320" stroke={SEA} strokeOpacity="0.12" />
      ))}
      {[80, 160, 240].map((y) => (
        <line key={`h${y}`} x1="0" y1={y} x2="480" y2={y} stroke={SEA} strokeOpacity="0.12" />
      ))}
      {/* Coastlines. */}
      <path d="M0 230 C60 210 90 250 140 238 C190 226 200 270 250 280 C300 290 330 262 380 274 C420 284 450 300 480 296 V320 H0 Z" fill={SAND} />
      <path d="M0 230 C60 210 90 250 140 238 C190 226 200 270 250 280 C300 290 330 262 380 274 C420 284 450 300 480 296" fill="none" stroke="#c9b48a" strokeWidth="2" />
      <path d="M330 0 C340 40 380 52 392 86 C402 116 440 120 480 112 V0 Z" fill={SAND} />
      <path d="M330 0 C340 40 380 52 392 86 C402 116 440 120 480 112" fill="none" stroke="#c9b48a" strokeWidth="2" />
      {/* Route: harbour to lighthouse, with three weekly waypoints. */}
      <path d="M92 236 C120 180 170 190 200 160 C236 124 280 150 312 118 C334 96 356 96 380 90" fill="none" stroke={CORAL} strokeWidth="3" strokeDasharray="2 9" strokeLinecap="round" />
      {[
        [200, 160],
        [262, 138],
        [312, 118],
      ].map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r="9" fill={PAPER} stroke={CORAL} strokeWidth="3" />
          <text x={x} y={y + 26} textAnchor="middle" fontSize="12" fontWeight="700" fill={INK} opacity="0.7">
            {`wk ${i + 1}`}
          </text>
        </g>
      ))}
      <circle cx="92" cy="236" r="6" fill={INK} />
      <Lighthouse x={392} y={92} h={60} lit={false} />
      {/* Compass rose. */}
      <g transform="translate(70 70)">
        <circle r="34" fill="none" stroke={INK} strokeOpacity="0.25" />
        <path d="M0 -30 L6 0 L0 30 L-6 0 Z" fill={INK} opacity="0.75" />
        <path d="M-30 0 L0 -5 L30 0 L0 5 Z" fill={INK} opacity="0.3" />
        <text y="-40" textAnchor="middle" fontSize="12" fontWeight="800" fill={INK}>
          N
        </text>
      </g>
    </svg>
  );
}

/** Step 2: a calm harbour, with a line of buoys leading out — one per level. */
export function HarbourArt() {
  const buoys: [number, number, number, string][] = [
    [120, 236, 1, "done"],
    [196, 214, 0.86, "done"],
    [262, 198, 0.74, "next"],
    [318, 186, 0.64, "later"],
    [364, 177, 0.56, "later"],
    [402, 170, 0.5, "later"],
  ];
  return (
    <svg viewBox="0 0 480 320" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="la-calm" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#cfe3f0" />
          <stop offset="1" stopColor="#f6e2bf" />
        </linearGradient>
      </defs>
      <rect width="480" height="160" fill="url(#la-calm)" />
      <path d="M0 150 C80 136 140 146 200 140 C260 134 320 128 380 136 C420 141 450 138 480 134 V160 H0 Z" fill="#9fb7b3" opacity="0.6" />
      <rect y="156" width="480" height="164" fill={SEA_LIGHT} />
      <rect y="156" width="480" height="164" fill={SEA} opacity="0.35" />
      {/* Still water: a few long, thin highlights. */}
      {[
        [60, 182, 90],
        [300, 210, 120],
        [150, 262, 140],
        [360, 284, 80],
      ].map(([x, y, w], i) => (
        <rect key={i} x={x} y={y} width={w} height="2.5" rx="1.25" fill={WHITE} opacity="0.35" />
      ))}
      {/* Jetty. */}
      <rect x="0" y="244" width="96" height="10" fill="#7a5a3a" />
      {[10, 40, 70].map((x) => (
        <rect key={x} x={x} y="250" width="6" height="40" fill="#5e4329" />
      ))}
      {buoys.map(([x, y, s, state], i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
          <ellipse cx="0" cy="16" rx="20" ry="5" fill={INK} opacity="0.18" />
          <path d="M-14 12 C-14 -8 14 -8 14 12 Z" fill={state === "later" ? "#c4ccc9" : CORAL} />
          <rect x="-14" y="2" width="28" height="6" fill={WHITE} opacity={state === "later" ? 0.6 : 0.9} />
          <rect x="-2" y="-22" width="4" height="16" fill={INK} opacity="0.7" />
          {state === "next" && <circle cx="0" cy="-26" r="6" fill={LAMP} />}
          {state === "done" && <circle cx="0" cy="-26" r="5" fill={WHITE} />}
        </g>
      ))}
    </svg>
  );
}

/** Step 3: a small sailboat riding a moving swell at dusk. */
export function SwellArt() {
  const wave = (y: number, amp: number) => {
    let d = `M0 ${y}`;
    for (let x = 0; x < 640; x += 80) d += ` q20 ${-amp} 40 0 t40 0`;
    return `${d} V160 H0 Z`;
  };
  return (
    <div className="relative h-full w-full overflow-hidden" aria-hidden>
      <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, #2d3a7a 0%, #6b4a8c 45%, #c46f7a 78%, #e79a72 100%)" }} />
      <div className="absolute top-[18%] right-[14%] h-14 w-14 rounded-full" style={{ background: "radial-gradient(circle, #ffe6a8, #f7c552 60%, rgba(247,197,82,0) 72%)" }} />
      <svg className="anim-wave-slow absolute bottom-0 left-0 h-[48%] w-[200%]" viewBox="0 0 640 160" preserveAspectRatio="none">
        <path d={wave(40, 22)} fill={FOAM} opacity="0.85" />
      </svg>
      <div className="anim-surf absolute bottom-[27%] left-[34%] w-[22%]">
        <svg viewBox="0 0 100 100" className="block w-full">
          <path d="M50 8 L50 70 L16 70 Z" fill={WHITE} />
          <path d="M54 20 L54 70 L80 70 Z" fill="#f1d9c8" />
          <rect x="49" y="6" width="3" height="68" fill={INK} />
          <path d="M8 74 H92 L80 90 H22 Z" fill={CORAL} />
        </svg>
      </div>
      <svg className="anim-wave-fast absolute bottom-0 left-0 h-[32%] w-[200%]" viewBox="0 0 640 160" preserveAspectRatio="none">
        <path d={wave(50, 26)} fill={SEA} />
      </svg>
    </div>
  );
}

/** Privacy: the whole night-sea scene inside a phone — it lives there and nowhere else. */
export function PhoneArt() {
  return (
    <svg viewBox="0 0 320 400" className="h-full w-full" aria-hidden>
      <rect x="70" y="20" width="180" height="360" rx="30" fill={INK} />
      <clipPath id="la-screen">
        <rect x="82" y="32" width="156" height="336" rx="20" />
      </clipPath>
      <g clipPath="url(#la-screen)">
        <rect x="82" y="32" width="156" height="336" fill={NIGHT} />
        <rect x="82" y="32" width="156" height="336" fill="url(#la-dusk)" />
        {[
          [100, 60],
          [140, 80],
          [210, 54],
          [180, 110],
          [120, 140],
        ].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="1.6" fill={WHITE} opacity="0.85" />
        ))}
        <path d="M204 216 L70 150 L70 282 Z" fill="url(#la-beam)" />
        <path d="M82 292 q20 -10 40 0 t40 0 t40 0 t40 0 V368 H82 Z" fill={SEA_LIGHT} />
        <path d="M82 304 q20 -10 40 0 t40 0 t40 0 t40 0 V368 H82 Z" fill={SEA} />
        <path d="M170 300 q18 -16 40 -14 q18 2 28 14 Z" fill="#101b25" />
        <Lighthouse x={204} y={290} h={84} />
      </g>
      <defs>
        <linearGradient id="la-beam" x1="1" y1="0" x2="0" y2="0">
          <stop offset="0" stopColor="#ffe7a8" stopOpacity="0.7" />
          <stop offset="1" stopColor="#ffe7a8" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="la-dusk" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#16254d" stopOpacity="0" />
          <stop offset="0.6" stopColor="#6b4a8c" stopOpacity="0.55" />
          <stop offset="1" stopColor="#c46f7a" stopOpacity="0.8" />
        </linearGradient>
      </defs>
      <rect x="138" y="40" width="44" height="8" rx="4" fill="#000" opacity="0.5" />
    </svg>
  );
}

/** Closing band: dark sky, a beam reaching left across it, the lighthouse on its rock at the right, sea along the bottom. */
export function NightBand() {
  return (
    <div className="absolute inset-0" aria-hidden>
      <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, #0b141d 0%, #132233 70%, #1b2d40 100%)" }} />
      {/* Beam: from the lamp, fading out to the left. */}
      <div
        className="absolute right-[calc(8%+33px)] bottom-[150px] md:right-[calc(8%+45px)] h-[340px] w-[130vw] translate-y-1/2 md:bottom-[190px]"
        style={{
          clipPath: "polygon(100% 50%, 0 0, 0 100%)",
          background: "linear-gradient(270deg, rgba(255,231,168,0.55), rgba(255,231,168,0.12) 45%, rgba(255,231,168,0) 85%)",
        }}
      />
      <svg viewBox="0 0 120 200" className="absolute right-[8%] bottom-[56px] h-[110px] w-[66px] md:h-[150px] md:w-[90px]">
        <circle cx="60" cy="24" r="30" fill={LAMP} opacity="0.25" />
        <Lighthouse x={60} y={190} h={170} />
        <path d="M4 200 q20 -16 56 -14 q40 2 56 14 Z" fill="#0a131b" />
      </svg>
      <svg viewBox="0 0 1200 80" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-[70px] w-full">
        <path d="M0 26 q50 -14 100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0 V80 H0 Z" fill={SEA_LIGHT} opacity="0.6" />
        <path d="M0 36 q60 -14 120 0 t120 0 t120 0 t120 0 t120 0 t120 0 t120 0 t120 0 t120 0 t120 0 V80 H0 Z" fill={SEA} />
      </svg>
    </div>
  );
}
