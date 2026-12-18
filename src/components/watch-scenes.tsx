/**
 * Scenes for watch cards: flat pastel drawings, animated with CSS so they pause with the player and
 * settle on their last frame when the device asks for reduced motion. Each scene is 320 by 200.
 * The colors are fixed, like a video frame, so a scene looks the same in light and dark mode.
 */
import type { CSSProperties, ReactNode } from "react";
import type { WatchArt } from "@content/program";

const C = {
  sky: "#D8ECF4",
  skyDeep: "#BFDDEB",
  dusk: "#E6E0F1",
  sea: "#A9D8CC",
  seaDeep: "#7CC2B2",
  tide: "#1F8A7A",
  sand: "#F6E8CF",
  dawn: "#C98A1E",
  sun: "#F2C14E",
  ember: "#D9826B",
  ink: "#1C2630",
  soft: "#5C6B78",
  white: "#FFFFFF",
};

/** Delay in seconds, for staggering parts of a scene. */
const at = (s: number, extra: CSSProperties = {}): CSSProperties => ({
  animationDelay: `${s}s`,
  ...extra,
});

function Frame({
  children,
  label,
  night = false,
}: {
  children: ReactNode;
  label: string;
  night?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 320 200"
      className="watch-svg block h-full w-full"
      role="img"
      aria-label={label}
    >
      <rect width="320" height="200" fill={night ? C.dusk : C.sky} />
      <path
        d="M0 168 Q40 156 80 166 T160 166 T240 166 T320 164 V200 H0Z"
        fill={C.sea}
        className="w-wave"
      />
      <path
        d="M0 182 Q50 172 100 180 T200 180 T320 178 V200 H0Z"
        fill={C.seaDeep}
        className="w-wave w-wave-b"
      />
      {children}
    </svg>
  );
}

function Label({
  x,
  y,
  children,
  size = 15,
  fill = C.ink,
  weight = 800,
  delay = 0,
  anchor = "middle",
}: {
  x: number;
  y: number;
  children: ReactNode;
  size?: number;
  fill?: string;
  weight?: number;
  delay?: number;
  anchor?: "middle" | "start" | "end";
}) {
  return (
    <text
      x={x}
      y={y}
      textAnchor={anchor}
      fontSize={size}
      fontWeight={weight}
      fill={fill}
      className="w-up"
      style={at(delay)}
    >
      {children}
    </text>
  );
}

function Phone({
  x,
  y,
  s = 1,
  glow = true,
}: {
  x: number;
  y: number;
  s?: number;
  glow?: boolean;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {glow && (
        <circle
          cx="11"
          cy="18"
          r="22"
          fill={C.sun}
          opacity="0.35"
          className="w-pulse"
        />
      )}
      <rect width="22" height="36" rx="4" fill={C.ink} />
      <rect
        x="2.5"
        y="4"
        width="17"
        height="27"
        rx="2"
        fill={glow ? "#FFF6DD" : "#9FB3C2"}
      />
    </g>
  );
}

function Clock({
  x,
  y,
  r = 16,
  delay = 0,
}: {
  x: number;
  y: number;
  r?: number;
  delay?: number;
}) {
  // 11:30: hour hand between 11 and 12, minute hand at 6.
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="w-pop" style={at(delay)}>
        <circle r={r} fill={C.white} stroke={C.ink} strokeWidth="2.5" />
        <line
          x1="0"
          y1="0"
          x2={-r * 0.3}
          y2={-r * 0.5}
          stroke={C.ink}
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <line
          x1="0"
          y1="0"
          x2="0"
          y2={r * 0.72}
          stroke={C.ink}
          strokeWidth="2"
          strokeLinecap="round"
        />
      </g>
    </g>
  );
}

function Bed({ x, y, delay = 0 }: { x: number; y: number; delay?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="w-up" style={at(delay)}>
        <rect x="0" y="18" width="84" height="18" rx="4" fill={C.white} />
        <rect x="0" y="30" width="84" height="10" rx="3" fill={C.soft} />
        <rect x="-4" y="6" width="8" height="38" rx="3" fill={C.soft} />
        <rect x="6" y="10" width="24" height="10" rx="5" fill={C.sand} />
      </g>
    </g>
  );
}

