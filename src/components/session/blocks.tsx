"use client";
/**
 * Stack the blocks: a falling-block puzzle drawn soft and smooth. A visuospatial task that
 * takes the mental space a craving's imagery needs (Skorka-Brown et al. 2015). Runs for
 * `seconds`; pieces glide between cells. Drag to move, tap to turn, flick down to drop.
 */
import { useEffect, useRef, useState } from "react";

const COLS = 10;
const ROWS = 16;
const SH = [[[1, 1, 1, 1]], [[1, 1], [1, 1]], [[0, 1, 0], [1, 1, 1]], [[1, 0, 0], [1, 1, 1]], [[0, 0, 1], [1, 1, 1]], [[1, 1, 0], [0, 1, 1]], [[0, 1, 1], [1, 1, 0]]];
type M = number[][];

export function Blocks({ seconds = 180, onTime, onLines }: { seconds?: number; onTime: () => void; onLines?: (n: number) => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const act = useRef<Record<string, () => void>>({});
  const [lines, setLines] = useState(0);
  const [left, setLeft] = useState(seconds);
  const [C, setC] = useState(0);

  // Size the board from the space left on screen.
  useEffect(() => {
    const fit = () => {
      const el = wrap.current;
      if (!el) return;
      const top = el.getBoundingClientRect().top;
      const availH = Math.max(260, (visualViewport?.height ?? innerHeight) - top - 150);
      const availW = Math.min(el.clientWidth || 320, 460);
      setC(Math.max(13, Math.floor(Math.min(availW / COLS, availH / ROWS))));
    };
    fit();
    addEventListener("resize", fit);
    return () => removeEventListener("resize", fit);
  }, []);

  useEffect(() => {
    const t0 = Date.now();
    let done = false;
    const i = setInterval(() => {
      const rem = Math.max(0, seconds - (Date.now() - t0) / 1000);
      setLeft(rem);
      if (rem <= 0 && !done) {
        done = true;
        onTime();
      }
    }, 250);
    return () => clearInterval(i);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!C) return;
    const cv = ref.current!;
    const d = Math.min(2, devicePixelRatio || 1);
    const W = COLS * C;
    const H = ROWS * C;
    cv.width = W * d;
    cv.height = H * d;
    const g = cv.getContext("2d");
    if (!g) return;
    g.scale(d, d);
    let grid: number[][] = Array.from({ length: ROWS }, () => Array(COLS).fill(0));
    let cur = { m: SH[0] as M, x: 0, y: -1 };
    let n = 0;
    let speed = 480;
    let acc = 0;
    let lastT = performance.now();
    let flashT = -1e9;
    let flashN = 0;
    let rx = 0;
    let ry = 0;
    const rot = (m: M): M => m[0].map((_, i) => m.map((r) => r[i]).reverse());
    const fits = (m: M, x: number, y: number) => m.every((r, j) => r.every((v, i) => !v || (x + i >= 0 && x + i < COLS && y + j < ROWS && (y + j < 0 || !grid[y + j][x + i]))));
    const spawn = () => {
      const k = Math.floor(Math.random() * 7);
      cur = { m: SH[k], x: Math.floor((COLS - SH[k][0].length) / 2), y: -1 };
      rx = cur.x;
      ry = cur.y - 1;
      if (!fits(cur.m, cur.x, cur.y + 1)) grid = grid.map((r) => r.fill(0));
    };
    const lock = () => {
      cur.m.forEach((r, j) => r.forEach((v, i) => {
        if (v && cur.y + j >= 0) grid[cur.y + j][cur.x + i] = 1;
      }));
      const full: number[] = [];
      grid.forEach((r, y) => r.every(Boolean) && full.push(y));
      if (full.length) {
        flashT = performance.now();
        flashN = full.length;
        grid = grid.filter((_, y) => !full.includes(y));
        while (grid.length < ROWS) grid.unshift(Array(COLS).fill(0));
        n += full.length;
        speed = Math.max(140, 480 - n * 25);
        setLines(n);
        onLines?.(n);
        navigator.vibrate?.(8);
      }
      spawn();
    };
    act.current = {
      l: () => { if (fits(cur.m, cur.x - 1, cur.y)) cur.x--; },
      R: () => { if (fits(cur.m, cur.x + 1, cur.y)) cur.x++; },
      r: () => {
        const m = rot(cur.m);
        for (const k of [0, -1, 1, -2, 2])
          if (fits(m, cur.x + k, cur.y)) {
            cur.m = m;
            cur.x += k;
            return;
          }
      },
      d: () => {
        while (fits(cur.m, cur.x, cur.y + 1)) cur.y++;
        lock();
      },
      s: () => (fits(cur.m, cur.x, cur.y + 1) ? cur.y++ : lock()),
    };
    const rr = (x: number, y: number, w: number, h: number, r: number) => {
      g.beginPath();
      if (g.roundRect) g.roundRect(x, y, w, h, r);
      else g.rect(x, y, w, h);
    };
    const cell = (x: number, y: number, style: "live" | "ghost" | "set") => {
      const p = x * C + 1.5;
      const q = y * C + 1.5;
      const s = C - 3;
      if (style === "live") {
        g.fillStyle = "#fff";
        rr(p, q, s, s, 3);
        g.fill();
      } else if (style === "ghost") {
        g.strokeStyle = "rgba(255,255,255,.18)";
        g.lineWidth = 1;
        rr(p + 0.5, q + 0.5, s - 1, s - 1, 3);
        g.stroke();
      } else {
        g.fillStyle = "rgba(255,255,255,.17)";
        rr(p, q, s, s, 3);
        g.fill();
      }
    };
    const draw = (now: number) => {
      g.clearRect(0, 0, W, H);
      g.fillStyle = "rgba(255,255,255,.05)";
      for (let y = 0; y < ROWS; y++)
        for (let x = 0; x < COLS; x++) {
          g.beginPath();
          g.arc(x * C + C / 2, y * C + C / 2, 0.8, 0, 7);
          g.fill();
        }
      grid.forEach((r, y) => r.forEach((v, x) => v && cell(x, y, "set")));
      const fk = (now - flashT) / 550;
      if (fk < 1) {
        const hh = flashN * C;
        g.fillStyle = `rgba(255,220,190,${(1 - fk) * 0.28})`;
        g.fillRect(0, H - hh - (1 - fk) * C, W, hh);
      }
      let gy = cur.y;
      while (fits(cur.m, cur.x, gy + 1)) gy++;
      cur.m.forEach((r, j) => r.forEach((v, i) => v && gy + j >= 0 && cell(cur.x + i, gy + j, "ghost")));
      rx += (cur.x - rx) * 0.45;
      ry += (cur.y - ry) * 0.32;
      g.save();
      g.shadowColor = "rgba(255,255,255,.35)";
      g.shadowBlur = 14;
      cur.m.forEach((r, j) => r.forEach((v, i) => v && ry + j > -1 && cell(rx + i, ry + j, "live")));
      g.restore();
    };
    let raf = 0;
    const loop = (t: number) => {
      acc += t - lastT;
      lastT = t;
      if (acc > speed) {
        acc = 0;
        act.current.s();
      }
      draw(t);
      raf = requestAnimationFrame(loop);
    };
    spawn();
    raf = requestAnimationFrame(loop);

    const key = (e: KeyboardEvent) => {
      const m = ({ ArrowLeft: "l", ArrowRight: "R", ArrowUp: "r", ArrowDown: "s", " ": "d" } as Record<string, string>)[e.key];
      if (m) {
        e.preventDefault();
        act.current[m]();
      }
    };
    addEventListener("keydown", key);
    let sx: number | null = null;
    let sy = 0;
    let st = 0;
    let moved = 0;
    const down = (e: PointerEvent) => {
      sx = e.clientX;
      sy = e.clientY;
      st = Date.now();
      moved = 0;
      cv.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (sx == null) return;
      const k = Math.trunc((e.clientX - sx) / (C * 0.85));
      while (moved < k) {
        act.current.R();
        moved++;
      }
      while (moved > k) {
        act.current.l();
        moved--;
      }
    };
    const up = (e: PointerEvent) => {
      if (sx == null) return;
      const dx = e.clientX - sx;
      const dy = e.clientY - sy;
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8 && Date.now() - st < 280) act.current.r();
      else if (dy > C * 2.5 && dy > Math.abs(dx) * 1.5) act.current.d();
      sx = null;
    };
    cv.addEventListener("pointerdown", down);
    cv.addEventListener("pointermove", move);
    cv.addEventListener("pointerup", up);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("keydown", key);
      cv.removeEventListener("pointerdown", down);
      cv.removeEventListener("pointermove", move);
      cv.removeEventListener("pointerup", up);
    };
  }, [C]); // eslint-disable-line react-hooks/exhaustive-deps

  const pad: [string, string, string][] = [
    ["l", "M15 5l-7 7 7 7", "Left"],
    ["r", "M19 12a7 7 0 1 1-2-4.9M19 4v4h-4", "Turn"],
    ["R", "M9 5l7 7-7 7", "Right"],
    ["d", "M12 5v12M6 12l6 6 6-6", "Drop"],
  ];
  const m = Math.floor(left / 60);
  const s = Math.ceil(left % 60) === 60 ? 0 : Math.ceil(left % 60);
  return (
    <div ref={wrap} className="flex w-full flex-col items-center gap-3 select-none" data-step-game="blocks">
      <div className="flex w-full max-w-[460px] justify-between text-sm text-white/60 tabular-nums" style={{ width: C ? COLS * C : undefined }}>
        <span data-lines>{lines} {lines === 1 ? "line" : "lines"}</span>
        <span>{left <= 0 ? "0:00" : `${m}:${String(s).padStart(2, "0")}`}</span>
      </div>
      <canvas ref={ref} style={{ width: COLS * C, height: ROWS * C, touchAction: "none" }} className="rounded-xl bg-white/[0.03]" aria-label="Block game" role="img" />
      <div className="grid w-full max-w-[360px] grid-cols-4 gap-2">
        {pad.map(([k, d, label]) => (
          <button key={k} type="button" aria-label={label} onClick={() => act.current[k]?.()} className="grid h-14 place-items-center rounded-2xl bg-white/[0.08] text-white active:bg-white/20">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d={d} />
            </svg>
          </button>
        ))}
      </div>
    </div>
  );
}
