"use client";
/**
 * Small single-series SVG charts. One hue per chart (theme tokens, so dark mode uses its own
 * steps), 2px lines, rounded bar ends on the baseline, recessive grid, a hover/focus tooltip,
 * and a table view for each chart.
 */
import { useId, useState, type ReactNode } from "react";

const W = 320;
const H = 160;
const PAD = { l: 28, r: 8, t: 12, b: 24 };

function Frame({ title, children, table, summary }: { title: string; children: ReactNode; table: { head: string[]; rows: (string | number)[][] }; summary: string }) {
  const id = useId();
  return (
    <figure aria-labelledby={id}>
      <figcaption id={id} className="font-semibold">
        {title}
      </figcaption>
      <p className="text-sm text-muted">{summary}</p>
      <div className="relative mt-2">{children}</div>
      <details className="mt-1 text-sm">
        <summary className="min-h-10 cursor-pointer py-2 text-muted">Show as a table</summary>
        <table className="w-full text-left">
          <thead>
            <tr>
              {table.head.map((h) => (
                <th key={h} className="py-1 pr-2 font-semibold">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((r, i) => (
              <tr key={i} className="border-t border-line">
                {r.map((c, j) => (
                  <td key={j} className="py-1 pr-2">
                    {c}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}

function Tip({ x, y, children }: { x: number; y: number; children: ReactNode }) {
  const left = `${(x / W) * 100}%`;
  return (
    <div
      role="status"
      className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full rounded-lg border border-line bg-surface px-2 py-1 text-sm whitespace-nowrap shadow"
      style={{ left, top: `${(y / H) * 100}%` }}
    >
      {children}
    </div>
  );
}

function YGrid({ max, ticks }: { max: number; ticks: number[] }) {
  const y = (v: number) => PAD.t + (1 - v / max) * (H - PAD.t - PAD.b);
  return (
    <g>
      {ticks.map((t) => (
        <g key={t}>
          <line x1={PAD.l} x2={W - PAD.r} y1={y(t)} y2={y(t)} stroke="var(--c-line)" strokeWidth={1} />
          <text x={PAD.l - 6} y={y(t) + 4} textAnchor="end" fontSize="10" fill="var(--c-muted)">
            {t}
          </text>
        </g>
      ))}
    </g>
  );
}

export function LineChart({ title, summary, labels, values, max, unit, color = "var(--c-tide)" }: { title: string; summary: string; labels: string[]; values: (number | null)[]; max: number; unit: string; color?: string }) {
  const [hover, setHover] = useState<number | null>(null);
  const n = values.length;
  const x = (i: number) => PAD.l + (n === 1 ? 0.5 : i / (n - 1)) * (W - PAD.l - PAD.r);
  const y = (v: number) => PAD.t + (1 - v / max) * (H - PAD.t - PAD.b);
  // Break the line at missing weeks.
  const segs: string[] = [];
  let cur = "";
  values.forEach((v, i) => {
    if (v == null) {
      if (cur) segs.push(cur);
      cur = "";
    } else cur += `${cur ? "L" : "M"}${x(i)},${y(v)}`;
  });
  if (cur) segs.push(cur);
  const ticks = [0, Math.round(max / 2), max];
  return (
    <Frame title={title} summary={summary} table={{ head: ["Week of", unit], rows: labels.map((l, i) => [l, values[i] ?? "–"]) }}>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`${title}. ${summary}`} onMouseLeave={() => setHover(null)}>
        <YGrid max={max} ticks={ticks} />
        {hover != null && <line x1={x(hover)} x2={x(hover)} y1={PAD.t} y2={H - PAD.b} stroke="var(--c-muted)" strokeWidth={1} strokeDasharray="3 3" />}
        {segs.map((d, i) => {
          // Soft area under each segment, down to the baseline.
          const xs = [...d.matchAll(/[ML]([\d.]+),/g)].map((m) => m[1]);
          return <path key={`a${i}`} d={`${d}L${xs.at(-1)},${H - PAD.b}L${xs[0]},${H - PAD.b}Z`} fill={color} opacity={0.12} />;
        })}
        {segs.map((d, i) => (
          <path key={i} d={d} fill="none" stroke={color} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
        ))}
        {values.map((v, i) =>
          v == null ? null : <circle key={i} cx={x(i)} cy={y(v)} r={hover === i ? 5 : 4} fill={color} stroke="var(--c-surface)" strokeWidth={2} />,
        )}
        {(() => {
          let li = -1;
          values.forEach((v, i) => v != null && (li = i));
          if (li < 0 || hover != null) return null;
          const v = values[li]!;
          return (
            <text x={Math.min(x(li), W - PAD.r - 2)} y={y(v) - 10} fontSize="11" fontWeight="700" textAnchor={li === 0 && n > 1 ? "start" : "end"} fill="var(--c-text)">
              {Math.round(v * 10) / 10}
            </text>
          );
        })()}
        {labels.map((l, i) =>
          i === 0 || i === n - 1 ? (
            <text key={i} x={x(i)} y={H - 6} fontSize="10" textAnchor={i === 0 ? "start" : "end"} fill="var(--c-muted)">
              {l}
            </text>
          ) : null,
        )}
        {values.map((_, i) => (
          <rect
            key={i}
            x={x(i) - (W - PAD.l - PAD.r) / Math.max(1, n - 1) / 2}
            y={0}
            width={(W - PAD.l - PAD.r) / Math.max(1, n - 1)}
            height={H}
            fill="transparent"
            onMouseEnter={() => setHover(i)}
            onTouchStart={() => setHover(i)}
          />
        ))}
      </svg>
      {hover != null && (
        <Tip x={x(hover)} y={values[hover] != null ? y(values[hover]!) - 8 : PAD.t}>
          Week of {labels[hover]}: <strong>{values[hover] ?? "no data"}</strong>
        </Tip>
      )}
    </Frame>
  );
}

export function BarChart({ title, summary, labels, values, max, unit, color = "var(--c-tide)" }: { title: string; summary: string; labels: string[]; values: number[]; max: number; unit: string; color?: string }) {
  const [hover, setHover] = useState<number | null>(null);
  const n = values.length;
  const band = (W - PAD.l - PAD.r) / n;
  const bw = Math.min(36, Math.max(4, band - 4));
  const y = (v: number) => PAD.t + (1 - v / max) * (H - PAD.t - PAD.b);
  const base = H - PAD.b;
  const ticks = [0, Math.round(max / 2), max].filter((v, i, a) => a.indexOf(v) === i);
  return (
    <Frame title={title} summary={summary} table={{ head: ["Week of", unit], rows: labels.map((l, i) => [l, values[i]]) }}>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`${title}. ${summary}`} onMouseLeave={() => setHover(null)}>
        <YGrid max={max} ticks={ticks} />
        {values.map((v, i) => {
          const x = PAD.l + i * band + (band - bw) / 2;
          const h = Math.max(0, base - y(v));
          const r = Math.min(4, h, bw / 2);
          // Rounded top, square on the baseline.
          const d = h <= 0 ? "" : `M${x},${base}V${base - h + r}Q${x},${base - h} ${x + r},${base - h}H${x + bw - r}Q${x + bw},${base - h} ${x + bw},${base - h + r}V${base}Z`;
          return (
            <g key={i} onMouseEnter={() => setHover(i)} onTouchStart={() => setHover(i)}>
              <rect x={PAD.l + i * band} y={0} width={band} height={H} fill="transparent" />
              {d && <path d={d} fill={color} opacity={hover == null || hover === i ? 1 : 0.6} />}
            </g>
          );
        })}
        <line x1={PAD.l} x2={W - PAD.r} y1={base} y2={base} stroke="var(--c-muted)" strokeWidth={1} />
        {labels.map((l, i) =>
          i === 0 || i === n - 1 ? (
            <text key={i} x={PAD.l + i * band + band / 2} y={H - 6} fontSize="10" textAnchor="middle" fill="var(--c-muted)">
              {l}
            </text>
          ) : null,
        )}
      </svg>
      {hover != null && (
        <Tip x={PAD.l + hover * band + band / 2} y={y(values[hover]) - 6}>
          Week of {labels[hover]}: <strong>{values[hover]}</strong> {unit.toLowerCase()}
        </Tip>
      )}
    </Frame>
  );
}

/** Sequential single-hue grid: rows × columns of counts. */
export function Heatmap({ title, summary, rows, cols, grid }: { title: string; summary: string; rows: readonly string[]; cols: readonly string[]; grid: number[][] }) {
  const max = Math.max(1, ...grid.flat());
  const [hover, setHover] = useState<[number, number] | null>(null);
  return (
    <Frame title={title} summary={summary} table={{ head: ["", ...cols], rows: rows.map((r, i) => [r, ...grid[i]]) }}>
      <div className="grid gap-[2px]" style={{ gridTemplateColumns: `3rem repeat(${cols.length}, 1fr)` }} onMouseLeave={() => setHover(null)}>
        <span />
        {cols.map((c) => (
          <span key={c} className="pb-1 text-center text-[0.6875rem] text-muted">
            {c}
          </span>
        ))}
        {rows.map((r, i) => (
          <div key={r} className="contents">
            <span className="flex items-center text-xs text-muted">{r}</span>
            {cols.map((c, j) => {
              const v = grid[i][j];
              return (
                <span
                  key={c}
                  title={`${r} ${c}: ${v}`}
                  onMouseEnter={() => setHover([i, j])}
                  className={`h-8 rounded-[4px] ${hover && hover[0] === i && hover[1] === j ? "ring-2 ring-text" : ""}`}
                  style={{ background: v ? `color-mix(in oklab, var(--c-tide) ${20 + (v / max) * 80}%, var(--c-surface))` : "var(--c-surface-2)" }}
                />
              );
            })}
          </div>
        ))}
      </div>
      <p className="mt-2 min-h-5 text-sm" aria-live="polite">
        {hover ? `${rows[hover[0]]}, ${cols[hover[1]].toLowerCase()}: ${grid[hover[0]][hover[1]]}` : ""}
      </p>
    </Frame>
  );
}

const MOOD_WORD = ["", "Very low", "Low", "Okay", "Good", "Very good"];

/**
 * The daily diary graph: mood on top (1 to 5) and urge strength below (0 to 10), on one shared
 * row of days so a low-mood day sits right above its urges. Two panels, not two axes on one plot.
 * Slip days carry a marker and a label under the bars. Empty days stay empty.
 */
export function DiaryChart({ days, labels }: { days: { mood: number | null; strongest: number | null; slip: boolean | null; uses: number | null }[]; labels: string[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const n = days.length;
  const PL = 40; // room for the mood words
  const H2 = 250;
  const top = { t: 14, b: 92 }; // mood panel
  const bot = { t: 120, b: 214 }; // urge panel
  const band = (W - PL - PAD.r) / n;
  const cx = (i: number) => PL + i * band + band / 2;
  const my = (v: number) => top.b - ((v - 1) / 4) * (top.b - top.t);
  const uy = (v: number) => bot.b - (v / 10) * (bot.b - bot.t);
  const segs: string[] = [];
  let cur = "";
  days.forEach((d, i) => {
    if (d.mood == null) {
      if (cur) segs.push(cur);
      cur = "";
    } else cur += `${cur ? "L" : "M"}${cx(i)},${my(d.mood)}`;
  });
  if (cur) segs.push(cur);
  const bw = Math.min(16, band - 3);
  const slipCount = days.filter((d) => d.slip).length;
  const logged = days.filter((d) => d.slip != null || d.mood != null).length;
  const summary = logged ? `${logged} of the last ${n} days logged${slipCount ? `, ${slipCount} with a slip` : ""}. Look for days where low mood and strong urges line up.` : "Fills in from your check-ins: mood each day, and the strongest urge each evening.";
  return (
    <Frame
      title="Your diary: mood and urges"
      summary={summary}
      table={{ head: ["Day", "Mood", "Strongest urge", "Slip"], rows: labels.map((l, i) => [l, days[i].mood != null ? MOOD_WORD[days[i].mood!] : "–", days[i].strongest ?? "–", days[i].slip == null ? "–" : days[i].slip ? `Yes${days[i].uses ? ` (${days[i].uses === 3 ? "3+" : days[i].uses})` : ""}` : "No"]) }}
    >
      <svg viewBox={`0 0 ${W} ${H2}`} className="w-full" role="img" aria-label={`Your diary. ${summary}`} onMouseLeave={() => setHover(null)} data-diary>
        <text x={PL} y={top.t - 4} fontSize="10" fontWeight="700" fill="var(--c-text)">
          Mood
        </text>
        {[1, 3, 5].map((v) => (
          <g key={v}>
            <line x1={PL} x2={W - PAD.r} y1={my(v)} y2={my(v)} stroke="var(--c-line)" strokeWidth={1} />
            <text x={PL - 6} y={my(v) + 4} textAnchor="end" fontSize="9" fill="var(--c-muted)">
              {v === 1 ? "Low" : v === 5 ? "Great" : "OK"}
            </text>
          </g>
        ))}
        {segs.map((d, i) => (
          <path key={i} d={d} fill="none" stroke="var(--c-dawn)" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
        ))}
        {days.map((d, i) => (d.mood == null ? null : <circle key={i} cx={cx(i)} cy={my(d.mood)} r={hover === i ? 5 : 4} fill="var(--c-dawn)" stroke="var(--c-surface)" strokeWidth={2} />))}

        <text x={PL} y={bot.t - 6} fontSize="10" fontWeight="700" fill="var(--c-text)">
          Strongest urge
        </text>
        {[0, 5, 10].map((v) => (
          <g key={v}>
            <line x1={PL} x2={W - PAD.r} y1={uy(v)} y2={uy(v)} stroke="var(--c-line)" strokeWidth={1} />
            <text x={PL - 6} y={uy(v) + 4} textAnchor="end" fontSize="9" fill="var(--c-muted)">
              {v}
            </text>
          </g>
        ))}
        {days.map((d, i) => {
          if (d.strongest == null) return null;
          const x = cx(i) - bw / 2;
          const h = Math.max(d.strongest === 0 ? 0 : 2, bot.b - uy(d.strongest));
          const r = Math.min(4, h, bw / 2);
          const path = h <= 0 ? "" : `M${x},${bot.b}V${bot.b - h + r}Q${x},${bot.b - h} ${x + r},${bot.b - h}H${x + bw - r}Q${x + bw},${bot.b - h} ${x + bw},${bot.b - h + r}V${bot.b}Z`;
          return path ? <path key={i} d={path} fill="var(--c-mist)" opacity={hover == null || hover === i ? 1 : 0.6} /> : <rect key={i} x={x} y={bot.b - 1.5} width={bw} height={1.5} fill="var(--c-mist)" />;
        })}
        {days.map((d, i) =>
          d.slip ? (
            <g key={`s${i}`}>
              <circle cx={cx(i)} cy={bot.b + 10} r={4} fill="var(--c-ember)" />
            </g>
          ) : null,
        )}
        {slipCount > 0 && (
          <text x={W - PAD.r} y={bot.b + 26} textAnchor="end" fontSize="9" fill="var(--c-muted)">
            ● slip day
          </text>
        )}
        {labels.map((l, i) =>
          i === 0 || i === n - 1 ? (
            <text key={i} x={cx(i)} y={H2 - 4} fontSize="10" textAnchor={i === 0 ? "start" : "end"} fill="var(--c-muted)">
              {l}
            </text>
          ) : null,
        )}
        {hover != null && <line x1={cx(hover)} x2={cx(hover)} y1={top.t} y2={bot.b} stroke="var(--c-muted)" strokeWidth={1} strokeDasharray="3 3" />}
        {days.map((_, i) => (
          <rect key={`h${i}`} x={PL + i * band} y={0} width={band} height={H2} fill="transparent" onMouseEnter={() => setHover(i)} onTouchStart={() => setHover(i)} />
        ))}
      </svg>
      {hover != null && (
        <div role="status" className="pointer-events-none absolute z-10 -translate-x-1/2 rounded-lg border border-line bg-surface px-2 py-1 text-sm whitespace-nowrap shadow" style={{ left: `${(cx(hover) / W) * 100}%`, top: 0 }}>
          <strong>{labels[hover]}</strong> · mood {days[hover].mood != null ? MOOD_WORD[days[hover].mood!].toLowerCase() : "not logged"} · urge {days[hover].strongest ?? "–"}
          {days[hover].slip ? " · slip" : ""}
        </div>
      )}
    </Frame>
  );
}

/** Horizontal bars for "how often each came up": label on the left, count at the bar's end. */
export function HBars({ title, summary, items, unit, color = "var(--c-tide)" }: { title: string; summary: string; items: { label: string; n: number }[]; unit: string; color?: string }) {
  const max = Math.max(1, ...items.map((x) => x.n));
  return (
    <Frame title={title} summary={summary} table={{ head: ["", unit], rows: items.map((x) => [x.label, x.n]) }}>
      <ul className="flex flex-col gap-2" aria-label={title}>
        {items.map((x) => (
          <li key={x.label} className="grid grid-cols-[minmax(0,11.5rem)_1fr] items-center gap-3 text-[0.9375rem]">
            <span className="truncate">{x.label}</span>
            <span className="flex items-center gap-2">
              <span className="h-3 rounded-r-full" style={{ width: `${(x.n / max) * 100}%`, minWidth: 6, background: color }} />
              <span className="font-bold tabular-nums">{x.n}</span>
            </span>
          </li>
        ))}
      </ul>
    </Frame>
  );
}