/** The three parts of the loop placed on a circle; `on` lights one part, `seen` shows which are introduced. */
function Loop({
  on,
  seen,
  spin = false,
}: {
  on?: 0 | 1 | 2;
  seen: number;
  spin?: boolean;
}) {
  const cx = 160;
  const cy = 92;
  const r = 58;
  const pts = [-90, 30, 150].map(
    (d) =>
      [
        cx + r * Math.cos((d * Math.PI) / 180),
        cy + r * Math.sin((d * Math.PI) / 180),
      ] as const,
  );
  const names = ["Cue", "Routine", "Reward"];
  const fills = [C.dawn, C.tide, C.ember];
  return (
    <g>
      <circle
        cx={cx}
        cy={cy}
        r={r}
        fill="none"
        stroke={C.white}
        strokeWidth="6"
      />
      <circle
        cx={cx}
        cy={cy}
        r={r}
        fill="none"
        stroke={C.tide}
        strokeWidth="3"
        strokeDasharray={`${(2 * Math.PI * r * seen) / 3} 999`}
        transform="rotate(-90)"
        className="w-draw-ring"
        style={{ "--len": `${(2 * Math.PI * r * seen) / 3}` } as CSSProperties}
      />
      {spin && (
        <g className="w-orbit" style={{ transformOrigin: `${cx}px ${cy}px` }}>
          <circle
            cx={cx}
            cy={cy - r}
            r="7"
            fill={C.sun}
            stroke={C.white}
            strokeWidth="2"
          />
        </g>
      )}
      {pts.map(([x, y], k) =>
        k < seen ? (
          <g
            key={k}
            className={k === on ? "w-pop" : ""}
            style={k === on ? at(0.2) : undefined}
          >
            <circle
              cx={x}
              cy={y}
              r={k === on ? 27 : 23}
              fill={fills[k]}
              opacity={on === undefined || k === on ? 1 : 0.55}
            />
            <text
              x={x}
              y={y + 4}
              textAnchor="middle"
              fontSize={k === on ? 11.5 : 9.5}
              fontWeight="800"
              fill={C.white}
            >
              {names[k]}
            </text>
          </g>
        ) : (
          <circle
            key={k}
            cx={x}
            cy={y}
            r="23"
            fill="none"
            stroke={C.white}
            strokeWidth="2.5"
            strokeDasharray="4 4"
          />
        ),
      )}
    </g>
  );
}

function TitleNight({ title }: { title: string }) {
  return (
    <Frame label={title} night>
      <circle cx="262" cy="44" r="18" fill={C.white} className="w-bob" />
      <circle cx="270" cy="38" r="15" fill={C.dusk} className="w-bob" />
      {[
        [40, 30],
        [92, 52],
        [210, 24],
        [150, 40],
        [300, 86],
      ].map(([x, y], k) => (
        <circle
          key={k}
          cx={x}
          cy={y}
          r="2.2"
          fill={C.white}
          className="w-twinkle"
          style={at(k * 0.4)}
        />
      ))}
      <Phone x={149} y={112} s={1.1} />
      <Label x={160} y={86} size={21} delay={0.3}>
        {title}
      </Label>
    </Frame>
  );
}

function Pie40() {
  const r = 46;
  const len = 2 * Math.PI * r;
  return (
    <Frame label="A ring 40 percent full: about 40 percent of daily actions are habits">
      <g transform="translate(108 86)">
        <circle r={r} fill={C.white} />
        <circle r={r} fill="none" stroke={C.skyDeep} strokeWidth="16" />
        <circle
          r={r}
          fill="none"
          stroke={C.tide}
          strokeWidth="16"
          strokeDasharray={`${len * 0.4} ${len}`}
          transform="rotate(-90)"
          className="w-draw-ring"
          style={
            { "--len": `${len * 0.4}`, animationDelay: "0.3s" } as CSSProperties
          }
        />
        <text
          y="9"
          textAnchor="middle"
          fontSize="26"
          fontWeight="800"
          fill={C.ink}
        >
          40%
        </text>
      </g>
      <Label x={180} y={58} anchor="start" delay={0.8}>
        Same place
      </Label>
      <Label x={180} y={82} anchor="start" delay={1.3}>
        Same time
      </Label>
      <Label x={180} y={106} anchor="start" delay={1.8}>
        Same move
      </Label>
      <Label
        x={180}
        y={130}
        anchor="start"
        size={13}
        weight={700}
        fill={C.soft}
        delay={2.4}
      >
        Mind elsewhere
      </Label>
    </Frame>
  );
}

function LoopCue() {
  return (
    <Frame label="The cue: 11:30 at night, in bed, phone in hand" night>
      <Loop on={0} seen={1} />
      <Clock x={52} y={66} delay={0.6} />
      <Label x={52} y={104} size={12} delay={0.8}>
        11:30 PM
      </Label>
      <g
        transform="translate(240 116) scale(0.8)"
        style={{ transformOrigin: "0 0", transformBox: "view-box" }}
      >
        <Bed x={0} y={0} delay={1.1} />
      </g>
      <Phone x={262} y={62} s={0.8} />
    </Frame>
  );
}

