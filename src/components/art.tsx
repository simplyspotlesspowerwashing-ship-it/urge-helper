/**
 * Geometric stand-ins for the illustration set (SPEC.md "Hero images and illustrated scenes").
 * Built only from rounded rectangles, circles, and rounded triangles in the final palette, at
 * the final sizes, so swapping in real art changes nothing in the layout. Nothing in any
 * image reveals what the app is for.
 */
import type { ModuleNumber } from "@content/types";

const C = {
  night: "#0F1720",
  deep: "#17222D",
  dusk1: "#1E2B38",
  dusk2: "#2A3E52",
  mist: "#7FA7C9",
  mistDark: "#4A7598",
  tide: "#3FB8A5",
  tideDark: "#1F8A7A",
  dawn: "#E8B86B",
  dawnDark: "#B9832F",
  sun: "#F2C14E",
  foam: "#E6F4F1",
  paper: "#F6F4EF",
  ember: "#E07A5F",
  otter: "#9A6B3F",
  otterDark: "#6E4B2B",
  belly: "#E9D3B0",
};

export type MiloPose =
  | "hello"
  | "idle"
  | "thinking"
  | "reading"
  | "cheer"
  | "bigCheer"
  | "resting"
  | "pointing"
  | "lantern"
  | "surfing"
  | "paddling"
  | "steering";

/** Milo, a small sea otter. Never sad, never disappointed. */
export function Milo({ pose = "idle", size = 120, className = "", title }: { pose?: MiloPose; size?: number; className?: string; title?: string }) {
  const arms: Record<MiloPose, [number, number]> = {
    hello: [-20, -140],
    idle: [-25, 25],
    thinking: [-25, -120],
    reading: [-60, 60],
    cheer: [-150, 150],
    bigCheer: [-165, 165],
    resting: [-10, 10],
    pointing: [-25, -90],
    lantern: [-25, -60],
    surfing: [-100, 100],
    paddling: [-60, 40],
    steering: [-50, 50],
  };
  const [l, r] = arms[pose];
  const floating = pose === "resting" || pose === "idle" || pose === "paddling";
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" className={className} role={title ? "img" : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      {floating && <ellipse cx="60" cy="108" rx="44" ry="7" fill={C.tide} opacity="0.35" />}
      {pose === "surfing" && <rect x="18" y="100" width="84" height="10" rx="5" fill={C.dawn} />}
      {/* tail */}
      <rect x="66" y="84" width="34" height="12" rx="6" fill={C.otterDark} transform="rotate(-20 70 90)" />
      {/* body */}
      <rect x="36" y="50" width="48" height="52" rx="24" fill={C.otter} />
      <ellipse cx="60" cy="80" rx="15" ry="18" fill={C.belly} />
      {/* feet */}
      <ellipse cx="48" cy="101" rx="8" ry="5" fill={C.otterDark} />
      <ellipse cx="72" cy="101" rx="8" ry="5" fill={C.otterDark} />
      {/* arms */}
      <rect x="34" y="60" width="9" height="24" rx="4.5" fill={C.otterDark} transform={`rotate(${l} 38.5 62)`} />
      <rect x="77" y="60" width="9" height="24" rx="4.5" fill={C.otterDark} transform={`rotate(${r} 81.5 62)`} />
      {/* head */}
      <circle cx="42" cy="27" r="6" fill={C.otterDark} />
      <circle cx="78" cy="27" r="6" fill={C.otterDark} />
      <circle cx="60" cy="40" r="22" fill={C.otter} />
      <ellipse cx="60" cy="48" rx="13" ry="10" fill={C.belly} />
      {pose === "resting" ? (
        <>
          <path d="M48 38 q4 3 8 0" stroke={C.night} strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <path d="M64 38 q4 3 8 0" stroke={C.night} strokeWidth="2.5" fill="none" strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx="52" cy="37" r="3" fill={C.night} />
          <circle cx="68" cy="37" r="3" fill={C.night} />
          <circle cx="53" cy="36" r="1" fill="#fff" />
          <circle cx="69" cy="36" r="1" fill="#fff" />
        </>
      )}
      <ellipse cx="60" cy="44" rx="4" ry="3" fill={C.night} />
      <path
        d={pose === "cheer" || pose === "bigCheer" ? "M54 50 q6 6 12 0" : "M56 50 q4 3 8 0"}
        stroke={C.night}
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
      />
      {/* props */}
      {pose === "lantern" && (
        <g>
          <rect x="86" y="30" width="16" height="20" rx="5" fill={C.dawn} />
          <circle cx="94" cy="40" r="14" fill={C.sun} opacity="0.25" />
          <rect x="92" y="24" width="4" height="7" rx="2" fill={C.otterDark} />
        </g>
      )}
      {pose === "reading" && <rect x="44" y="66" width="32" height="22" rx="4" fill={C.mist} />}
      {pose === "thinking" && (
        <>
          <circle cx="92" cy="20" r="4" fill={C.mist} />
          <circle cx="102" cy="10" r="6" fill={C.mist} />
        </>
      )}
      {pose === "steering" && <circle cx="60" cy="80" r="13" fill="none" stroke={C.dawnDark} strokeWidth="4" />}
    </svg>
  );
}

