"use client";
/** Small building blocks for the Urge session: dark glass buttons, chips, the 0–10 dial, hold-to-confirm, timed prompts. */
import { useEffect, useRef, useState } from "react";
import { Voice } from "./audio";

export const fmt = (s: number) => {
  const t = Math.max(0, Math.ceil(s));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
};

type PillProps = React.ButtonHTMLAttributes<HTMLButtonElement> & { glass?: boolean };
export function Pill({ glass, className = "", ...p }: PillProps) {
  return (
    <button
      type="button"
      {...p}
      className={`min-h-[54px] w-full rounded-full px-7 text-[1.0625rem] font-semibold transition active:scale-[0.97] disabled:opacity-25 ${glass ? "bg-white/[0.08] text-white backdrop-blur-xl hover:bg-white/[0.13]" : "bg-white text-[#0b1118]"} ${className}`}
    />
  );
}

export function Quiet(p: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type="button" {...p} className={`min-h-11 px-3 text-[0.9375rem] text-white/55 hover:text-white ${p.className ?? ""}`} />;
}

/** Tappable chips. Single choice unless `multi`. */
export function Chips({ items, value, onChange, multi = false, label }: { items: readonly string[]; value: string[]; onChange: (v: string[]) => void; multi?: boolean; label?: string }) {
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label={label}>
      {items.map((t) => {
        const on = value.includes(t);
        return (
          <button
            key={t}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(multi ? (on ? value.filter((x) => x !== t) : [...value, t]) : on ? [] : [t])}
            className={`min-h-11 rounded-full px-4 py-2.5 text-[0.9375rem] transition ${on ? "bg-white text-[#0b1118]" : "bg-white/[0.08] text-white hover:bg-white/[0.13]"}`}
          >
            {t}
          </button>
        );
      })}
    </div>
  );
}

/** 0–10 dial: drag or tap anywhere on the line; arrow keys too. */
export function Dial({ value, onChange }: { value: number | null; onChange: (n: number) => void }) {
  const track = useRef<HTMLDivElement>(null);
  const down = useRef(false);
  const set = (n: number) => {
    const v = Math.max(0, Math.min(10, n));
    if (v !== value) {
      navigator.vibrate?.(3);
      onChange(v);
    }
  };
  const fromX = (x: number) => {
    const r = track.current!.getBoundingClientRect();
    set(Math.round(((x - r.left) / r.width) * 10));
  };
  const pct = (value ?? 0) * 10;
  return (
    <div className="flex w-full flex-col items-center gap-6 pt-2">
      <p key={value ?? -1} className={`anim-fade text-[clamp(96px,30vw,150px)] leading-[0.9] font-light tracking-[-0.06em] tabular-nums ${value == null ? "text-white/15" : ""}`} aria-hidden>
        {value ?? 0}
      </p>
      <div
        ref={track}
        role="slider"
        tabIndex={0}
        aria-valuemin={0}
        aria-valuemax={10}
        aria-valuenow={value ?? undefined}
        aria-label="How strong, 0 to 10"
        className="relative h-12 w-full cursor-pointer touch-none outline-none focus-visible:ring-2 focus-visible:ring-white/50"
        onPointerDown={(e) => {
          down.current = true;
          track.current!.setPointerCapture(e.pointerId);
          fromX(e.clientX);
        }}
        onPointerMove={(e) => down.current && fromX(e.clientX)}
        onPointerUp={() => (down.current = false)}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight" || e.key === "ArrowUp") {
            e.preventDefault();
            set((value ?? -1) + 1);
          }
          if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
            e.preventDefault();
            set((value ?? 1) - 1);
          }
        }}
      >
        <div className="absolute inset-x-0 top-1/2 h-[2px] -translate-y-1/2 rounded bg-white/15">
          <div className="h-full rounded bg-white transition-[width] duration-150" style={{ width: `${pct}%` }} />
        </div>
        {Array.from({ length: 11 }, (_, i) => (
          <i key={i} className="absolute top-1/2 h-2 w-px -translate-y-1/2 bg-white/30" style={{ left: `${i * 10}%` }} />
        ))}
        {value != null && <div className="absolute top-1/2 h-6 w-6 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-[0_0_20px_rgba(255,255,255,.5)] transition-[left] duration-150" style={{ left: `${pct}%` }} />}
      </div>
      <div className="flex w-full justify-between text-xs tracking-wide text-white/50 uppercase">
        <span>Barely</span>
        <span>Overwhelming</span>
      </div>
    </div>
  );
}

