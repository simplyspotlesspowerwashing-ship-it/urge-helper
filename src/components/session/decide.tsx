"use client";
/**
 * "I'm about to give in": a 10-minute delay with the decision pushed back. One action on the
 * screen (walk it off); the rest of the list and a text to their person sit one tap away. The
 * lines point at the device, the room and the next thing to do, never at the act. The timer runs
 * from a saved start time, so it keeps counting if they leave and come back.
 */
import { useEffect, useState } from "react";
import { DECIDE, QUICK, type StepId } from "@content/session";
import { Dial, Pill, RowButton, fmt } from "./kit";
import { Frame } from "./steps";

export function Decide({
  start,
  reason,
  promise,
  contact,
  onQuick,
  onBack,
  onMore,
}: {
  start: number;
  reason: string | null;
  promise: string | null;
  contact: { name: string; phone: string } | null;
  onQuick: (k: StepId) => void;
  onBack: (z: number | null) => void;
  onMore: (z: number | null) => void;
}) {
  const total = DECIDE.mins * 60;
  const [now, setNow] = useState(() => Date.now());
  const [z, setZ] = useState<number | null>(null);
  const [more, setMore] = useState(false);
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
  const el = Math.max(0, (now - start) / 1000);
  const rem = Math.max(0, total - el);

  if (rem <= 0)
    return (
      <Frame
        title={DECIDE.endTitle}
        sub="You held off for 10 minutes. Rate it, then pick what’s next."
        skip={false}
        early={false}
        actions={
          <>
            <Pill disabled={z == null} onClick={() => onBack(z)}>
              {z != null && z <= 3 ? "It eased. Back to it" : "Back to it"}
            </Pill>
            <Pill glass onClick={() => onMore(z)}>
              Give me another 10 minutes
            </Pill>
          </>
        }
      >
        <Dial value={z} onChange={setZ} />
      </Frame>
    );

  // Their own words first, then the lines, one every 9 seconds.
  const lines = [...(promise ? [`You promised: “${promise}”`] : reason ? [`You said: “${reason}”`] : []), ...DECIDE.lines];
  const line = lines[Math.floor(el / 9) % lines.length];
  const C = 2 * Math.PI * 46;
  return (
    <Frame title={DECIDE.title} sub={DECIDE.sub} skip={false} early={false}>
      <div className="flex items-center gap-5" data-decide>
        <div className="relative grid aspect-square w-[112px] shrink-0 place-items-center">
          <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-90" aria-hidden>
            <circle cx="50" cy="50" r="46" fill="none" stroke="rgba(255,255,255,.1)" strokeWidth="2" />
            <circle cx="50" cy="50" r="46" fill="none" stroke="#ffb877" strokeWidth="2" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - el / total)} style={{ transition: "stroke-dashoffset .5s linear" }} />
          </svg>
          <b className="text-[28px] font-light tracking-[-0.04em] tabular-nums" data-decide-time>
            {fmt(rem)}
          </b>
        </div>
        <p key={line} className="anim-fade text-[1.1875rem] leading-snug" aria-live="polite">
          {line}
        </p>
      </div>

      <div className="mt-auto flex flex-col gap-2.5">
        <Pill onClick={() => onQuick("walk")}>Walk it off while the timer runs</Pill>
        {!more && (
          <Pill glass onClick={() => setMore(true)}>
            Something else
          </Pill>
        )}
      </div>
      {more && (
        <div className="anim-fade flex flex-col gap-2" data-decide-more>
          {contact?.phone && (
            <a className="flex min-h-[64px] flex-col justify-center rounded-2xl bg-white/[0.08] px-5 py-3 text-left" href={`sms:${contact.phone}?&body=${encodeURIComponent(DECIDE.text)}`}>
              <b className="text-[1.0625rem] font-semibold">Text {contact.name}</b>
              <span className="text-sm text-white/55">&ldquo;Check on me in 10&rdquo;</span>
            </a>
          )}
          {QUICK.filter(([k]) => k !== "walk").map(([k, n, sub]) => (
            <RowButton key={k} title={n} sub={sub} onClick={() => onQuick(k)} />
          ))}
        </div>
      )}
    </Frame>
  );
}