function LoopRoutine() {
  return (
    <Frame
      label="The routine: scrolling, then a search, then an hour gone"
      night
    >
      <Loop on={1} seen={2} />
      <g transform="translate(18 48)">
        <rect width="58" height="96" rx="9" fill={C.ink} />
        <rect x="5" y="8" width="48" height="80" rx="4" fill="#FFF6DD" />
        <clipPath id="w-screen">
          <rect x="5" y="8" width="48" height="80" rx="4" />
        </clipPath>
        <g clipPath="url(#w-screen)">
          <g className="w-scroll">
            {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => (
              <rect
                key={k}
                x="10"
                y={14 + k * 18}
                width={k % 2 ? 26 : 38}
                height="8"
                rx="3"
                fill={C.skyDeep}
              />
            ))}
          </g>
        </g>
      </g>
      <Clock x={272} y={44} r={14} delay={0.4} />
      <g className="w-spin-slow" style={{ transformOrigin: "272px 44px" }}>
        <line
          x1="272"
          y1="44"
          x2="272"
          y2="33"
          stroke={C.ember}
          strokeWidth="2"
          strokeLinecap="round"
        />
      </g>
      <Label x={272} y={76} size={12} delay={1.2}>
        an hour gone
      </Label>
    </Frame>
  );
}

function LoopReward() {
  return (
    <Frame label="The reward: relief, distraction, a lift in mood">
      <Loop on={2} seen={3} />
      <g transform="translate(20 62)">
        <path
          d="M0 22 L10 6 L18 34 L26 2 L34 30 L42 12 L52 22"
          fill="none"
          stroke={C.ember}
          strokeWidth="3"
          strokeLinejoin="round"
          className="w-fade-out"
          style={at(0.6)}
        />
        <path
          d="M0 22 Q13 16 26 22 T52 22"
          fill="none"
          stroke={C.tide}
          strokeWidth="3"
          className="w-up"
          style={at(1.4)}
        />
        <text
          x="26"
          y="58"
          textAnchor="middle"
          fontSize="12"
          fontWeight="800"
          fill={C.ink}
          className="w-up"
          style={at(1.6)}
        >
          relief
        </text>
      </g>
      <g className="w-up" style={at(2)}>
        <circle cx="268" cy="80" r="16" fill={C.sun} />
        <text
          x="268"
          y="116"
          textAnchor="middle"
          fontSize="12"
          fontWeight="800"
          fill={C.ink}
        >
          a lift
        </text>
      </g>
    </Frame>
  );
}

function LoopSpin() {
  return (
    <Frame label="The loop running on its own, faster than a decision">
      <Loop seen={3} spin />
      <g className="w-up" style={at(1.5)}>
        <rect x="222" y="22" width="88" height="34" rx="10" fill={C.white} />
        <text
          x="266"
          y="44"
          textAnchor="middle"
          fontSize="12"
          fontWeight="800"
          fill={C.soft}
        >
          Decide?
        </text>
        <line
          x1="236"
          y1="39"
          x2="296"
          y2="39"
          stroke={C.ember}
          strokeWidth="2.5"
          className="w-strike"
          style={at(2.4)}
        />
      </g>
    </Frame>
  );
}

function PlanVsSetting() {
  return (
    <Frame label="A balance tipping: the setting outweighs the plan" night>
      <polygon points="160,150 148,170 172,170" fill={C.soft} />
      <g className="w-tilt" style={{ transformOrigin: "160px 150px" }}>
        <rect x="40" y="146" width="240" height="6" rx="3" fill={C.ink} />
        <g transform="translate(46 96)">
          <rect width="64" height="48" rx="6" fill={C.white} />
          <line
            x1="10"
            y1="16"
            x2="54"
            y2="16"
            stroke={C.skyDeep}
            strokeWidth="4"
            strokeLinecap="round"
          />
          <line
            x1="10"
            y1="28"
            x2="44"
            y2="28"
            stroke={C.skyDeep}
            strokeWidth="4"
            strokeLinecap="round"
          />
          <text
            x="32"
            y="-8"
            textAnchor="middle"
            fontSize="13"
            fontWeight="800"
            fill={C.ink}
          >
            The plan
          </text>
        </g>
        <g transform="translate(196 78)">
          <Bed x={0} y={26} />
          <Phone x={50} y={0} s={0.75} />
          <circle cx="12" cy="8" r="9" fill={C.white} />
          <circle cx="16" cy="5" r="7.5" fill={C.dusk} />
          <text
            x="42"
            y="-8"
            textAnchor="middle"
            fontSize="13"
            fontWeight="800"
            fill={C.ink}
          >
            The setting
          </text>
        </g>
      </g>
    </Frame>
  );
}

