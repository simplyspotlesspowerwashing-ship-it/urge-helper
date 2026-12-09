/** Landing closing band: the hero's lighthouse again, at night. Decorative. */

const SEA = "#1f7d72";
const SEA_LIGHT = "#2f9a8b";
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
