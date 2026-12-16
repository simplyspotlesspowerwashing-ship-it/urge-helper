"use client";
/**
 * "Stay with me": the screen to leave open after a session. The risk runs for hours, not minutes
 * (urges recur and lapses follow context: alone, bored, phone in hand), so there is no countdown
 * and no finish line. A stopwatch counts up over the photo set (a new one every 15 seconds, one
 * shuffled pass, then the same order again), with the user's own reasons and short lines rotating
 * on top. The user turns it off. Before the first goal (20 minutes, 30 after a slip right after a
 * session) turning it off takes three checks, because that is when boredom makes its case.
 */
import { useEffect, useState } from "react";
import { STAY, type StepId } from "@content/session";
import { PhotoBackdrop } from "@/components/photo-backdrop";
import { setMeta } from "@/lib/db";
import { STAY_PHOTOS } from "@/lib/photos";
import { boredOptions } from "@/lib/stay-personal";
import { Voice } from "./audio";
import { DarkSheet, HoldButton, Pill, RowButton } from "./kit";

type After = { start: number; mins: number; backs: number; said: number[] };

/** h:mm:ss past an hour, m:ss before. */
export const stopwatch = (sec: number) => {
  const s = Math.max(0, Math.floor(sec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = String(s % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${r}` : `${m}:${r}`;
};

/** Their own lines (already worded: reasons quoted, the promise, what matters) come up every other slot. */
export function stayLines(own: string[]): string[] {
  const g = [...STAY.lines];
  if (!own.length) return g;
  const out: string[] = [];
  g.forEach((l, i) => out.push(own[i % own.length], l));
  return out;
}

export function Stay({
  after: A,
  plan,
  own,
  boredOwn,
  onSaid,
  onBack,
  onApp,
  onEnd,
}: {
  after: After;
  plan: { hour: string; phone?: string } | null;
  own: string[];
  boredOwn: string[];
  onSaid: (m: number) => void;
  onBack: () => void;
  onApp: (k: StepId) => void;
  onEnd: (early: boolean) => void;
}) {
  const [now, setNow] = useState(() => Date.now());
  const [bored, setBored] = useState(false);
  const [doing, setDoing] = useState<string | null>(null);
  const [check, setCheck] = useState<0 | 1 | 2 | 3>(0);
  const [lines] = useState(() => stayLines(own));
  const [hour] = useState(() => new Date().getHours());
  const [mine, setMine] = useState(boredOwn);
  const [other, setOther] = useState("");
  const opts = boredOptions(hour, mine);
  const pick = (b: string) => {
    setDoing(b);
    setBored(false);
    setCheck(0);
  };
  useEffect(() => {
    const i = setInterval(() => setNow(Date.now()), 500);
    let lock: { release: () => Promise<void> } | null = null;
    (navigator as Navigator & { wakeLock?: { request: (t: "screen") => Promise<{ release: () => Promise<void> }> } }).wakeLock
      ?.request("screen")
      .then((x) => (lock = x))
      .catch(() => {});
    return () => {
      clearInterval(i);
      void lock?.release().catch(() => {});
    };
  }, []);
  const el = Math.max(0, (now - A.start) / 1000);
  const m5 = Math.floor(el / 300) * 5;
  const goal = A.mins;
  const reached = el >= goal * 60;
  // Out loud every 5 minutes, and once at the first goal. Missed ones (screen off) aren't read late.
  useEffect(() => {
    if (m5 < 5 || A.said.includes(m5)) return;
    onSaid(m5);
    if (el - m5 * 60 > 60) return;
    Voice.say(m5 === goal ? STAY.goalVoice : STAY.voice[(m5 / 5 - 1) % STAY.voice.length]);
    navigator.vibrate?.([10, 60, 10]);
  }, [m5]); // eslint-disable-line react-hooks/exhaustive-deps
  const line = lines[Math.floor(el / 15) % lines.length];
  const tryEnd = () => (reached ? onEnd(false) : setCheck(1));
  const left = Math.max(1, Math.ceil(goal - el / 60));

  return (
    <div className="flex flex-1 flex-col px-5 pb-[max(20px,env(safe-area-inset-bottom))]" data-stay>
      <PhotoBackdrop every={15} photos={STAY_PHOTOS} />
      <div className="flex flex-1 flex-col items-center justify-center gap-3 text-center">
        <b className="text-[clamp(64px,20vw,96px)] leading-none font-light tracking-[-0.05em] tabular-nums [text-shadow:0_2px_24px_rgba(0,0,0,.5)]" data-stay-time>
          {stopwatch(el)}
        </b>
        <p className="text-[0.9375rem] text-white/70" data-stay-goal>
          {reached ? `Past your first ${goal} minutes. Keep it open as long as you like.` : `First goal: ${goal} minutes`}
        </p>
        <p key={line} className="anim-fade mt-6 max-w-[22ch] text-[clamp(22px,6.4vw,30px)] leading-snug font-medium tracking-[-0.02em] [text-shadow:0_2px_18px_rgba(0,0,0,.6)]" aria-live="polite" data-stay-line>
          {line}
        </p>
      </div>
      {(doing || plan?.phone || plan?.hour) && (
        <p className="mb-4 text-center text-[0.9375rem] leading-relaxed text-white/75" data-stay-plan>
          {doing ? (
            <>
              Now: <b className="text-white">{doing.toLowerCase()}</b>. This stays open.
            </>
          ) : (
            <>
              {plan?.phone && <>Phone {plan.phone.toLowerCase()}</>}
              {plan?.phone && plan?.hour && " · "}
              {plan?.hour && <>Next: {plan.hour.toLowerCase()}</>}
            </>
          )}
        </p>
      )}
      <div className="flex flex-col gap-2.5">
        <Pill onClick={onBack}>It&rsquo;s coming back</Pill>
        <Pill glass onClick={() => setBored(true)}>
          I&rsquo;m bored
        </Pill>
        <button type="button" className="min-h-11 text-[0.9375rem] text-white/60 hover:text-white" onClick={tryEnd}>
          I&rsquo;m done
        </button>
      </div>

      {bored && (
        <DarkSheet onClose={() => setBored(false)}>
          <div className="flex flex-col gap-3" data-bored>
            <h2 className="text-[1.75rem] leading-tight font-medium tracking-[-0.03em]">Bored is when it sneaks back. Do one of these.</h2>
            <p className="text-white/60">Pick one and go. This stays open.</p>
            {opts.own.length > 0 && (
              <>
                <p className="mt-1 text-[0.8125rem] tracking-wide text-white/50 uppercase">Yours</p>
                <div className="flex flex-wrap gap-2" data-bored-own>
                  {opts.own.map((b) => (
                    <button key={b} type="button" className="min-h-11 rounded-full bg-white/[0.1] px-4 text-[0.9375rem] hover:bg-white/[0.16]" onClick={() => pick(b)}>
                  {b}
                </button>
                  ))}
                </div>
              </>
            )}
            <p className="mt-1 text-[0.8125rem] tracking-wide text-white/50 uppercase">{opts.own.length ? "More ideas for now" : "Ideas for now"}</p>
            <div className="flex flex-wrap gap-2" data-bored-ideas>
              {opts.ideas.map((b) => (
                <button key={b} type="button" className="min-h-11 rounded-full bg-white/[0.1] px-4 text-[0.9375rem] hover:bg-white/[0.16]" onClick={() => pick(b)}>
                  {b}
                </button>
              ))}
            </div>
            <form
              className="flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                const t = other.trim();
                if (!t) return;
                const next = [...mine.filter((x) => x.toLowerCase() !== t.toLowerCase()), t].slice(-12);
                setMine(next);
                void setMeta("boredPicks", next);
                setOther("");
                pick(t);
              }}
            >
              <input className="min-w-0 flex-1 rounded-2xl bg-white/[0.08] px-4 py-3 text-base text-white outline-none placeholder:text-white/40" placeholder="Something else" aria-label="Something else" maxLength={60} value={other} onChange={(e) => setOther(e.target.value)} />
              <button type="submit" disabled={!other.trim()} className="rounded-2xl bg-white px-4 font-semibold text-[#0b1118] disabled:opacity-40">
                Go
              </button>
            </form>
            <p className="mt-1 text-[0.8125rem] tracking-wide text-white/50 uppercase">Or here</p>
            {STAY.boredApp.map(([k, t, sub]) => (
              <RowButton
                key={k}
                title={t}
                sub={sub}
                onClick={() => {
                  setBored(false);
                  setCheck(0);
                  onApp(k);
                }}
              />
            ))}
          </div>
        </DarkSheet>
      )}

      {check > 0 && !bored && (
        <DarkSheet onClose={() => setCheck(0)}>
          <div className="flex flex-col gap-3" data-stay-check={check}>
            {check === 1 && (
              <>
                <h2 className="text-[1.75rem] leading-tight font-medium tracking-[-0.03em]">
                  {left} more minute{left > 1 ? "s" : ""} to your first goal.
                </h2>
                <p className="text-white/60">Closing early is usually boredom talking, and boredom is when it sneaks back. Is that what this is?</p>
                <Pill onClick={() => setCheck(0)}>Stay</Pill>
                <Pill glass onClick={() => setBored(true)}>
                  Yeah, I&rsquo;m bored
                </Pill>
                <button type="button" className="min-h-11 text-white/55 hover:text-white" onClick={() => setCheck(2)}>
                  No, I&rsquo;m done
                </button>
              </>
            )}
            {check === 2 && (
              <>
                <h2 className="text-[1.75rem] leading-tight font-medium tracking-[-0.03em]">Where&rsquo;s the phone going when you close this?</h2>
                <p className="text-white/60">{plan?.phone ? `Your plan: ${plan.phone.toLowerCase()}. Is it there now?` : "Out of reach, in another room. Is it there now?"}</p>
                <Pill onClick={() => setCheck(0)}>Stay a bit longer</Pill>
                <button type="button" className="min-h-11 text-white/55 hover:text-white" onClick={() => setCheck(3)}>
                  Yes, it&rsquo;s there
                </button>
              </>
            )}
            {check === 3 && (
              <>
                <h2 className="text-[1.75rem] leading-tight font-medium tracking-[-0.03em]">Last check. Read this first.</h2>
                <p className="text-[1.125rem] leading-snug">{own[0] ?? "You came here tonight to stay clear. That’s still the plan."}</p>
                <Pill onClick={() => setCheck(0)}>I&rsquo;ll stay</Pill>
                <HoldButton glass text="Hold 3 seconds to close" doneText="Okay" ms={3000} onDone={() => onEnd(true)} />
              </>
            )}
          </div>
        </DarkSheet>
      )}
    </div>
  );
}