function PullNotTank() {
  return (
    <Frame label="Not a tank to drain: dopamine is the pull toward something">
      <g className="w-fade-out" style={at(1.6)}>
        <rect
          x="40"
          y="56"
          width="58"
          height="84"
          rx="10"
          fill={C.white}
          stroke={C.ink}
          strokeWidth="2.5"
        />
        <rect x="46" y="96" width="46" height="38" rx="6" fill={C.skyDeep} />
        <text
          x="69"
          y="48"
          textAnchor="middle"
          fontSize="12"
          fontWeight="800"
          fill={C.ink}
        >
          a tank?
        </text>
        <line
          x1="34"
          y1="54"
          x2="104"
          y2="142"
          stroke={C.ember}
          strokeWidth="4"
          strokeLinecap="round"
          className="w-strike"
          style={at(0.8)}
        />
      </g>
      <g className="w-up" style={at(2.1)}>
        <circle cx="120" cy="104" r="14" fill={C.tide} />
        <rect x="108" y="120" width="24" height="30" rx="10" fill={C.tide} />
        <g className="w-pull">
          <path
            d="M146 112 H226"
            stroke={C.dawn}
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray="2 10"
          />
          <path
            d="M216 102 L230 112 L216 122"
            fill="none"
            stroke={C.dawn}
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
        <Phone x={244} y={92} s={1} />
        <text
          x="186"
          y="80"
          textAnchor="middle"
          fontSize="14"
          fontWeight="800"
          fill={C.ink}
        >
          wanting: a pull
        </text>
      </g>
    </Frame>
  );
}

function CueFirst() {
  const xs = [56, 160, 264];
  const names = ["Cue", "Routine", "Reward"];
  const fills = [C.dawn, C.tide, C.ember];
  return (
    <Frame label="Cue, routine, reward in a row; step in at the cue">
      <line
        x1="56"
        y1="110"
        x2="264"
        y2="110"
        stroke={C.white}
        strokeWidth="6"
        strokeLinecap="round"
      />
      {xs.map((x, k) => (
        <g key={k} opacity={k === 0 ? 1 : 0.5}>
          <circle cx={x} cy="110" r="24" fill={fills[k]} />
          <text
            x={x}
            y="115"
            textAnchor="middle"
            fontSize="10.5"
            fontWeight="800"
            fill={C.white}
          >
            {names[k]}
          </text>
        </g>
      ))}
      <g className="w-drop" style={at(0.6)}>
        <line
          x1="56"
          y1="40"
          x2="56"
          y2="80"
          stroke={C.ink}
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path d="M56 40 H94 L86 50 L94 60 H56Z" fill={C.sun} />
      </g>
      <Label x={112} y={56} anchor="start" size={14} delay={1.4}>
        Step in here
      </Label>
      <Label x={160} y={156} size={12} weight={700} fill={C.soft} delay={2}>
        the earliest place you can act
      </Label>
    </Frame>
  );
}

/** A simple person: head and rounded body, standing on (x, y). */
function Person({ x, y, fill = C.tide, s = 1, className = "", style }: { x: number; y: number; fill?: string; s?: number; className?: string; style?: CSSProperties }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className={className} style={style}>
        <circle cx="0" cy={-44 * s} r={11 * s} fill={fill} />
        <rect x={-12 * s} y={-31 * s} width={24 * s} height={31 * s} rx={10 * s} fill={fill} />
      </g>
    </g>
  );
}

function Bubble({ x, y, w, text, delay = 0, fill = C.white, ink = C.ink, tail = "left" }: { x: number; y: number; w: number; text: string; delay?: number; fill?: string; ink?: string; tail?: "left" | "right" }) {
  const tx = tail === "left" ? x + 14 : x + w - 14;
  return (
    <g className="w-pop" style={at(delay)}>
      <rect x={x} y={y} width={w} height="26" rx="12" fill={fill} />
      <path d={`M${tx - 5} ${y + 25} L${tx} ${y + 34} L${tx + 6} ${y + 25}Z`} fill={fill} />
      <text x={x + w / 2} y={y + 17.5} textAnchor="middle" fontSize="12" fontWeight="800" fill={ink}>
        {text}
      </text>
    </g>
  );
}

/** A soft ember cloud: the urge. */
function Urge({ x, y, s = 1, className = "w-throb", delay = 0 }: { x: number; y: number; s?: number; className?: string; delay?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} style={{ transformOrigin: "0 0", transformBox: "view-box" }}>
      <g className={className} style={at(delay)}>
        <circle cx="-14" cy="4" r="16" fill={C.ember} />
        <circle cx="8" cy="-6" r="20" fill={C.ember} />
        <circle cx="24" cy="8" r="13" fill={C.ember} />
        <rect x="-26" y="4" width="58" height="16" rx="8" fill={C.ember} />
      </g>
    </g>
  );
}

function TitleDay({ title }: { title: string }) {
  return (
    <Frame label={title}>
      <circle cx="262" cy="44" r="16" fill={C.sun} className="w-bob" />
      <g className="w-cloud">
        <ellipse cx="70" cy="44" rx="26" ry="9" fill={C.white} />
        <ellipse cx="86" cy="38" rx="16" ry="9" fill={C.white} />
      </g>
      <Label x={160} y={100} size={21} delay={0.3}>
        {title}
      </Label>
    </Frame>
  );
}

