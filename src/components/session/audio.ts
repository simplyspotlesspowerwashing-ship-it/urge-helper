/**
 * Sound for the Urge session, ported from the first Urge Helper site.
 * Music: a calm ambient drone (no beat, no lyrics, nothing that builds; de Witte et al. 2020;
 * Bernardi et al. 2009) with a slow 10-second sway, the pace of the in-4, out-6 breathing step.
 * Voice: recorded clips in public/voice/, each named by a hash of the exact line on screen;
 * lines without a clip stay silent, and the music dips while a clip plays.
 */
import { withBase } from "@/lib/base";

const IDS = new Set("02aea2d2 0869b4e0 0cd145a0 0dea316f 0e043411 0f40e544 10d95361 123f5e7d 124ce8e5 18224840 1a074d70 1ac445f4 1afa5e96 1f59a4fd 297343e1 2e5d0def 3257bdc6 32ddd54d 34428be6 35fa6928 3a395c92 3a57faad 3b07d80d 3e9e06c5 3fa0a867 3fbce837 475eb63c 520c09e2 57517032 5a24cee6 5ba35a53 6081ff3f 631823b3 662ff115 69046aa3 691b09f1 7281332f 776af162 7797e42f 7a0a88be 8099432a 84b4d01a 85145efe 883866e2 89e1f7cd 8d525c83 8e346ff8 8e399daf 8eea4184 9227324b 925f5600 95f6e523 976ec59b 97a1b117 9a12f6e0 9be31d6c 9c63bc66 a320c469 a3ebe1d8 a6603ac5 a8ca85a4 b07c7e48 b0dbd58b b2a6c429 b8014c9b b91fe6f0 b97cf03e bd4ebb31 beee7f71 c0e9462d c22046ee c3b7aee1 cb4f7a86 cd5bdbb4 d37c5a5b d3dd7a2a e09662c9 e0d36697 e14466a1 e2e0ec4f e3c67444 e6078885 eec19ead f34c849e fa2b5779 fac8b966 fc65fdda fe682258 ffcfe3e1 ffeba157".split(" "));

/** djb2 over code points, as the clips were named. */
export function lineHash(t: string): string {
  let x = 5381;
  for (const ch of t.trim()) x = (((x << 5) + x + ch.codePointAt(0)!) >>> 0);
  return x.toString(16).padStart(8, "0");
}

type Ctx = AudioContext;
let ctx: Ctx | null = null;
let out: GainNode | null = null;
let send: DelayNode | null = null;
const oscs: { o: OscillatorNode; i: number }[] = [];
let ci = 0;
let t1: ReturnType<typeof setInterval> | null = null;
let t2: ReturnType<typeof setInterval> | null = null;
let on = false;
let muted = false;
let ducked = false;
const mtof = (m: number) => 440 * Math.pow(2, (m - 69) / 12);
const CH = [
  [38, 45, 50, 52, 57],
  [34, 41, 45, 50, 53],
  [36, 43, 48, 50, 55],
  [33, 40, 45, 48, 52],
];

