"use client";
/**
 * Small feedback: soft sounds (off by default) and light haptics (Android only;
 * iPhone browsers don't support web vibration, and nothing depends on it).
 */
let soundsOn = false;
let ctx: AudioContext | null = null;

export function setSounds(on: boolean) {
  soundsOn = on;
}

type Kind = "tap" | "done" | "milestone";

const NOTES: Record<Kind, [number, number][]> = {
  tap: [[660, 0.04]],
  done: [
    [523, 0.09],
    [784, 0.14],
  ],
  milestone: [
    [523, 0.1],
    [659, 0.1],
    [784, 0.18],
  ],
};

export function feedback(kind: Kind) {
  if (typeof window === "undefined") return;
  try {
    if (kind !== "tap" && "vibrate" in navigator) navigator.vibrate?.(kind === "milestone" ? [20, 40, 20] : 15);
  } catch {
    /* unsupported */
  }
  if (!soundsOn) return;
  try {
    ctx ??= new AudioContext();
    let t = ctx.currentTime;
    for (const [freq, dur] of NOTES[kind]) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "sine";
      o.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.06, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(ctx.destination);
      o.start(t);
      o.stop(t + dur + 0.02);
      t += dur * 0.9;
    }
  } catch {
    /* audio unavailable */
  }
}