function Fight() {
  return (
    <Frame label="A person pushing hard against a big urge cloud">
      <Person x={104} y={146} className="w-shake" />
      <line x1="114" y1="118" x2="150" y2="104" stroke={C.tide} strokeWidth="7" strokeLinecap="round" className="w-shake" />
      <Urge x={196} y={96} s={1.6} />
      <Label x={196} y={44} size={13} weight={800} delay={1}>
        push it away
      </Label>
      <Label x={86} y={44} size={13} weight={800} delay={1.6}>
        argue
      </Label>
    </Frame>
  );
}

function Bars2821() {
  const base = 136;
  const h = (p: number) => p * 2.9;
  return (
    <Frame label="Quit after a year: 28 percent with the acceptance-based app, 21 percent with the standard app">
      <Label x={160} y={24} size={13} weight={800}>
        Quit after a year
      </Label>
      {[
        { x: 96, p: 28, fill: C.tide, name: "Acceptance app" },
        { x: 178, p: 21, fill: C.soft, name: "Standard app" },
      ].map((b, k) => (
        <g key={k}>
          <rect x={b.x} y={base - h(b.p)} width="46" height={h(b.p)} rx="4" fill={b.fill} className="w-grow" style={at(0.3 + k * 0.3)} />
          <text x={b.x + 23} y={base - h(b.p) - 8} textAnchor="middle" fontSize="15" fontWeight="800" fill={C.ink} className="w-up" style={at(1 + k * 0.3)}>
            {b.p}%
          </text>
          <text x={b.x + 23} y={base + 15} textAnchor="middle" fontSize="10.5" fontWeight="700" fill={C.ink}>
            {b.name}
          </text>
        </g>
      ))}
      <line x1="80" y1={base} x2="240" y2={base} stroke={C.ink} strokeWidth="1.5" />
    </Frame>
  );
}

function Willing() {
  return (
    <Frame label="A person walking toward their plan with the urge cloud tagging along">
      <g className="w-walk">
        <Person x={130} y={150} />
        <Urge x={92} y={72} s={0.75} className="w-bob" />
      </g>
      <line x1="250" y1="80" x2="250" y2="150" stroke={C.ink} strokeWidth="3" strokeLinecap="round" />
      <path d="M250 80 H288 L280 90 L288 100 H250Z" fill={C.sun} />
      <Label x={262} y={70} size={12} delay={0.6}>
        your plan
      </Label>
      <Label x={96} y={40} size={12} delay={1.2}>
        it can come along
      </Label>
    </Frame>
  );
}

function Bus({ mode }: { mode: "shout" | "argue" | "drive" }) {
  return (
    <g className={mode === "argue" ? "w-wobble" : mode === "drive" ? "w-rumble" : ""}>
      <rect x="54" y="84" width="212" height="62" rx="14" fill="#F6C66B" />
      <rect x="54" y="128" width="212" height="8" fill={C.dawn} />
      {[70, 112, 154, 196].map((x) => (
        <rect key={x} x={x} y="94" width="34" height="24" rx="5" fill={C.white} />
      ))}
      <rect x="238" y="94" width="20" height="30" rx="5" fill={C.white} />
      {/* The passenger in the back, the driver in front. */}
      <circle cx="87" cy="108" r="8" fill={C.ember} />
      <circle cx="248" cy="106" r="7" fill={C.tide} />
      <circle cx="96" cy="148" r="12" fill={C.ink} />
      <circle cx="226" cy="148" r="12" fill={C.ink} />
      <circle cx="96" cy="148" r="4" fill={C.soft} />
      <circle cx="226" cy="148" r="4" fill={C.soft} />
    </g>
  );
}

function Road({ moving = false }: { moving?: boolean }) {
  return (
    <g>
      <rect x="0" y="158" width="320" height="42" fill="#9AA7B2" />
      <g className={moving ? "w-road" : ""}>
        {Array.from({ length: 12 }, (_, k) => (
          <rect key={k} x={k * 40 - 20} y="176" width="22" height="4" rx="2" fill={C.white} />
        ))}
      </g>
    </g>
  );
}

function BusScene({ mode }: { mode: "shout" | "argue" | "drive" }) {
  const label =
    mode === "shout" ? "A bus: the urge is a loud passenger in the back" : mode === "argue" ? "The driver turns to argue and the bus swerves" : "The driver keeps driving toward the flag while the passenger shouts";
  return (
    <Frame label={label}>
      <Road moving={mode !== "argue"} />
      <Bus mode={mode} />
      {mode === "shout" && (
        <>
          <Bubble x={40} y={34} w={84} text="Just once!" delay={0.6} fill={C.ember} ink={C.white} />
          <Bubble x={128} y={18} w={110} text="You deserve it!" delay={1.6} fill={C.ember} ink={C.white} />
        </>
      )}
      {mode === "argue" && (
        <>
          <Bubble x={40} y={34} w={84} text="Just once!" fill={C.ember} ink={C.white} />
          <Bubble x={186} y={34} w={96} text="Be quiet!" delay={0.5} fill={C.white} tail="right" />
          <Label x={160} y={24} size={12} weight={700} fill={C.soft} delay={1.4}>
            eyes off the road
          </Label>
        </>
      )}
      {mode === "drive" && (
        <>
          <g opacity="0.7">
            <Bubble x={40} y={42} w={84} text="Just once!" fill={C.ember} ink={C.white} />
          </g>
          <line x1="292" y1="40" x2="292" y2="92" stroke={C.ink} strokeWidth="3" strokeLinecap="round" />
          <path d="M292 40 H318 L312 49 L318 58 H292Z" fill={C.sun} />
          <Label x={232} y={32} size={12} delay={0.8}>
            where you planned
          </Label>
        </>
      )}
    </Frame>
  );
}