/** Sky in flat color bands (never a CSS gradient). brightness 0 = night, 1 = full dawn. */
function skyBands(brightness: number): string[] {
  const night = [C.night, C.deep, C.dusk1, C.dusk2];
  const mid = [C.dusk1, C.dusk2, C.mistDark, C.mist];
  const dawn = [C.mist, "#B9CFE0", C.dawn, C.sun];
  if (brightness < 0.34) return night;
  if (brightness < 0.67) return mid;
  return dawn;
}

function Bands({ w, h, brightness }: { w: number; h: number; brightness: number }) {
  const bands = skyBands(brightness);
  const bh = h / bands.length;
  return (
    <>
      {bands.map((c, i) => (
        <rect key={c + i} x="0" y={i * bh} width={w} height={bh + 1} fill={c} />
      ))}
    </>
  );
}

function Sea({ w, y, h }: { w: number; y: number; h: number }) {
  return (
    <>
      <rect x="0" y={y} width={w} height={h} fill={C.tideDark} />
      <rect x="0" y={y} width={w} height="6" fill={C.tide} />
      {[0.15, 0.45, 0.75].map((p) => (
        <rect key={p} x={w * p} y={y + 16} width="34" height="4" rx="2" fill={C.tide} opacity="0.6" />
      ))}
    </>
  );
}

const MODULE_BRIGHTNESS: Record<ModuleNumber, number> = { 1: 0.1, 2: 0.25, 3: 0.4, 4: 0.55, 5: 0.6, 6: 0.95 };
const MODULE_POSE: Record<ModuleNumber, MiloPose> = { 1: "lantern", 2: "reading", 3: "pointing", 4: "surfing", 5: "thinking", 6: "steering" };

