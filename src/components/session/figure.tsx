"use client";
/** A glowing line figure doing the current move (canvas). Blends between moves. */
import { useEffect, useRef } from "react";

type Pt = [number, number];
type Pose = Record<string, Pt> & { side?: never };
type P = { pts: Record<string, Pt>; side: boolean };

const ST: Record<string, Pt> = { head: [100, 38], neck: [100, 52], shL: [86, 57], shR: [114, 57], elL: [81, 82], elR: [119, 82], haL: [79, 106], haR: [121, 106], hip: [100, 104], hpL: [92, 104], hpR: [108, 104], knL: [91, 140], knR: [109, 140], ftL: [90, 177], ftR: [110, 177] };
const side = (o: { head: Pt; neck: Pt; sh: Pt; el: Pt; el2?: Pt; ha: Pt; ha2?: Pt; hip: Pt; kn: Pt; kn2?: Pt; ft: Pt; ft2?: Pt }): P => ({
  pts: { head: o.head, neck: o.neck, shL: o.sh, shR: o.sh, elL: o.el, elR: o.el2 ?? o.el, haL: o.ha, haR: o.ha2 ?? o.ha, hip: o.hip, hpL: o.hip, hpR: o.hip, knL: o.kn, knR: o.kn2 ?? o.kn, ftL: o.ft, ftR: o.ft2 ?? o.ft },
  side: true,
});
const front = (pts: Record<string, Pt>): P => ({ pts, side: false });

const POSE = {
  st: front(ST),
  squat: front({ head: [100, 72], neck: [100, 86], shL: [86, 90], shR: [114, 90], elL: [88, 100], elR: [112, 100], haL: [94, 96], haR: [106, 96], hip: [100, 134], hpL: [90, 134], hpR: [110, 134], knL: [78, 150], knR: [122, 150], ftL: [88, 177], ftR: [112, 177] }),
  jack: front({ ...ST, elL: [68, 38], elR: [132, 38], haL: [64, 16], haR: [136, 16], knL: [80, 141], knR: [120, 141], ftL: [70, 177], ftR: [130, 177] }),
  puUp: side({ head: [36, 112], neck: [46, 118], sh: [54, 121], el: [54, 149], ha: [54, 177], hip: [112, 147], kn: [144, 161], ft: [176, 177] }),
  puDn: side({ head: [36, 150], neck: [46, 155], sh: [54, 158], el: [72, 163], ha: [54, 177], hip: [112, 167], kn: [144, 172], ft: [176, 177] }),
  sideStand: side({ head: [100, 38], neck: [100, 52], sh: [100, 57], el: [100, 82], ha: [100, 106], hip: [100, 104], kn: [100, 140], ft: [100, 177] }),
  lunge: side({ head: [100, 62], neck: [100, 76], sh: [100, 81], el: [100, 104], ha: [100, 126], hip: [100, 128], kn: [128, 142], ft: [130, 177], kn2: [82, 170], ft2: [60, 177] }),
  walkA: side({ head: [100, 38], neck: [100, 52], sh: [100, 57], el: [93, 80], ha: [87, 102], el2: [107, 80], ha2: [114, 101], hip: [100, 104], kn: [110, 139], ft: [120, 176], kn2: [93, 141], ft2: [78, 174] }),
  walkB: side({ head: [100, 37], neck: [100, 51], sh: [100, 56], el: [107, 80], ha: [114, 101], el2: [93, 80], ha2: [87, 102], hip: [100, 103], kn: [93, 141], ft: [78, 174], kn2: [110, 139], ft2: [120, 176] }),
  wallsit: side({ head: [68, 88], neck: [68, 101], sh: [68, 105], el: [80, 128], ha: [100, 134], hip: [68, 140], kn: [108, 140], ft: [108, 177] }),
  plank: side({ head: [36, 146], neck: [46, 150], sh: [54, 152], el: [54, 177], ha: [30, 177], hip: [112, 161], kn: [144, 168], ft: [176, 177] }),
  bridgeA: side({ head: [30, 170], neck: [40, 171], sh: [50, 172], el: [70, 176], ha: [90, 177], hip: [100, 172], kn: [134, 140], ft: [150, 177] }),
  bridgeB: side({ head: [30, 170], neck: [40, 171], sh: [50, 172], el: [70, 176], ha: [90, 177], hip: [100, 142], kn: [134, 134], ft: [150, 177] }),
};