function MeterWalk() {
  return (
    <Frame label="An urge meter at 9, and a person walking out of the room anyway">
      <rect x="30" y="34" width="24" height="112" rx="12" fill={C.white} />
      <rect x="30" y={34 + 112 * 0.1} width="24" height={112 * 0.9} rx="12" fill={C.ember} className="w-grow" />
      <text x="42" y="28" textAnchor="middle" fontSize="15" fontWeight="800" fill={C.ink}>
        9
      </text>
      <rect x="250" y="52" width="46" height="98" rx="4" fill={C.white} stroke={C.ink} strokeWidth="2.5" />
      <circle cx="286" cy="102" r="3" fill={C.ink} />
      <g className="w-walk-far" style={at(0.8)}>
        <Person x={140} y={150} />
      </g>
      <Label x={150} y={40} size={13} delay={1.4}>
        strong, not in charge
      </Label>
    </Frame>
  );
}

function SlipThought({ named = false }: { named?: boolean }) {
  return (
    <Frame label={named ? "The thought has a name: the abstinence violation effect" : "A person with the thought: I already blew it"}>
      <Person x={92} y={150} fill={C.soft} />
      <circle cx="116" cy="92" r="4" fill={C.white} className="w-pop" style={at(0.3)} />
      <circle cx="126" cy="80" r="6" fill={C.white} className="w-pop" style={at(0.5)} />
      <g className="w-pop" style={at(0.8)}>
        <rect x="132" y="38" width="160" height="38" rx="18" fill={C.white} />
        <text x="212" y="62" textAnchor="middle" fontSize="13.5" fontWeight="800" fill={C.ink}>
          {"\u201CI already blew it\u201D"}
        </text>
      </g>
      {named && (
        <g className="w-up" style={at(1.2)}>
          <rect x="140" y="96" width="150" height="40" rx="8" fill={C.tide} />
          <text x="215" y="112" textAnchor="middle" fontSize="10.5" fontWeight="800" fill={C.white}>
            Abstinence
          </text>
          <text x="215" y="127" textAnchor="middle" fontSize="10.5" fontWeight="800" fill={C.white}>
            violation effect
          </text>
        </g>
      )}
    </Frame>
  );
}

function Domino() {
  const xs = [44, 88, 132, 176, 220, 264];
  return (
    <Frame label="One domino tips and knocks the rest over: one event becomes a run">
      {xs.map((x, k) => (
        <g key={k} transform={`translate(${x} 146)`}>
          <g className="w-topple" style={at(0.4 + k * 0.35)}>
            <rect x="-9" y="-56" width="18" height="56" rx="3" fill={k === 0 ? C.ember : C.white} stroke={C.ink} strokeWidth="2" />
            <circle cx="0" cy="-40" r="2.5" fill={C.ink} />
            <circle cx="0" cy="-16" r="2.5" fill={C.ink} />
          </g>
        </g>
      ))}
      <Label x={44} y={40} size={12} delay={0.4}>
        one slip
      </Label>
      <Label x={200} y={40} size={12} delay={2}>
        a run of them
      </Label>
    </Frame>
  );
}

function AllOrNothing() {
  return (
    <Frame label="A switch with only two positions, perfect or ruined, and nothing in between">
      <text x="88" y="66" textAnchor="middle" fontSize="13" fontWeight="800" fill={C.tide}>
        Perfect
      </text>
      <text x="232" y="66" textAnchor="middle" fontSize="13" fontWeight="800" fill={C.ember}>
        Ruined
      </text>
      <rect x="70" y="80" width="180" height="40" rx="20" fill={C.white} />
      <g className="w-snap">
        <circle cx="90" cy="100" r="16" fill={C.ink} />
      </g>
      <Label x={160} y={146} size={12} weight={700} fill={C.soft} delay={1.6}>
        nothing in between
      </Label>
    </Frame>
  );
}