/** Module title card scene. Wide format, 320x150. */
export function ModuleScene({ module, milo = true, className = "" }: { module: ModuleNumber; milo?: boolean; className?: string }) {
  const W = 320;
  const H = 150;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={`block w-full ${className}`} aria-hidden preserveAspectRatio="xMidYMid slice">
      <Bands w={W} h={105} brightness={MODULE_BRIGHTNESS[module]} />
      {module < 4 && [30, 80, 140, 220, 280].map((x, i) => <circle key={x} cx={x} cy={18 + (i % 2) * 14} r="1.8" fill={C.paper} opacity="0.8" />)}
      {module === 6 && <circle cx="250" cy="96" r="26" fill={C.sun} />}
      <Sea w={W} y={100} h={50} />
      {module === 1 && (
        <g>
          <polygon points="210,105 234,105 228,40 216,40" fill={C.paper} />
          <rect x="217" y="58" width="10" height="7" rx="2" fill={C.ember} />
          <rect x="212" y="30" width="20" height="12" rx="4" fill={C.dawn} />
          <polygon points="232,36 320,10 320,40" fill={C.sun} opacity="0.3" />
          <rect x="196" y="100" width="54" height="10" rx="5" fill={C.deep} />
        </g>
      )}
      {module === 2 && (
        <g>
          <rect x="190" y="52" width="80" height="53" rx="8" fill={C.deep} />
          <polygon points="184,56 230,26 276,56" fill={C.dusk2} />
          <rect x="204" y="66" width="22" height="18" rx="4" fill={C.dawn} />
          <rect x="236" y="66" width="22" height="18" rx="4" fill={C.dawn} />
          <circle cx="215" cy="75" r="4" fill={C.mistDark} />
        </g>
      )}
      {module === 3 && (
        <g>
          <rect x="170" y="94" width="110" height="10" rx="4" fill={C.otterDark} />
          {[180, 210, 240, 270].map((x) => (
            <rect key={x} x={x} y="94" width="6" height="26" rx="3" fill={C.otterDark} />
          ))}
          <path d="M120 108 h60 l-10 16 h-40 z" fill={C.paper} />
          <rect x="148" y="70" width="4" height="38" rx="2" fill={C.paper} />
          <polygon points="152,72 176,100 152,100" fill={C.dawn} />
        </g>
      )}
      {module === 4 && (
        <g>
          <path d="M150 104 C 180 40, 260 40, 300 104 Z" fill={C.tide} />
          <path d="M180 104 C 205 66, 255 66, 280 104 Z" fill={C.tideDark} />
          <circle cx="292" cy="78" r="8" fill={C.foam} />
          <circle cx="280" cy="70" r="6" fill={C.foam} />
        </g>
      )}
      {module === 5 && (
        <g opacity="0.85">
          {[40, 58, 76, 94].map((y, i) => (
            <rect key={y} x={-20 + i * 30} y={y} width="260" height="12" rx="6" fill={C.paper} opacity={0.35 + i * 0.1} />
          ))}
        </g>
      )}
      {module === 6 && (
        <g>
          <path d="M150 112 h70 l-12 16 h-46 z" fill={C.paper} />
          <rect x="183" y="66" width="4" height="46" rx="2" fill={C.paper} />
          <polygon points="187,68 214,104 187,104" fill={C.tide} />
        </g>
      )}
      {milo && (
        <g transform="translate(40 52)">
          <Milo pose={MODULE_POSE[module]} size={86} />
        </g>
      )}
    </svg>
  );
}

const MILESTONE_SCENES: Record<number, { brightness: number; feature: "buoy" | "lighthouse" | "harbor" | "open" | "dawn" }> = {
  7: { brightness: 0.2, feature: "buoy" },
  30: { brightness: 0.4, feature: "lighthouse" },
  90: { brightness: 0.7, feature: "harbor" },
  180: { brightness: 0.8, feature: "open" },
  365: { brightness: 1, feature: "dawn" },
};

