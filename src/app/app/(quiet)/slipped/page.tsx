"use client";
import { useLightToast } from "@/components/light-toast";
import { syncPartner } from "@/lib/partner-client";
/**
 * "I just slipped": a guided reset in the same dark style as the Urge session, one action per
 * screen. Its job is to stop one slip turning into a night (content/session.ts SLIPPED). It asks
 * nothing about what happened: that look back is offered the next day (/app/slip). It ends by
 * locking in the next hour and the phone, and the same check-ins as after a session.
 */
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { PHONE_PICKS, SLIPPED } from "@content/session";
import { Voice } from "@/components/session/audio";
import { Chips, HoldButton, Pill, PromptCycle, fmt, useSeconds } from "@/components/session/kit";
import { Frame } from "@/components/session/steps";
import { useAppData } from "@/components/shell";
import { keptStats, store } from "@/lib/session-store";

type Step = "stop" | "move" | "lines" | "kept" | "next" | "phone" | "done";
const ORDER: Step[] = ["stop", "move", "lines", "kept", "next", "phone", "done"];

export default function Slipped() {
  const { raw } = useAppData();
  const router = useRouter();
  const [step, setStep] = useState<Step>("stop");
  const [next, setNext] = useState<string[]>([]);
  const [phone, setPhone] = useState<string[]>([]);
  const [linesDone, setLinesDone] = useState(false);
  const [late] = useState(() => {
    const h = new Date().getHours();
    return h >= 21 || h < 5;
  });
  const [kept] = useState(() => keptStats(store.log(), raw.checkins.map((c) => c.day)));
  const moving = useSeconds(step === "move");
  const tiles = (
    [
      [kept.days, kept.days === 1 ? "day you showed up" : "days you showed up"],
      [kept.sessions, kept.sessions === 1 ? "urge you worked through" : "urges you worked through"],
      [kept.clear, kept.clear === 1 ? "time still clear 90 minutes later" : "times still clear 90 minutes later"],
    ] as const
  ).filter(([v]) => v > 0);
  const [lightToast, earn] = useLightToast();
  const go = () => setStep(ORDER[ORDER.indexOf(step) + 1]);
  const home = raw.meta.intake ? "/app/course" : "/";
  const picks = late ? SLIPPED.next : SLIPPED.next.filter((x) => x !== "Go to sleep").concat("Go to sleep");

  useEffect(() => {
    if (step === "stop") Voice.say("Stop here. Close everything.");
  }, [step]);

  const lock = () => {
    const now = Date.now();
    store.setAftershock({ sid: now, start: now, phone: phone[0] ?? "", next: next[0] ?? "", back: "Open Help now", bed: store.bedtime(), answers: {} });
    store.setSlipAt(now);
    const last = store.log().at(-1);
    store.addSlip({ at: now, sid: last?.start ?? 0, when: last?.end && now - last.end < 3_600_000 ? "Within the hour" : "Later that day", what: [] });
    if (last?.end && now - last.end < 36 * 3_600_000 && last.clear90 === undefined) store.save({ ...last, clear90: false, checked: true });
    earn("slipReset");
    void syncPartner({ kind: "slip" });
    setStep("done");
  };

  return (
    <div className="fixed inset-0 isolate z-50 flex flex-col bg-[#0b1118] text-white" data-slipped={step}>
      {lightToast}
      <div className="flex gap-1 px-5 pt-[max(18px,env(safe-area-inset-top))]" aria-hidden>
        {ORDER.map((s, i) => (
          <i key={s} className={`h-[2px] flex-1 rounded ${i <= ORDER.indexOf(step) ? "bg-white" : "bg-white/15"}`} />
        ))}
      </div>
      <div className="relative mx-auto flex w-full max-w-[560px] flex-1 flex-col overflow-y-auto">
        {step === "stop" && (
          <Frame key="stop" title="Stop here." sub="One slip doesn’t have to become a whole night. What you do in the next hour decides that." skip={false} actions={<Pill onClick={go}>Done, it’s closed</Pill>}>
            <div className="grid flex-1 place-items-center">
              <p className="max-w-[18ch] text-center text-[clamp(26px,7vw,36px)] leading-[1.15] tracking-[-0.03em]">Close everything. Phone face down, or in another room.</p>
            </div>
          </Frame>
        )}
        {step === "move" && (
          <Frame key="move" title="Get up and change rooms." sub="Cold water on your face, a glass of water, lights on. Your body first, thoughts later." skip={false} actions={<Pill onClick={go}>Done, I moved</Pill>}>
            <div className="grid flex-1 place-items-center">
              <p className="text-[clamp(56px,16vw,88px)] font-light tracking-[-0.05em] tabular-nums">{moving < 60 ? fmt(60 - moving) : "Good."}</p>
            </div>
          </Frame>
        )}
        {step === "lines" && (
          <Frame key="lines" skip={false} actions={linesDone ? <Pill className="anim-fade" onClick={go}>Continue</Pill> : undefined}>
            <PromptCycle lines={SLIPPED.lines} per={8} onEnd={() => setLinesDone(true)} />
          </Frame>
        )}
        {step === "kept" && (
          <Frame key="kept" title="What still counts." sub="A slip doesn’t reset any of this." skip={false} actions={<Pill onClick={go}>Continue</Pill>}>
            {/* No zero counters: a tile shows only when there's something in it. */}
            <div className={`grid gap-3 text-center ${tiles.length === 3 ? "grid-cols-3" : "grid-cols-2"}`} data-kept>
              {tiles.map(([v, l]) => (
                <div key={l} className="rounded-2xl bg-white/[0.08] px-2 py-4">
                  <b className="block text-[34px] font-light tabular-nums">{v}</b>
                  <span className="text-[0.8125rem] leading-tight text-white/60">{l}</span>
                </div>
              ))}
            </div>
            {raw.meta.reasons?.[0] && <p className="text-[1.125rem] leading-snug">Your reason is still true: &ldquo;{raw.meta.reasons[0]}&rdquo;</p>}
            {raw.meta.blewIt && <p className="text-[1.125rem] leading-snug" data-blew-it>Your answer to &ldquo;I already blew it&rdquo;: &ldquo;{raw.meta.blewIt}&rdquo;</p>}
          </Frame>
        )}
        {step === "next" && (
          <Frame key="next" title="The next hour." sub="Pick it now, so the phone doesn’t pick it for you." skip={false} actions={<Pill disabled={!next[0]} onClick={go}>Continue</Pill>}>
            <Chips items={picks} value={next} onChange={setNext} label="The next hour" />
          </Frame>
        )}
        {step === "phone" && (
          <Frame key="phone" title="Where does the phone go tonight?" sub="Out of reach makes the next hour easy." skip={false} actions={<HoldButton text="Hold to lock it in" onDone={lock} />}>
            <Chips items={PHONE_PICKS} value={phone} onChange={setPhone} label="Where the phone goes" />
          </Frame>
        )}
        {step === "done" && (
          <Frame
            key="done"
            title="That’s enough for tonight."
            sub="Tomorrow, when it’s quiet, you can look at what happened. Not now."
            skip={false}
            actions={<Pill onClick={() => router.push(home)}>Done</Pill>}
          >
            <dl className="flex flex-col gap-2 rounded-2xl bg-white/[0.08] px-4 py-3.5" data-tonight>
              {next[0] && (
                <div className="flex justify-between gap-4">
                  <dt className="text-white/55">Next</dt>
                  <dd className="text-right font-medium">{next[0]}</dd>
                </div>
              )}
              {phone[0] && (
                <div className="flex justify-between gap-4">
                  <dt className="text-white/55">Phone</dt>
                  <dd className="text-right font-medium">{phone[0]}</dd>
                </div>
              )}
            </dl>
            <p className="leading-relaxed">If it pulls again tonight, tap Help now. Don&rsquo;t wait to see where it goes. You&rsquo;ll get a quick check-in later.</p>
          </Frame>
        )}
      </div>
    </div>
  );
}