function WhoVsWhat() {
  return (
    <Frame label="Two labels: I'm weak, locked and fixed; what happened, which you can change">
      <g className="w-fade-out" style={at(2)}>
        <rect x="26" y="50" width="120" height="70" rx="10" fill={C.white} />
        <text x="86" y="78" textAnchor="middle" fontSize="13" fontWeight="800" fill={C.ink}>
          {"\u201CI'm weak\u201D"}
        </text>
        <rect x="76" y="92" width="20" height="16" rx="3" fill={C.soft} />
        <path d="M80 92 V86 a6 6 0 0 1 12 0 V92" fill="none" stroke={C.soft} strokeWidth="3" />
      </g>
      <g className="w-pop" style={at(1)}>
        <rect x="170" y="44" width="128" height="82" rx="10" fill={C.white} stroke={C.tide} strokeWidth="3" />
        <text x="234" y="68" textAnchor="middle" fontSize="11.5" fontWeight="800" fill={C.ink}>
          exhausted
        </text>
        <text x="234" y="84" textAnchor="middle" fontSize="11.5" fontWeight="800" fill={C.ink}>
          phone in bed
        </text>
        <text x="234" y="112" textAnchor="middle" fontSize="11" fontWeight="800" fill={C.tide}>
          can change
        </text>
      </g>
    </Frame>
  );
}

function NoReset() {
  return (
    <Frame label="A row of days, one slip among them, and the rest still filled in">
      <Label x={160} y={36} size={13}>
        your skills, plans, good days
      </Label>
      {Array.from({ length: 14 }, (_, k) => (
        <rect key={k} x={34 + k * 18} y="62" width="14" height="30" rx="3" fill={k === 8 ? C.ember : C.tide} className="w-pop" style={at(0.2 + k * 0.08)} />
      ))}
      <Label x={181} y={116} size={12} weight={700} fill={C.soft} delay={1.8}>
        one slip, and the rest stays
      </Label>
    </Frame>
  );
}

function NextHour() {
  // A clock with the next hour shaded: from the minute hand at 12, one full turn ahead is too much, so
  // show a sector from 7:30 to 8:30 on the hour hand's dial.
  const cx = 160;
  const cy = 88;
  const r = 50;
  const a0 = (-90 + 7.5 * 30) * (Math.PI / 180);
  const a1 = (-90 + 8.5 * 30) * (Math.PI / 180);
  return (
    <Frame label="A clock with the next hour shaded in">
      <circle cx={cx} cy={cy} r={r} fill={C.white} stroke={C.ink} strokeWidth="3" />
      <path d={`M${cx} ${cy} L${cx + r * Math.cos(a0)} ${cy + r * Math.sin(a0)} A${r} ${r} 0 0 1 ${cx + r * Math.cos(a1)} ${cy + r * Math.sin(a1)}Z`} fill={C.tide} opacity="0.85" className="w-pop" style={at(0.6)} />
      <line x1={cx} y1={cy} x2={cx + 28 * Math.cos(a0)} y2={cy + 28 * Math.sin(a0)} stroke={C.ink} strokeWidth="4" strokeLinecap="round" />
      <line x1={cx} y1={cy} x2={cx} y2={cy + 40} stroke={C.ink} strokeWidth="3" strokeLinecap="round" />
      <Label x={252} y={92} size={13} delay={1.2}>
        the next hour
      </Label>
    </Frame>
  );
}

function Calendar21({ crossed = false }: { crossed?: boolean }) {
  return (
    <Frame label={crossed ? "21 days, crossed out: not from this kind of study" : "A calendar with a question: 21 days?"}>
      <rect x="40" y="36" width="130" height="108" rx="8" fill={C.white} />
      <rect x="40" y="36" width="130" height="20" rx="8" fill={C.ember} />
      {Array.from({ length: 21 }, (_, k) => (
        <rect key={k} x={48 + (k % 7) * 17} y={64 + Math.floor(k / 7) * 22} width="12" height="14" rx="2" fill={C.skyDeep} className="w-pop" style={at(0.1 + k * 0.04)} />
      ))}
      <g className="w-pop" style={at(1.2)}>
        <text x="240" y="98" textAnchor="middle" fontSize="28" fontWeight="800" fill={C.ink}>
          21 days?
        </text>
        {crossed && <line x1="180" y1="88" x2="300" y2="88" stroke={C.ember} strokeWidth="4" strokeLinecap="round" className="w-strike" style={at(1.8)} />}
      </g>
      {crossed && (
        <Label x={240} y={124} size={11} weight={700} fill={C.soft} delay={2.4}>
          not from this kind of study
        </Label>
      )}
    </Frame>
  );
}