/** The same coast getting brighter. Also the future milestone token designs. */
export function MilestoneScene({ days, className = "" }: { days: number; className?: string }) {
  const s = MILESTONE_SCENES[days] ?? MILESTONE_SCENES[7];
  const W = 320;
  const H = 220;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={`block w-full ${className}`} aria-hidden preserveAspectRatio="xMidYMid slice">
      <Bands w={W} h={160} brightness={s.brightness} />
      {(s.feature === "dawn" || s.feature === "open" || s.feature === "harbor") && <circle cx="160" cy="158" r={s.feature === "dawn" ? 52 : 34} fill={C.sun} />}
      <Sea w={W} y={155} h={65} />
      {s.feature === "buoy" && (
        <g>
          <polygon points="150,160 170,160 165,124 155,124" fill={C.ember} />
          <rect x="149" y="138" width="22" height="6" rx="3" fill={C.paper} />
          <circle cx="160" cy="118" r="7" fill={C.dawn} />
        </g>
      )}
      {s.feature === "lighthouse" && (
        <g>
          <polygon points="140,160 180,160 172,70 148,70" fill={C.paper} />
          <rect x="144" y="56" width="32" height="18" rx="6" fill={C.sun} />
          <polygon points="176,60 320,20 320,100" fill={C.sun} opacity="0.3" />
          <polygon points="144,60 0,20 0,100" fill={C.sun} opacity="0.3" />
        </g>
      )}
      {s.feature === "harbor" && (
        <g>
          <rect x="40" y="148" width="120" height="10" rx="4" fill={C.otterDark} />
          <path d="M190 166 h70 l-12 16 h-46 z" fill={C.paper} />
          <rect x="223" y="120" width="4" height="46" rx="2" fill={C.paper} />
          <polygon points="227,122 254,158 227,158" fill={C.tide} />
        </g>
      )}
      {(s.feature === "open" || s.feature === "dawn") && (
        <g>
          <path d="M120 172 h80 l-14 18 h-52 z" fill={C.paper} />
          <rect x="158" y="118" width="5" height="54" rx="2.5" fill={C.paper} />
          <polygon points="163,120 196,166 163,166" fill={C.dawn} />
        </g>
      )}
    </svg>
  );
}

/** Small sunrise or sunset at the top of each check-in sheet. */
export function CheckinScene({ kind }: { kind: "morning" | "evening" }) {
  const sky = kind === "morning" ? [C.mist, "#B9CFE0", C.dawn] : [C.dusk2, C.mistDark, C.ember];
  return (
    <svg viewBox="0 0 320 70" className="block w-full rounded-[var(--radius-card)]" aria-hidden preserveAspectRatio="xMidYMid slice">
      {sky.map((c, i) => (
        <rect key={c} x="0" y={i * 17} width="320" height="18" fill={c} />
      ))}
      <circle cx={kind === "morning" ? 230 : 90} cy="52" r="16" fill={C.sun} />
      <rect x="0" y="50" width="320" height="20" fill={C.tideDark} />
      <rect x="0" y="50" width="320" height="4" fill={C.tide} />
    </svg>
  );
}

/** Landing hero: a calm night sea turning to dawn at the right edge, Milo floating, a lighthouse beam. */
export function HeroScene({ className = "" }: { className?: string }) {
  const W = 640;
  const H = 300;
  const cols = [
    [C.night, C.deep, C.dusk1, C.dusk2],
    [C.deep, C.dusk1, C.dusk2, C.mistDark],
    [C.dusk2, C.mistDark, C.mist, C.dawn],
  ];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={`block w-full ${className}`} role="img" aria-label="A small otter floats on a calm sea at night, with dawn starting at the edge of the sky." preserveAspectRatio="xMidYMid slice">
      {cols.map((bands, ci) =>
        bands.map((c, i) => <rect key={`${ci}-${i}`} x={ci * (W / 3)} y={i * 55} width={W / 3 + 1} height="56" fill={c} />),
      )}
      <circle cx="600" cy="215" r="40" fill={C.sun} />
      {[40, 110, 180, 260, 330].map((x, i) => (
        <circle key={x} cx={x} cy={24 + (i % 3) * 18} r="2" fill={C.paper} opacity="0.85" />
      ))}
      <polygon points="96,70 640,20 640,96" fill={C.sun} opacity="0.16" />
      <polygon points="78,210 112,210 104,80 86,80" fill={C.paper} />
      <rect x="82" y="66" width="26" height="16" rx="5" fill={C.dawn} />
      <rect x="0" y="205" width={W} height="95" fill={C.tideDark} />
      <path d={`M0 210 C 120 190, 200 230, 320 210 S 520 190, ${W} 210 V 220 H 0 Z`} fill={C.tide} />
      {[60, 220, 420, 560].map((x) => (
        <rect key={x} x={x} y="250" width="48" height="5" rx="2.5" fill={C.tide} opacity="0.55" />
      ))}
      <g transform="translate(300 150) rotate(-12 60 60)">
        <Milo pose="resting" size={110} />
      </g>
    </svg>
  );
}