const lerp = (A: P, B: P, e: number): P => {
  const pts: Record<string, Pt> = {};
  for (const k in A.pts) pts[k] = [A.pts[k][0] + (B.pts[k][0] - A.pts[k][0]) * e, A.pts[k][1] + (B.pts[k][1] - A.pts[k][1]) * e];
  return { pts, side: A.side };
};
const hold = (A: P, t: number): P => {
  const s = 1 + 0.012 * Math.sin(t * 1.6);
  const pts: Record<string, Pt> = {};
  for (const k in A.pts) pts[k] = [A.pts[k][0], 177 - (177 - A.pts[k][1]) * s];
  return { pts, side: A.side };
};
const osc = (A: P, B: P, per: number) => (t: number) => lerp(A, B, 0.5 - 0.5 * Math.cos((t / per) * Math.PI * 2));

export const MOVES: Record<string, { f: (t: number) => P; wall?: boolean }> = {
  "Brisk walk": { f: osc(POSE.walkA, POSE.walkB, 1.1) },
  Squats: { f: osc(POSE.st, POSE.squat, 3) },
  Pushups: { f: osc(POSE.puUp, POSE.puDn, 2.6) },
  "Jumping jacks": { f: osc(POSE.st, POSE.jack, 1.1) },
  Lunges: { f: osc(POSE.sideStand, POSE.lunge, 3) },
  "Wall sit": { f: (t) => hold(POSE.wallsit, t), wall: true },
  Plank: { f: (t) => hold(POSE.plank, t) },
  "Glute bridge": { f: osc(POSE.bridgeA, POSE.bridgeB, 3.2) },
  "Squat hold": { f: (t) => hold(POSE.squat, t) },
  "Arm circles": {
    f: (t) => {
      const a = (t / 1.1) * Math.PI * 2;
      return front({ ...ST, elL: [62, 57], elR: [138, 57], haL: [40 + 6 * Math.cos(a), 57 + 6 * Math.sin(a)], haR: [160 - 6 * Math.cos(a), 57 + 6 * Math.sin(a)] });
    },
  },
  Marching: {
    f: (t) => {
      const s = Math.sin((t / 1.2) * Math.PI * 2);
      const L = Math.max(s, 0);
      const R = Math.max(-s, 0);
      return front({ ...ST, knL: [91, 140 - 26 * L], ftL: [90, 177 - 30 * L], knR: [109, 140 - 26 * R], ftR: [110, 177 - 30 * R], haL: [79, 106 - 10 * R], haR: [121, 106 - 10 * L] });
    },
  },
  "Calf raises": {
    f: (t) => {
      const e = 0.5 - 0.5 * Math.cos((t / 2) * Math.PI * 2);
      const pts: Record<string, Pt> = {};
      for (const k in ST) pts[k] = k.startsWith("ft") ? ST[k] : [ST[k][0], ST[k][1] - 7 * e];
      return front(pts);
    },
  },
  Rest: { f: (t) => hold(POSE.st, t) },
};

const BONES: [string, string][] = [["neck", "hip"], ["shL", "shR"], ["shL", "elL"], ["elL", "haL"], ["shR", "elR"], ["elR", "haR"], ["hpL", "hpR"], ["hpL", "knL"], ["knL", "ftL"], ["hpR", "knR"], ["knR", "ftR"]];

