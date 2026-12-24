"use client";
/**
 * Small single-series SVG charts. One hue per chart (theme tokens, so dark mode uses its own
 * steps), 2px lines, rounded bar ends on the baseline, recessive grid, a hover/tap tooltip, and a
 * table view for each chart. Tapping a chart opens it full screen: taller, every point labelled
 * with its value, every day or week named, and the numbers listed underneath.
 */
import { useEffect, useId, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { IconArrowsMaximize, IconX } from "@tabler/icons-react";

const W = 320;
type Box = { H: number; l: number; r: number; t: number; b: number };
const SMALL: Box = { H: 160, l: 28, r: 8, t: 12, b: 24 };
const BIG: Box = { H: 260, l: 28, r: 10, t: 20, b: 52 };

function Table({ head, rows }: { head: string[]; rows: (string | number)[][] }) {
  return (
    <table className="w-full text-left">
      <thead>
        <tr>
          {head.map((h, i) => (
            <th key={i} className="py-1 pr-2 font-semibold">
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((r, i) => (
          <tr key={i} className="border-t border-line">
            {r.map((c, j) => (
              <td key={j} className="py-1 pr-2 tabular-nums">
                {c}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Frame({ title, render, table, summary, onToggle }: { title: string; render: (big: boolean) => ReactNode; table: { head: string[]; rows: (string | number)[][] }; summary: string; onToggle?: () => void }) {
  const id = useId();
  const [open, setOpenRaw] = useState(false);
  // Opening or closing clears any tooltip left over from the tap.
  const setOpen = (v: boolean) => {
    onToggle?.();
    setOpenRaw(v);
  };
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpenRaw(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);
  return (
    <figure aria-labelledby={id} data-chart={title}>
      <div className="flex items-start justify-between gap-2">
        <div>
          <figcaption id={id} className="font-semibold">
            {title}
          </figcaption>
          <p className="text-sm text-muted">{summary}</p>
        </div>
        <button type="button" onClick={() => setOpen(true)} aria-label={`Open ${title} full screen`} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-muted hover:bg-surface-2">
          <IconArrowsMaximize size={20} aria-hidden />
        </button>
      </div>
      <div className="relative mt-2 cursor-zoom-in" onClick={() => setOpen(true)}>
        {render(false)}
      </div>
      <details className="mt-1 text-sm">
        <summary className="min-h-10 cursor-pointer py-2 text-muted">Show as a table</summary>
        <Table {...table} />
      </details>
      {open &&
        createPortal(
          <div role="dialog" aria-modal="true" aria-label={title} className="fixed inset-0 z-[80] overflow-y-auto bg-bg" data-chart-full>
            <div className="mx-auto max-w-3xl px-4 pt-4 pb-16">
              <div className="sticky top-0 z-10 -mx-4 flex items-center justify-between gap-3 bg-bg px-4 py-2">
                <h2 className="font-display text-[1.375rem]">{title}</h2>
                <button type="button" onClick={() => setOpen(false)} aria-label="Close" className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-surface-2">
                  <IconX size={24} aria-hidden />
                </button>
              </div>
              <p className="text-[0.9375rem] text-muted">{summary}</p>
              <p className="mt-1 text-sm text-muted">Built only from what you&apos;ve logged. Tap or hover any part for its details.</p>
              <div className="relative mt-4 rounded-[var(--radius-card)] bg-surface p-3">{render(true)}</div>
              <h3 className="mt-6 mb-1 font-semibold">The numbers</h3>
              <div className="rounded-[var(--radius-card)] bg-surface p-3 text-[0.9375rem]">
                <Table {...table} />
              </div>
            </div>
          </div>,
          document.body,
        )}
    </figure>
  );
}

/** Tooltip anchored at the point, opening toward the middle so it never runs off the edge. */
function Tip({ x, y, H, children }: { x: number; y: number; H: number; children: ReactNode }) {
  const f = x / W;
  const shift = f < 0.3 ? "0%" : f > 0.7 ? "-100%" : "-50%";
  return (
    <div
      role="status"
      className="pointer-events-none absolute z-10 rounded-lg border border-line bg-surface px-2 py-1 text-sm whitespace-nowrap shadow"
      style={{ left: `${f * 100}%`, top: `${(y / H) * 100}%`, transform: `translate(${shift}, -100%)` }}
    >
      {children}
    </div>
  );
}

function YGrid({ max, ticks, box }: { max: number; ticks: number[]; box: Box }) {
  const y = (v: number) => box.t + (1 - v / max) * (box.H - box.t - box.b);
  return (
    <g>
      {ticks.map((t) => (
        <g key={t}>
          <line x1={box.l} x2={W - box.r} y1={y(t)} y2={y(t)} stroke="var(--c-line)" strokeWidth={1} />
          <text x={box.l - 6} y={y(t) + 4} textAnchor="end" fontSize="10" fill="var(--c-muted)">
            {t}
          </text>
        </g>
      ))}
    </g>
  );
}

/** X labels: first and last when small; every one, slanted, when full screen. */
function XLabels({ labels, x, y, big, all }: { labels: string[]; x: (i: number) => number; y: number; big: boolean; all?: boolean }) {
  const n = labels.length;
  return (
    <g>
      {labels.map((l, i) =>
        all ? (
          <text key={i} x={x(i)} y={y} fontSize={big ? 9 : 10} textAnchor="middle" fill="var(--c-muted)">
            {l}
          </text>
        ) : big ? (
          <text key={i} x={x(i)} y={y} fontSize="8.5" textAnchor="end" fill="var(--c-muted)" transform={`rotate(-45 ${x(i)} ${y})`}>
            {l}
          </text>
        ) : i === 0 || i === n - 1 ? (
          <text key={i} x={x(i)} y={y} fontSize="10" textAnchor={n === 1 ? "middle" : i === 0 ? "start" : "end"} fill="var(--c-muted)">
            {l}
          </text>
        ) : null,
      )}
    </g>
  );
}

const fmt = (v: number) => String(Math.round(v * 10) / 10);

export function LineChart({ title, summary, labels, values, max, unit, color = "var(--c-tide)" }: { title: string; summary: string; labels: string[]; values: (number | null)[]; max: number; unit: string; color?: string }) {
  const [hover, setHover] = useState<number | null>(null);
  const n = values.length;
  const ticks = [0, Math.round(max / 2), max];
  const render = (big: boolean) => {
    const box = big ? BIG : SMALL;
    const x = (i: number) => box.l + (n === 1 ? 0.5 : i / (n - 1)) * (W - box.l - box.r);
    const y = (v: number) => box.t + (1 - v / max) * (box.H - box.t - box.b);
    const segs: string[] = [];
    let cur = "";
    values.forEach((v, i) => {
      if (v == null) {
        if (cur) segs.push(cur);
        cur = "";
      } else cur += `${cur ? "L" : "M"}${x(i)},${y(v)}`;
    });
    if (cur) segs.push(cur);
    let li = -1;
    values.forEach((v, i) => v != null && (li = i));
    return (
      <>
        <svg viewBox={`0 0 ${W} ${box.H}`} className="w-full" role="img" aria-label={`${title}. ${summary}`} onMouseLeave={() => setHover(null)}>
          <YGrid max={max} ticks={ticks} box={box} />
          {hover != null && <line x1={x(hover)} x2={x(hover)} y1={box.t} y2={box.H - box.b} stroke="var(--c-muted)" strokeWidth={1} strokeDasharray="3 3" />}
          {segs.map((d, i) => {
            const xs = [...d.matchAll(/[ML]([\d.]+),/g)].map((m) => m[1]);
            return <path key={`a${i}`} d={`${d}L${xs.at(-1)},${box.H - box.b}L${xs[0]},${box.H - box.b}Z`} fill={color} opacity={0.12} />;
          })}
          {segs.map((d, i) => (
            <path key={i} d={d} fill="none" stroke={color} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
          ))}
          {values.map((v, i) => (v == null ? null : <circle key={i} cx={x(i)} cy={y(v)} r={hover === i ? 6 : big ? 5 : 4} fill={color} stroke="var(--c-surface)" strokeWidth={2} />))}
          {big
            ? values.map((v, i) =>
                v == null ? null : (
                  <text key={`v${i}`} x={x(i)} y={y(v) - 9} fontSize="9" fontWeight="700" textAnchor="middle" fill="var(--c-text)">
                    {fmt(v)}
                  </text>
                ),
              )
            : li >= 0 &&
              hover == null && (
                <text x={Math.min(x(li), W - box.r - 2)} y={y(values[li]!) - 10} fontSize="11" fontWeight="700" textAnchor={li === 0 && n > 1 ? "start" : "end"} fill="var(--c-text)">
                  {fmt(values[li]!)}
                </text>
              )}
          <XLabels labels={labels} x={x} y={big ? box.H - box.b + 14 : box.H - 6} big={big} />
          {values.map((_, i) => {
            const bw = (W - box.l - box.r) / Math.max(1, n - 1);
            return <rect key={i} x={x(i) - bw / 2} y={0} width={bw} height={box.H} fill="transparent" onMouseEnter={() => setHover(i)} onTouchStart={() => setHover(i)} />;
          })}
        </svg>
        {hover != null && (
          <Tip x={x(hover)} y={values[hover] != null ? y(values[hover]!) - 8 : box.t} H={box.H}>
            Week of {labels[hover]}: <strong>{values[hover] ?? "no data"}</strong>
          </Tip>
        )}
      </>
    );
  };
  return <Frame title={title} summary={summary} table={{ head: ["Week of", unit], rows: labels.map((l, i) => [l, values[i] ?? "–"]) }} render={render} onToggle={() => setHover(null)} />;
}

/** A bar with a rounded top, square on the baseline. */
const barPath = (x: number, base: number, h: number, bw: number) => {
  const r = Math.min(4, h, bw / 2);
  return h <= 0 ? "" : `M${x},${base}V${base - h + r}Q${x},${base - h} ${x + r},${base - h}H${x + bw - r}Q${x + bw},${base - h} ${x + bw},${base - h + r}V${base}Z`;
};

export function BarChart({ title, summary, labels, values, max, unit, color = "var(--c-tide)", labelHead = "Week of", xTicks }: { title: string; summary: string; labels: string[]; values: number[]; max: number; unit: string; color?: string; labelHead?: string; xTicks?: string[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const n = values.length;
  const ticks = [0, Math.round(max / 2), max].filter((v, i, a) => a.indexOf(v) === i);
  const render = (big: boolean) => {
    const box = big ? BIG : SMALL;
    const band = (W - box.l - box.r) / n;
    const bw = Math.min(36, Math.max(4, band - 4));
    const y = (v: number) => box.t + (1 - v / max) * (box.H - box.t - box.b);
    const base = box.H - box.b;
    const cx = (i: number) => box.l + i * band + band / 2;
    return (
      <>
        <svg viewBox={`0 0 ${W} ${box.H}`} className="w-full" role="img" aria-label={`${title}. ${summary}`} onMouseLeave={() => setHover(null)}>
          <YGrid max={max} ticks={ticks} box={box} />
          {values.map((v, i) => {
            const d = barPath(box.l + i * band + (band - bw) / 2, base, Math.max(0, base - y(v)), bw);
            return (
              <g key={i} onMouseEnter={() => setHover(i)} onTouchStart={() => setHover(i)}>
                <rect x={box.l + i * band} y={0} width={band} height={box.H} fill="transparent" />
                {d && <path d={d} fill={color} opacity={hover == null || hover === i ? 1 : 0.6} />}
                {big && (
                  <text x={cx(i)} y={y(v) - 5} fontSize="9" fontWeight="700" textAnchor="middle" fill="var(--c-text)">
                    {v}
                  </text>
                )}
              </g>
            );
          })}
          <line x1={box.l} x2={W - box.r} y1={base} y2={base} stroke="var(--c-muted)" strokeWidth={1} />
          {xTicks ? <XLabels labels={xTicks} x={cx} y={base + 14} big={big} all /> : <XLabels labels={labels} x={cx} y={big ? base + 14 : box.H - 6} big={big} />}
        </svg>
        {hover != null && (
          <Tip x={cx(hover)} y={y(values[hover]) - 6} H={box.H}>
            {labelHead === "Week of" ? `Week of ${labels[hover]}` : labels[hover]}: <strong>{values[hover]}</strong> {unit.toLowerCase()}
          </Tip>
        )}
      </>
    );
  };
  return <Frame title={title} summary={summary} table={{ head: [labelHead, unit], rows: labels.map((l, i) => [l, values[i]]) }} render={render} onToggle={() => setHover(null)} />;
}

/** Sequential single-hue grid: rows × columns of counts. Full screen, each cell shows its count. */
export function Heatmap({ title, summary, rows, cols, grid }: { title: string; summary: string; rows: readonly string[]; cols: readonly string[]; grid: number[][] }) {
  const max = Math.max(1, ...grid.flat());
  const [hover, setHover] = useState<[number, number] | null>(null);
  const render = (big: boolean) => (
    <>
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
              const strong = v / max > 0.55;
              return (
                <span
                  key={c}
                  title={`${r} ${c}: ${v}`}
                  onMouseEnter={() => setHover([i, j])}
                  onTouchStart={() => setHover([i, j])}
                  className={`flex items-center justify-center rounded-[4px] text-sm font-bold tabular-nums ${big ? "h-14" : "h-8"} ${hover && hover[0] === i && hover[1] === j ? "ring-2 ring-text" : ""}`}
                  style={{ background: v ? `color-mix(in oklab, var(--c-tide) ${20 + (v / max) * 80}%, var(--c-surface))` : "var(--c-surface-2)", color: strong ? "var(--c-on-tide)" : "var(--c-text)" }}
                >
                  {big && v ? v : ""}
                </span>
              );
            })}
          </div>
        ))}
      </div>
      <p className="mt-2 min-h-5 text-sm" aria-live="polite">
        {hover ? `${rows[hover[0]]}, ${cols[hover[1]].toLowerCase()}: ${grid[hover[0]][hover[1]]}` : ""}
      </p>
    </>
  );
  return <Frame title={title} summary={summary} table={{ head: ["", ...cols], rows: rows.map((r, i) => [r, ...grid[i]]) }} render={render} onToggle={() => setHover(null)} />;
}

const MOOD_WORD = ["", "Very low", "Low", "Okay", "Good", "Very good"];

/**
 * The daily diary graph: mood on top (1 to 5) and urge strength below (0 to 10), on one shared
 * row of days so a low-mood day sits right above its urges. Two panels, not two axes on one plot.
 * Slip days carry a marker under the bars. Empty days stay empty.
 */
export function DiaryChart({ days, labels }: { days: { mood: number | null; strongest: number | null; slip: boolean | null; uses: number | null }[]; labels: string[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const n = days.length;
  const slipCount = days.filter((d) => d.slip).length;
  const logged = days.filter((d) => d.slip != null || d.mood != null).length;
  const summary = logged ? `${logged} of the last ${n} days logged${slipCount ? `, ${slipCount} with a slip` : ""}. Look for days where low mood and strong urges line up.` : "Fills in from your check-ins: mood each day, and the strongest urge each evening.";
  const render = (big: boolean) => {
    const PL = 40;
    const H2 = big ? 360 : 250;
    const top = big ? { t: 22, b: 130 } : { t: 14, b: 92 };
    const bot = big ? { t: 168, b: 290 } : { t: 120, b: 214 };
    const band = (W - PL - 8) / n;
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
    return (
      <>
        <svg viewBox={`0 0 ${W} ${H2}`} className="w-full" role="img" aria-label={`Your diary. ${summary}`} onMouseLeave={() => setHover(null)} data-diary={big ? "full" : ""}>
          <text x={PL} y={top.t - 6} fontSize="10" fontWeight="700" fill="var(--c-text)">
            Mood
          </text>
          {[1, 3, 5].map((v) => (
            <g key={v}>
              <line x1={PL} x2={W - 8} y1={my(v)} y2={my(v)} stroke="var(--c-line)" strokeWidth={1} />
              <text x={PL - 6} y={my(v) + 4} textAnchor="end" fontSize="9" fill="var(--c-muted)">
                {v === 1 ? "Low" : v === 5 ? "Great" : "OK"}
              </text>
            </g>
          ))}
          {segs.map((d, i) => (
            <path key={i} d={d} fill="none" stroke="var(--c-dawn)" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
          ))}
          {days.map((d, i) => (d.mood == null ? null : <circle key={i} cx={cx(i)} cy={my(d.mood)} r={hover === i ? 6 : big ? 5 : 4} fill="var(--c-dawn)" stroke="var(--c-surface)" strokeWidth={2} />))}

          <text x={PL} y={bot.t - 8} fontSize="10" fontWeight="700" fill="var(--c-text)">
            Strongest urge
          </text>
          {[0, 5, 10].map((v) => (
            <g key={v}>
              <line x1={PL} x2={W - 8} y1={uy(v)} y2={uy(v)} stroke="var(--c-line)" strokeWidth={1} />
              <text x={PL - 6} y={uy(v) + 4} textAnchor="end" fontSize="9" fill="var(--c-muted)">
                {v}
              </text>
            </g>
          ))}
          {days.map((d, i) => {
            if (d.strongest == null) return null;
            const x = cx(i) - bw / 2;
            const h = Math.max(d.strongest === 0 ? 0 : 2, bot.b - uy(d.strongest));
            const path = barPath(x, bot.b, h, bw);
            return (
              <g key={i}>
                {path ? <path d={path} fill="var(--c-mist)" opacity={hover == null || hover === i ? 1 : 0.6} /> : <rect x={x} y={bot.b - 1.5} width={bw} height={1.5} fill="var(--c-mist)" />}
                {big && (
                  <text x={cx(i)} y={uy(d.strongest) - 4} fontSize="8.5" fontWeight="700" textAnchor="middle" fill="var(--c-text)">
                    {d.strongest}
                  </text>
                )}
              </g>
            );
          })}
          {days.map((d, i) => (d.slip ? <circle key={`s${i}`} cx={cx(i)} cy={bot.b + 10} r={4} fill="var(--c-ember)" /> : null))}
          {slipCount > 0 && (
            <text x={W - 8} y={big ? 22 : bot.b + 26} textAnchor="end" fontSize="9" fill="var(--c-muted)">
              ● slip day
            </text>
          )}
          {big ? (
            <XLabels labels={labels} x={cx} y={bot.b + 26} big />
          ) : (
            labels.map((l, i) =>
              i === 0 || i === n - 1 ? (
                <text key={i} x={cx(i)} y={H2 - 4} fontSize="10" textAnchor={i === 0 ? "start" : "end"} fill="var(--c-muted)">
                  {l}
                </text>
              ) : null,
            )
          )}
          {hover != null && <line x1={cx(hover)} x2={cx(hover)} y1={top.t} y2={bot.b} stroke="var(--c-muted)" strokeWidth={1} strokeDasharray="3 3" />}
          {days.map((_, i) => (
            <rect key={`h${i}`} x={PL + i * band} y={0} width={band} height={H2} fill="transparent" onMouseEnter={() => setHover(i)} onTouchStart={() => setHover(i)} />
          ))}
        </svg>
        <p role="status" className="min-h-6 text-sm">
          {hover != null && (
            <>
              <strong>{labels[hover]}</strong> · mood {days[hover].mood != null ? MOOD_WORD[days[hover].mood!].toLowerCase() : "not logged"} · urge {days[hover].strongest ?? "not logged"}
              {days[hover].slip ? " · slip" : ""}
            </>
          )}
        </p>
      </>
    );
  };
  return (
    <Frame
      title="Your diary: mood and urges"
      summary={summary}
      table={{ head: ["Day", "Mood", "Strongest urge", "Slip"], rows: labels.map((l, i) => [l, days[i].mood != null ? MOOD_WORD[days[i].mood!] : "–", days[i].strongest ?? "–", days[i].slip == null ? "–" : days[i].slip ? `Yes${days[i].uses ? ` (${days[i].uses === 3 ? "3+" : days[i].uses})` : ""}` : "No"]) }}
      render={render}
      onToggle={() => setHover(null)}
    />
  );
}

/** Horizontal bars for "how often each came up": label on the left, count at the bar's end. */
export function HBars({ title, summary, items, unit, color = "var(--c-tide)" }: { title: string; summary: string; items: { label: string; n: number }[]; unit: string; color?: string }) {
  const max = Math.max(1, ...items.map((x) => x.n));
  const render = (big: boolean) => (
    <ul className={`flex flex-col ${big ? "gap-4" : "gap-2"}`} aria-label={title}>
      {items.map((x) => (
        <li key={x.label} className={`grid items-center gap-3 text-[0.9375rem] ${big ? "grid-cols-1 gap-1" : "grid-cols-[minmax(0,11.5rem)_1fr]"}`}>
          <span className={big ? "" : "truncate"}>{x.label}</span>
          <span className="flex items-center gap-2">
            <span className={`${big ? "h-5" : "h-3"} rounded-r-full`} style={{ width: `${(x.n / max) * 85}%`, minWidth: 6, background: color }} />
            <span className="font-bold tabular-nums">{x.n}</span>
          </span>
        </li>
      ))}
    </ul>
  );
  return <Frame title={title} summary={summary} table={{ head: ["", unit], rows: items.map((x) => [x.label, x.n]) }} render={render} />;
}
