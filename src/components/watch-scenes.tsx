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
  }
}