export function Figure({ move, className = "h-[200px] w-[200px]" }: { move: string; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const state = useRef({ move, t0: 0, from: null as P | null, blendT: 0, last: null as P | null });

  useEffect(() => {
    const s = state.current;
    if (s.move === move) return;
    if (s.last) {
      s.from = s.last;
      s.blendT = performance.now();
    }
    s.move = move;
    s.t0 = performance.now();
  }, [move]);

  useEffect(() => {
    const cv = ref.current!;
    const g = cv.getContext("2d");
    if (!g) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const d = Math.min(2, devicePixelRatio || 1);
    cv.width = cv.clientWidth * d;
    cv.height = cv.clientHeight * d;
    const s = state.current;
    s.t0 = performance.now();
    let raf = 0;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const sc = cv.width / 200;
      const t = (now - s.t0) / 1000;
      const M = MOVES[s.move] ?? MOVES.Rest;
      let P = M.f(reduce ? 0 : t);
      if (s.from) {
        const k = Math.min(1, (now - s.blendT) / 650);
        const e = 1 - Math.pow(1 - k, 3);
        const sd = P.side;
        P = lerp(s.from, P, e);
        P.side = e > 0.5 ? sd : s.from.side;
        if (k >= 1) s.from = null;
      }
      s.last = P;
      const p = P.pts;
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, cv.width, cv.height);
      g.setTransform(sc, 0, 0, sc, 0, 0);
      const fl = g.createLinearGradient(0, 0, 200, 0);
      fl.addColorStop(0, "rgba(255,255,255,0)");
      fl.addColorStop(0.5, "rgba(255,255,255,.25)");
      fl.addColorStop(1, "rgba(255,255,255,0)");
      g.strokeStyle = fl;
      g.lineWidth = 0.6;
      g.beginPath();
      g.moveTo(10, 178.5);
      g.lineTo(190, 178.5);
      g.stroke();
      if (M.wall) {
        g.strokeStyle = "rgba(255,255,255,.2)";
        g.beginPath();
        g.moveTo(58, 50);
        g.lineTo(58, 178);
        g.stroke();
      }
      g.lineCap = "round";
      g.lineJoin = "round";
      g.shadowColor = "rgba(255,200,170,.5)";
      g.shadowBlur = 10;
      for (const [a, c] of BONES) {
        const back = P.side && (a.endsWith("R") || c.endsWith("R"));
        g.strokeStyle = back ? "rgba(255,255,255,.28)" : "rgba(255,255,255,.92)";
        g.lineWidth = back ? 1.4 : 1.9;
        g.beginPath();
        g.moveTo(...p[a]);
        g.lineTo(...p[c]);
        g.stroke();
      }
      g.strokeStyle = "rgba(255,255,255,.92)";
      g.lineWidth = 1.9;
      g.beginPath();
      g.moveTo(...p.neck);
      g.lineTo(...p.head);
      g.stroke();
      g.fillStyle = "#0b1118";
      g.beginPath();
      g.arc(p.head[0], p.head[1], 9.5, 0, 7);
      g.fill();
      g.stroke();
      g.shadowBlur = 0;
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []);

  return <canvas ref={ref} className={className} aria-hidden />;
}

export type Interval = { n: string; s: number; rest?: boolean; cues?: Record<number, string> };
const rounds = (list: string[], w: number, rest: number): Interval[] => {
  const o: Interval[] = [];
  list.forEach((n) => {
    o.push({ n, s: w });
    o.push({ n: "Rest", s: rest, rest: true });
  });
  o.pop();
  return o;
};
export const PROGRAMS: Record<string, { name: string; tag: string; desc: string; iv: Interval[] }> = {
  push: { name: "20 pushups", tag: "Fastest", desc: "Knees on the floor is fine · up to 2 min", iv: [{ n: "Pushups", s: 120 }] },
  pushplus: { name: "20 pushups, then keep moving", tag: "Strong urge", desc: "Pushups, jumping jacks, marching · 3 min", iv: [{ n: "Pushups", s: 90 }, { n: "Jumping jacks", s: 45 }, { n: "Marching", s: 45 }] },
  out: { name: "Walk outside", tag: "Best", desc: "Out the door, fast pace · 5 min", iv: [{ n: "Brisk walk", s: 300, cues: { 120: "Two minutes. Pick up the pace.", 240: "One minute left." } }] },
  circuit: { name: "Bodyweight circuit", tag: "", desc: "Squats, pushups, jacks, lunges · 4 min", iv: rounds(["Squats", "Pushups", "Jumping jacks", "Lunges"], 40, 20) },
  silent: { name: "Silent holds", tag: "", desc: "Wall sit, plank, bridge · no noise · 4 min", iv: rounds(["Wall sit", "Plank", "Glute bridge", "Squat hold"], 40, 20) },
  gentle: { name: "Gentle", tag: "", desc: "Arm circles, marching, calf raises · 3 min", iv: rounds(["Arm circles", "Marching", "Calf raises"], 45, 15) },
};