function Range66() {
  const x = (d: number) => 30 + (d / 260) * 260;
  return (
    <Frame label="A range from 18 to 254 days, with the middle at 66">
      <line x1={x(0)} y1="100" x2={x(260)} y2="100" stroke={C.white} strokeWidth="6" strokeLinecap="round" />
      <rect x={x(18)} y="94" width={x(254) - x(18)} height="12" rx="6" fill={C.tide} className="w-grow-x" style={at(0.3)} />
      {[18, 254].map((d) => (
        <text key={d} x={x(d)} y="128" textAnchor="middle" fontSize="12" fontWeight="800" fill={C.ink} className="w-up" style={at(1)}>
          {d}
        </text>
      ))}
      <g className="w-drop" style={at(1.4)}>
        <circle cx={x(66)} cy="100" r="11" fill={C.sun} stroke={C.white} strokeWidth="3" />
        <text x={x(66)} y="74" textAnchor="middle" fontSize="15" fontWeight="800" fill={C.ink}>
          66 days
        </text>
      </g>
      <Label x={160} y={30} size={12} weight={700} fill={C.soft} delay={2}>
        until it felt automatic
      </Label>
    </Frame>
  );
}

function CurveDip() {
  return (
    <Frame label="A rising curve with one missed day marked, still rising after it">
      <path d="M30 140 C80 100 110 80 150 70" fill="none" stroke={C.tide} strokeWidth="4" strokeLinecap="round" pathLength={1} className="w-path" />
      <path d="M162 70 C200 60 240 52 292 48" fill="none" stroke={C.tide} strokeWidth="4" strokeLinecap="round" pathLength={1} className="w-path" style={at(1.4)} />
      <circle cx="156" cy="72" r="5" fill={C.ember} className="w-pop" style={at(1.1)} />
      <Label x={156} y={100} size={11.5} weight={800} delay={1.2}>
        one missed day
      </Label>
      <Label x={250} y={80} size={11.5} weight={800} fill={C.tide} delay={2.4}>
        still rising
      </Label>
    </Frame>
  );
}

function FadeWaves() {
  return (
    <Frame label="The old habit as a wave getting smaller over time, with one sudden spike">
      <path
        d="M20 96 Q34 40 48 96 T76 96 Q88 56 100 96 T124 96 Q134 70 144 96 T164 96 Q172 80 180 96 T196 96 Q204 30 212 96 Q222 86 232 96 T252 96 Q258 90 264 96 T300 96"
        fill="none"
        stroke={C.ember}
        strokeWidth="3.5"
        strokeLinejoin="round"
        pathLength={1}
        className="w-path w-path-slow"
      />
      <Label x={206} y={22} size={12} delay={2.2}>
        an old cue
      </Label>
      <Label x={160} y={136} size={12} weight={700} fill={C.soft} delay={2.8}>
        fades in waves, not on a date
      </Label>
    </Frame>
  );
}

function Trend() {
  return (
    <Frame label="Three months: the urge cloud smaller each month">
      {[
        { x: 70, s: 1.1, m: "Month 1" },
        { x: 160, s: 0.8, m: "Month 2" },
        { x: 250, s: 0.55, m: "Month 3" },
      ].map((d, k) => (
        <g key={k}>
          <Urge x={d.x} y={84} s={d.s} className="w-pop" delay={0.3 + k * 0.6} />
          <text x={d.x} y="138" textAnchor="middle" fontSize="12" fontWeight="800" fill={C.ink} className="w-up" style={at(0.4 + k * 0.6)}>
            {d.m}
          </text>
        </g>
      ))}
      <Label x={160} y={30} size={12} weight={700} fill={C.soft} delay={2.2}>
        easier than a month ago?
      </Label>
    </Frame>
  );
}

export function WatchScene({ art, title }: { art: WatchArt; title: string }) {
  switch (art) {
    case "title-night":
      return <TitleNight title={title} />;
    case "pie-40":
      return <Pie40 />;
    case "loop-cue":
      return <LoopCue />;
    case "loop-routine":
      return <LoopRoutine />;
    case "loop-reward":
      return <LoopReward />;
    case "loop-spin":
      return <LoopSpin />;
    case "plan-vs-setting":
      return <PlanVsSetting />;
    case "pull-not-tank":
      return <PullNotTank />;
    case "cue-first":
      return <CueFirst />;
    case "title":
      return <TitleDay title={title} />;
    case "fight":
      return <Fight />;
    case "bars-28-21":
      return <Bars2821 />;
    case "willing":
      return <Willing />;
    case "bus":
      return <BusScene mode="shout" />;
    case "bus-argue":
      return <BusScene mode="argue" />;
    case "bus-drive":
      return <BusScene mode="drive" />;
    case "meter-walk":
      return <MeterWalk />;
    case "slip-thought":
      return <SlipThought />;
    case "slip-name":
      return <SlipThought named />;
    case "domino":
      return <Domino />;
    case "all-or-nothing":
      return <AllOrNothing />;
    case "who-vs-what":
      return <WhoVsWhat />;
    case "no-reset":
      return <NoReset />;
    case "next-hour":
      return <NextHour />;
    case "calendar-21":
      return <Calendar21 />;
    case "range-66":
      return <Range66 />;
    case "myth-21":
      return <Calendar21 crossed />;
    case "curve-dip":
      return <CurveDip />;
    case "fade-waves":
      return <FadeWaves />;
    case "trend":
      return <Trend />;
  }
}