/** Press and hold to confirm. */
export function HoldButton({ text, doneText = "Done", ms = 1200, onDone, glass, onStart, onStop }: { text: string; doneText?: string; ms?: number; onDone: () => void; glass?: boolean; onStart?: () => void; onStop?: () => void }) {
  const [pressing, setPressing] = useState(false);
  const [fired, setFired] = useState(false);
  const t = useRef<ReturnType<typeof setTimeout> | null>(null);
  const start = (e: React.SyntheticEvent) => {
    e.preventDefault();
    if (fired) return;
    setPressing(true);
    onStart?.();
    navigator.vibrate?.(5);
    t.current = setTimeout(() => {
      setFired(true);
      navigator.vibrate?.([10, 40, 10]);
      setTimeout(onDone, 450);
    }, ms);
  };
  const stop = () => {
    if (fired) return;
    if (t.current) clearTimeout(t.current);
    setPressing(false);
    onStop?.();
  };
  useEffect(() => () => void (t.current && clearTimeout(t.current)), []);
  return (
    <button
      type="button"
      onPointerDown={start}
      onPointerUp={stop}
      onPointerLeave={stop}
      onPointerCancel={stop}
      onKeyDown={(e) => (e.key === " " || e.key === "Enter") && !e.repeat && start(e)}
      onKeyUp={stop}
      onContextMenu={(e) => e.preventDefault()}
      className={`relative min-h-[54px] w-full touch-none overflow-hidden rounded-full px-7 text-[1.0625rem] font-semibold select-none ${glass ? "bg-white/[0.08] text-white" : "bg-white text-[#0b1118]"}`}
    >
      <i
        className="absolute inset-0 origin-left bg-gradient-to-r from-[#ffd9b3] to-[#ffb877]"
        style={{ transform: `scaleX(${pressing || fired ? 1 : 0})`, transition: pressing && !fired ? `transform ${ms}ms linear` : "transform .3s" }}
      />
      <span className="relative">{fired ? doneText : text}</span>
    </button>
  );
}

/** Seconds since mount (or since `running` turned on), ticking 4× a second. */
export function useSeconds(running = true): number {
  const [s, setS] = useState(0);
  useEffect(() => {
    if (!running) return;
    const t0 = Date.now();
    const i = setInterval(() => setS((Date.now() - t0) / 1000), 250);
    return () => clearInterval(i);
  }, [running]);
  return running ? s : 0;
}

/** Lines shown one at a time, `per` seconds each, voiced where a clip exists. Calls onEnd once. */
export function PromptCycle({ lines, per, onEnd, className = "" }: { lines: string[]; per: number; onEnd: () => void; className?: string }) {
  const s = useSeconds();
  const total = lines.length * per;
  const i = Math.min(lines.length - 1, Math.floor(s / per));
  const ended = useRef(false);
  useEffect(() => {
    Voice.say(lines[i]);
  }, [i]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (s >= total && !ended.current) {
      ended.current = true;
      onEnd();
    }
  }, [s, total, onEnd]);
  return (
    <div className={`flex flex-1 flex-col items-center justify-center gap-6 ${className}`}>
      <p key={i} className="anim-fade max-w-[18ch] text-center text-[clamp(26px,7vw,36px)] leading-[1.15] tracking-[-0.03em]" aria-live="polite" data-prompt>
        {lines[i]}
      </p>
      <p className="text-sm text-white/50 tabular-nums">{s < total ? fmt(total - s) : ""}</p>
    </div>
  );
}

/** A dark bottom sheet. */
export function DarkSheet({ children, onClose }: { children: React.ReactNode; onClose?: () => void }) {
  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/60 backdrop-blur-sm" onClick={(e) => e.target === e.currentTarget && onClose?.()}>
      <div role="dialog" aria-modal="true" className="anim-rise flex max-h-[90%] w-full max-w-[520px] flex-col gap-4 overflow-y-auto rounded-t-[26px] bg-[#0b0d12] px-[22px] pt-[22px] pb-[max(24px,env(safe-area-inset-bottom))] text-white">
        {children}
      </div>
    </div>
  );
}

export function RowButton({ title, sub, tag, onClick }: { title: string; sub?: string; tag?: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="flex w-full items-center gap-3 rounded-[18px] bg-white/[0.08] px-[18px] py-4 text-left transition hover:bg-white/[0.13] active:scale-[0.985]">
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <b className="text-[1.0625rem] font-semibold">{title}</b>
        {sub && <span className="text-sm text-white/55">{sub}</span>}
      </span>
      {tag && <em className="rounded-full bg-[#ffb877]/15 px-2.5 py-1 text-xs font-semibold text-[#ffcf9e] not-italic">{tag}</em>}
    </button>
  );
}