function build(): boolean {
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return false;
  ctx = new AC();
  out = ctx.createGain();
  out.gain.value = 0;
  out.connect(ctx.destination);
  const lp = ctx.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 520;
  lp.connect(out);
  const lfo = ctx.createOscillator();
  const amt = ctx.createGain();
  lfo.frequency.value = 0.1;
  amt.gain.value = 160;
  lfo.connect(amt);
  amt.connect(lp.frequency);
  lfo.start();
  send = ctx.createDelay(2);
  send.delayTime.value = 0.9;
  const fb = ctx.createGain();
  fb.gain.value = 0.55;
  const wet = ctx.createGain();
  wet.gain.value = 0.5;
  send.connect(fb);
  fb.connect(send);
  send.connect(wet);
  wet.connect(out);
  CH[0].forEach((m, i) =>
    [-6, 6].forEach((det) => {
      const o = ctx!.createOscillator();
      o.type = i ? "sawtooth" : "sine";
      o.frequency.value = mtof(m);
      o.detune.value = det;
      const g = ctx!.createGain();
      g.gain.value = i ? 0.045 : 0.22;
      o.connect(g);
      g.connect(lp);
      o.start();
      oscs.push({ o, i });
    }),
  );
  const buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const dd = buf.getChannelData(0);
  for (let i = 0; i < dd.length; i++) dd[i] = Math.random() * 2 - 1;
  const n = ctx.createBufferSource();
  n.buffer = buf;
  n.loop = true;
  const bp = ctx.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.value = 380;
  bp.Q.value = 0.6;
  const ng = ctx.createGain();
  ng.gain.value = 0.022;
  n.connect(bp);
  bp.connect(ng);
  ng.connect(out);
  n.start();
  return true;
}
function chord() {
  if (!ctx) return;
  ci = (ci + 1) % CH.length;
  oscs.forEach(({ o, i }) => o.frequency.setTargetAtTime(mtof(CH[ci][i]), ctx!.currentTime, 2.5));
}
function shimmer() {
  if (!ctx || !out || !send) return;
  const t = ctx.currentTime;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.frequency.value = mtof([74, 76, 81, 86, 88][Math.floor(Math.random() * 5)]);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(0.012, t + 5);
  g.gain.linearRampToValueAtTime(0, t + 10);
  o.connect(g);
  g.connect(out);
  g.connect(send);
  o.start(t);
  o.stop(t + 10.2);
}
function apply(fast = false) {
  if (!ctx || !out) return;
  const t = ctx.currentTime;
  const v = on && !muted ? (ducked ? 0.14 : 0.4) : 0;
  out.gain.cancelScheduledValues(t);
  out.gain.setValueAtTime(out.gain.value, t);
  out.gain.linearRampToValueAtTime(v, t + (fast ? 0.5 : v ? 4 : 1.2));
  if (v && !t1) {
    t1 = setInterval(chord, 20000);
    t2 = setInterval(() => Math.random() < 0.4 && shimmer(), 10000);
  }
  if (!v && t1) {
    clearInterval(t1);
    clearInterval(t2!);
    t1 = t2 = null;
  }
}

export const Music = {
  start() {
    if (!ctx && !build()) return;
    if (ctx!.state === "suspended") void ctx!.resume();
    on = true;
    apply();
  },
  stop() {
    on = false;
    apply();
  },
  mute(b: boolean) {
    muted = b;
    apply();
  },
  duck(b: boolean) {
    if (ducked !== b) {
      ducked = b;
      apply(true);
    }
  },
};

let el: HTMLAudioElement | null = null;
let voiceOn = true;
function player(): HTMLAudioElement {
  if (!el) {
    el = new Audio();
    el.preload = "auto";
    el.onended = el.onpause = () => Music.duck(false);
  }
  return el;
}
const src = (id: string) => withBase(`/voice/${id}.m4a`);

export const Voice = {
  /** iOS only plays audio after a tap, so a tap primes the player. */
  unlock() {
    const p = player();
    if (!p.paused) return;
    p.muted = true;
    p.src = src([...IDS][0]);
    p.play()
      .then(() => {
        p.pause();
        p.muted = false;
      })
      .catch(() => {
        p.muted = false;
      });
  },
  has: (t: string) => IDS.has(lineHash(t)),
  say(t: string) {
    if (!voiceOn || muted) return;
    let id = lineHash(t);
    // a place they typed themselves
    if (!IDS.has(id) && /^Picture /.test(t)) id = lineHash("Picture that place. Make it as real as you can.");
    if (!IDS.has(id)) return;
    const p = player();
    p.pause();
    p.src = src(id);
    p.currentTime = 0;
    Music.duck(true);
    p.play().catch(() => Music.duck(false));
  },
  stop() {
    el?.pause();
  },
  set(b: boolean) {
    voiceOn = b;
    if (!b) el?.pause();
  },
};

/** One switch for both. */
export function setSound(onOff: boolean) {
  Music.mute(!onOff);
  Voice.set(onOff);
}