/* ---- Icons: custom filled, rounded (tab bar and Today header). ---- */

export function WaveIcon({ size = 28, className = "" }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" className={className} aria-hidden>
      <path d="M3 19c3-4 6-4 9 0s6 4 9 0 6-4 8-1v8H3z" fill="var(--c-tide)" />
      <path d="M3 13c3-4 6-4 9 0s6 4 9 0 6-4 8-1" fill="none" stroke="var(--c-tide)" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export function SunIcon({ size = 28, className = "" }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" className={className} aria-hidden>
      <circle cx="16" cy="16" r="7" fill="var(--c-dawn)" />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
        <rect key={a} x="14.5" y="2" width="3" height="5" rx="1.5" fill="var(--c-dawn)" transform={`rotate(${a} 16 16)`} />
      ))}
    </svg>
  );
}

export function BuoyIcon({ size = 28, className = "" }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" className={className} aria-hidden>
      <polygon points="9,26 23,26 20,8 12,8" fill="var(--c-ember)" />
      <rect x="9.5" y="15" width="13" height="4" rx="2" fill="var(--c-surface)" />
      <circle cx="16" cy="6" r="3.5" fill="var(--c-dawn)" />
      <rect x="4" y="26" width="24" height="3" rx="1.5" fill="var(--c-tide)" />
    </svg>
  );
}

export function LeafIcon({ size = 28, className = "" }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" className={className} aria-hidden>
      <path d="M6 26C6 14 14 6 27 5c0 13-8 21-20 21z" fill="var(--c-tide)" />
      <path d="M7 25L20 12" stroke="var(--c-surface)" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

export type TabIconName = "today" | "course" | "tools" | "progress" | "me";

export function TabIcon({ name, active, size = 26 }: { name: TabIconName; active: boolean; size?: number }) {
  const fill = active ? "var(--c-tide)" : "var(--c-muted)";
  const soft = active ? "var(--c-tide-soft)" : "transparent";
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
      {name === "today" && (
        <>
          <rect x="4" y="6" width="24" height="22" rx="6" fill={soft} stroke={fill} strokeWidth="2.5" />
          <rect x="4" y="6" width="24" height="7" rx="3.5" fill={fill} />
          <circle cx="16" cy="20" r="3.5" fill={fill} />
        </>
      )}
      {name === "course" && (
        <>
          <path d="M8 27c0-6 16-4 16-10S8 13 8 7" fill="none" stroke={fill} strokeWidth="3" strokeLinecap="round" strokeDasharray="0.1 6" />
          <circle cx="8" cy="27" r="3.5" fill={fill} />
          <circle cx="24" cy="17" r="3.5" fill={fill} />
          <circle cx="8" cy="6" r="3.5" fill={soft} stroke={fill} strokeWidth="2.5" />
        </>
      )}
      {name === "tools" && (
        <>
          <rect x="4" y="11" width="24" height="16" rx="5" fill={soft} stroke={fill} strokeWidth="2.5" />
          <rect x="11" y="5" width="10" height="7" rx="3" fill="none" stroke={fill} strokeWidth="2.5" />
          <rect x="4" y="16" width="24" height="3.5" fill={fill} />
        </>
      )}
      {name === "progress" && (
        <>
          <rect x="5" y="17" width="5.5" height="10" rx="2.75" fill={fill} />
          <rect x="13.25" y="11" width="5.5" height="16" rx="2.75" fill={fill} />
          <rect x="21.5" y="5" width="5.5" height="22" rx="2.75" fill={active ? fill : soft} stroke={fill} strokeWidth="2.5" />
        </>
      )}
      {name === "me" && (
        <>
          <circle cx="16" cy="11" r="6" fill={soft} stroke={fill} strokeWidth="2.5" />
          <path d="M5 28c1.5-6 5.5-9 11-9s9.5 3 11 9z" fill={fill} />
        </>
      )}
    </svg>
  );
}
