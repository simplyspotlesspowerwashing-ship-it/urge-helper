"use client";
/**
 * Every step of the Urge session, ported from the first Urge Helper site. Each step gets the
 * session context (useSession) and calls next() when done. Inner screens (pick, then run) are
 * local state. Citations sit with the content in content/session.ts and in SPEC.md.
 */
import { useEffect, useRef, useState } from "react";
import {
  FIX,
  FORWARD,
  HOUR_PICKS,
  JOURNAL_QS,
  MEANING_PICKS,
  PLACES,
  SURF,
  TAGS,
  TALK,
  TEXTS,
  THEN_DEFAULTS,
  THOUGHTS,
  TRIGGERS,
  TRUTH,
  WALK,
  meaningLines,
  placeLines,
  type TriggerKey,
} from "@content/session";
import { HIGH } from "@/lib/session-path";
import { PhotoBackdrop } from "@/components/photo-backdrop";
import { Voice } from "./audio";
import { Blocks } from "./blocks";
import { Figure, PROGRAMS, type Interval } from "./figure";
import { Chips, Dial, HoldButton, Pill, PromptCycle, RowButton, fmt, useSeconds } from "./kit";
import { useSession } from "./context";

/** Title, sub, body and buttons, revealed in order. Skip and "I'm OK now" go underneath. */
export function Frame({ title, sub, children, actions, skip = true, early, photo }: { title?: string; sub?: React.ReactNode; children?: React.ReactNode; actions?: React.ReactNode; skip?: boolean; early?: boolean; photo?: boolean }) {
  const s = useSession();
  const showEarly = early ?? s.canEndEarly;
  const head = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    head.current?.focus({ preventScroll: true });
  }, []);
  return (
    <div className="anim-fade flex flex-1 flex-col gap-5 px-5 pt-5 pb-[max(22px,env(safe-area-inset-bottom))]">
      {photo && <PhotoBackdrop every={12} />}
      {title && (
        <h2 ref={head} tabIndex={-1} className="text-[clamp(30px,8.4vw,44px)] leading-[1.04] font-medium tracking-[-0.045em] text-balance outline-none">
          {title}
        </h2>
      )}
      {sub && <p className="max-w-[36ch] text-base leading-relaxed text-white/60">{sub}</p>}
      <div className="flex min-h-0 flex-1 flex-col gap-4">{children}</div>
      {actions && <div className="flex w-full flex-col gap-2">{actions}</div>}
      {(skip || showEarly) && (
        <div className="flex justify-center gap-2">
          {skip && (
            <button type="button" className="min-h-11 px-3 text-[0.9375rem] text-white/55 hover:text-white" onClick={() => s.next(true)}>
              Skip
            </button>
          )}
          {showEarly && (
            <button type="button" className="min-h-11 px-3 text-[0.9375rem] text-white/55 hover:text-white" onClick={s.earlyOut}>
              I&rsquo;m OK now
            </button>
          )}
        </div>
      )}
    </div>
  );
}

const Lab = ({ children }: { children: React.ReactNode }) => <p className="text-sm font-semibold text-white/60">{children}</p>;
const Center = ({ children }: { children: React.ReactNode }) => <div className="grid min-h-[200px] flex-1 place-items-center">{children}</div>;
const Prompt = ({ children }: { children: React.ReactNode }) => <p className="max-w-[18ch] text-center text-[clamp(26px,7vw,36px)] leading-[1.15] tracking-[-0.03em]">{children}</p>;

/* ---------- rate ---------- */
export function Rate() {
  const s = useSession();
  const [v, setV] = useState<number | null>(null);
  const [promise, setPromise] = useState(false);
  if (promise && s.promise)
    return (
      <Frame title="You made yourself a promise." skip={false} early={false} actions={<HoldButton text="Hold to keep it" doneText="Kept" onDone={() => s.next()} />}>
        <PromiseVoice />
        <p className="text-[clamp(26px,7vw,36px)] leading-[1.15] tracking-[-0.03em]">&ldquo;{s.promise.why}&rdquo;</p>
        {s.promise.lines.length > 0 && <p className="text-white/60">{s.promise.lines.join(" · ")}</p>}
        <p className="text-sm text-white/50">Signed {s.promise.signature}</p>
      </Frame>
    );
  return (
    <Frame
      title="How bad is it right now?"
      sub="Slide to a number. Just naming it takes a little of its power away."
      skip={false}
      early={false}
      actions={
        <>
          <Pill
            disabled={v == null}
            onClick={() => {
              s.setStart(v!);
              if (s.promise) setPromise(true);
              else s.next();
            }}
          >
            Continue
          </Pill>
          {s.extras}
        </>
      }
    >
      <Dial value={v} onChange={setV} />
    </Frame>
  );
}
function PromiseVoice() {
  useEffect(() => {
    Voice.say("Read your promise. Then press and hold to keep it.");
  }, []);
  return null;
}

/* ---------- away ---------- */
export function Away() {
  const s = useSession();
  useEffect(() => {
    Voice.say("Close what you were looking at, and go to a different room.");
  }, []);
  return (
    <Frame title="First, step away." sub="Close whatever you were looking at. If you’re in bed or alone in your room, get up and go somewhere else, ideally where other people are." actions={<Pill onClick={() => s.next()}>Done, I moved</Pill>}>
      <Center>
        <Prompt>Phone stays with you. Everything else stays behind.</Prompt>
      </Center>
    </Frame>
  );
}

/* ---------- why: trigger, the urge's excuses, what's true ---------- */
export function Why() {
  const s = useSession();
  const [page, setPage] = useState<"trigger" | "thoughts" | "truth">("trigger");
  const [tr, setTr] = useState<string[]>([]);
  const [th, setTh] = useState<string[]>([]);
  if (page === "trigger")
    return (
      <Frame
        title="What led to this?"
        sub="Tap the biggest one. No need to explain."
        skip={false}
        actions={
          <Pill
            disabled={!tr[0]}
            onClick={() => {
              s.setTrigger(TRIGGERS.find((t) => t.t === tr[0])!.k);
              setPage("thoughts");
            }}
          >
            Continue
          </Pill>
        }
      >
        <Chips items={TRIGGERS.map((t) => t.t)} value={tr} onChange={setTr} label="What led to this" />
      </Frame>
    );
  if (page === "thoughts")
    return (
      <Frame
        title="Is your mind saying any of these?"
        sub="Tap any you’re hearing right now."
        skip={false}
        actions={
          <>
            <Pill onClick={() => (th.length ? setPage("truth") : s.next())}>Continue</Pill>
            <Pill glass onClick={() => s.next()}>
              None of these
            </Pill>
          </>
        }
      >
        <Chips items={THOUGHTS} value={th} onChange={setTh} multi label="Thoughts" />
      </Frame>
    );
  return (
    <Frame title="That’s the urge talking, and it isn’t true." sub="Urges always come with a reason ready. Here’s what’s actually true:" skip={false} actions={<Pill onClick={() => s.next()}>Continue</Pill>}>
      <div className="flex flex-col gap-2.5">
        {th.map((t) => (
          <div key={t} className="flex flex-col gap-1.5 rounded-2xl bg-white/[0.08] px-4 py-3.5">
            <p className="text-[clamp(20px,5.4vw,24px)] text-white/55 line-through decoration-2">&ldquo;{t}&rdquo;</p>
            <p className="text-[clamp(19px,5vw,22px)] leading-snug">{TRUTH[t as keyof typeof TRUTH]}</p>
          </div>
        ))}
      </div>
    </Frame>
  );
}

/* ---------- reach out, or talk it through ---------- */
export function Reach() {
  const s = useSession();
  const [v, setV] = useState<string[]>([]);
  const [talk, setTalk] = useState(false);
  if (talk) return <TalkThrough />;
  const c = s.contact;
  return (
    <Frame
      title="Reach out to someone."
      sub="Loneliness is one of the most common triggers. A two-line text counts. You don’t have to mention the urge."
      actions={
        <>
          {c?.phone && (
            <a className="grid min-h-[54px] place-items-center rounded-full bg-white/[0.08] px-7 text-[1.0625rem] font-semibold" href={`sms:${c.phone}?&body=${encodeURIComponent(c.template || TEXTS[1])}`}>
              Text {c.name}
            </a>
          )}
          <Pill disabled={!v[0]} onClick={() => s.next()}>
            Done
          </Pill>
          <Pill glass onClick={() => setTalk(true)}>
            I don&rsquo;t have anyone right now
          </Pill>
        </>
      }
    >
      <Chips items={["Text a friend", "Call family", "Message my person", "Go where people are"]} value={v} onChange={setV} />
    </Frame>
  );
}

type Bubble = { who: "bot" | "me"; t: string };
/** A short scripted talk-through: lines appear after a typing pause; replies are taps. */
function TalkThrough() {
  const s = useSession();
  const [log, setLog] = useState<Bubble[]>([]);
  const [typing, setTyping] = useState(false);
  const [opts, setOpts] = useState<string[] | null>(null);
  const [done, setDone] = useState(false);
  const pick = useRef<(o: string) => void>(() => {});
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => {
    end.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [log, typing, opts]);
  useEffect(() => {
    let alive = true;
    const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
    const say = async (t: string) => {
      if (!alive) return;
      setTyping(true);
      await wait(650 + Math.min(1400, t.length * 14));
      if (!alive) return;
      setTyping(false);
      setLog((l) => [...l, { who: "bot", t }]);
    };
    const ask = (o: string[]) =>
      new Promise<string>((res) => {
        setOpts(o);
        pick.current = (x) => {
          setOpts(null);
          setLog((l) => [...l, { who: "me", t: x }]);
          res(x);
        };
      });
    (async () => {
      for (const t of TALK.open) await say(t);
      const a1 = await ask(Object.keys(TALK.reply));
      await say(TALK.reply[a1]);
      await say(TALK.helpQ);
      const a2 = await ask(Object.keys(TALK.help));
      await say(TALK.help[a2]);
      await say(TALK.moodQ);
      const a3 = await ask(TALK.moods);
      const lines = a3 === TALK.moods[3] ? TALK.harm : a3 === TALK.moods[0] ? TALK.okay : TALK.low;
      for (const t of lines) await say(t);
      await say(TALK.close);
      if (alive) setDone(true);
    })();
    return () => {
      alive = false;
    };
  }, []);
  return (
    <Frame title="Let’s talk it through." skip={false} actions={done ? <Pill onClick={() => s.next()}>Keep going</Pill> : undefined}>
      <div className="flex flex-col gap-2.5 pb-2" aria-live="polite">
        {log.map((b, i) => (
          <p key={i} className={`anim-fade max-w-[84%] rounded-[20px] px-4 py-3 leading-snug ${b.who === "bot" ? "self-start rounded-bl-md bg-white/[0.13]" : "self-end rounded-br-md bg-[#ffb877] text-[#1a1206]"}`}>
            {b.t}
          </p>
        ))}
        {typing && (
          <p className="flex gap-1.5 self-start rounded-[20px] rounded-bl-md bg-white/[0.13] px-4 py-4" aria-label="Typing">
            {[0, 1, 2].map((i) => (
              <i key={i} className="h-1.5 w-1.5 animate-pulse rounded-full bg-white/70" style={{ animationDelay: `${i * 150}ms` }} />
            ))}
          </p>
        )}
        {opts && (
          <div className="mt-1 flex flex-wrap gap-2">
            {opts.map((o) => (
              <button key={o} type="button" onClick={() => pick.current(o)} className="min-h-11 rounded-full bg-white/[0.08] px-4 py-2.5 text-left text-[0.9375rem] hover:bg-white/[0.13]">
                {o}
              </button>
            ))}
          </div>
        )}
        <div ref={end} />
      </div>
    </Frame>
  );
}

/* ---------- what matters ---------- */
export function Meaning() {
  const s = useSession();
  const [v, setV] = useState<string[]>([]);
  const [run, setRun] = useState<(typeof MEANING_PICKS)[number] | null>(null);
  const [end, setEnd] = useState(false);
  if (run)
    return (
      <Frame skip={false} photo actions={end ? <Pill onClick={() => s.next()}>Continue</Pill> : undefined}>
        <PromptCycle lines={meaningLines(run)} per={9} onEnd={() => setEnd(true)} />
      </Frame>
    );
  return (
    <Frame title="Now think about what matters." sub="Pick one, then hold it in your mind for a moment." actions={<Pill disabled={!v[0]} onClick={() => setRun(v[0] as (typeof MEANING_PICKS)[number])}>Start</Pill>}>
      {s.reason && <p className="text-[clamp(22px,6vw,30px)] leading-snug tracking-[-0.03em]">&ldquo;{s.reason}&rdquo;</p>}
      <Chips items={MEANING_PICKS} value={v} onChange={setV} />
    </Frame>
  );
}

/* ---------- think it through ---------- */
export function Forward() {
  const s = useSession();
  const [run, setRun] = useState(false);
  const [end, setEnd] = useState(false);
  if (run)
    return (
      <Frame skip={false} photo actions={end ? <Pill onClick={() => s.next()}>Continue</Pill> : undefined}>
        <PromptCycle lines={FORWARD} per={9} onEnd={() => setEnd(true)} />
      </Frame>
    );
  return (
    <Frame title="Think it through." sub="A few quick questions about what comes after. Don’t picture the urge itself. Just think about how you’d feel later." actions={<Pill onClick={() => setRun(true)}>Start</Pill>}>
      <Center>
        <Prompt>The urge only talks about right now. This is about the rest of your night.</Prompt>
      </Center>
    </Frame>
  );
}

/* ---------- walk it off (keep-going round) ---------- */
export function Walk() {
  const s = useSession();
  const [run, setRun] = useState(false);
  const sec = useSeconds(run);
  if (run) {
    const i = Math.min(WALK.length - 1, Math.floor(sec / 60));
    const done = sec >= 600;
    return (
      <Frame skip={false} actions={sec >= 240 ? <Pill onClick={() => s.next()}>{done ? "Done" : "I’m back"}</Pill> : undefined}>
        <WakeLock />
        <div className="flex flex-1 flex-col items-center justify-center gap-6 text-center">
          <p key={i} className="anim-fade max-w-[18ch] text-[clamp(26px,7vw,36px)] leading-[1.15] tracking-[-0.03em]">
            {WALK[i]}
          </p>
          <p className="text-[clamp(56px,17vw,88px)] leading-none font-light tracking-[-0.05em] tabular-nums">{fmt(600 - sec)}</p>
          <p className="text-sm text-white/50">Keep walking. Glance at the screen whenever you like.</p>
        </div>
      </Frame>
    );
  }
  return (
    <Frame title="Walk it off." sub="A brisk walk cuts cravings and keeps them down for a while after. Outside is best. Bring your phone and keep this open." actions={<Pill onClick={() => setRun(true)}>Start walking</Pill>}>
      <Center>
        <Prompt>Ten minutes. Faster than a stroll, slower than a jog.</Prompt>
      </Center>
    </Frame>
  );
}

/* ---------- lock it down (stimulus control) ---------- */
export function Lock() {
  const s = useSession();
  const [v, setV] = useState<string[]>([]);
  const late = s.stepIndex("lock") > s.stepIndex("move");
  useEffect(() => {
    Voice.say("Make it harder to act on. Turn on a content blocker or a Screen Time limit.");
  }, []);
  return (
    <Frame
      title="Lock it down."
      sub={
        late
          ? "The moment this ends is when urges most often sneak back. Make it harder to act on before then. Turn on a blocker now. It takes a minute, and this picks up right here when you’re back."
          : "While it’s this strong, make it harder to act on. Turn on a blocker now. It takes a minute. Go do it; when you come back, this picks up right here."
      }
      actions={
        <Pill
          disabled={!v.length}
          onClick={() => {
            if (v.some((x) => x !== "I set a Screen Time limit")) s.setBlocked();
            s.next();
          }}
        >
          Done
        </Pill>
      }
    >
      <Chips items={["I turned on adult-site blocking", "I set a Screen Time limit", "It’s already on"]} value={v} onChange={setV} multi />
      <details className="rounded-2xl bg-white/[0.06] px-4 py-3 text-[0.9375rem] leading-relaxed text-white/80 [&_b]:text-white">
        <summary className="cursor-pointer font-semibold text-white">How do I do this?</summary>
        <p className="mt-2">
          <b>iPhone or iPad</b> Settings → Screen Time → Content &amp; Privacy Restrictions. Turn it on, then go to App Store, Media, Web &amp; Games → Web Content → Limit Adult Websites. Menu names vary a little by iOS version.
        </p>
        <p className="mt-2">
          <b>Android</b> Turn on SafeSearch in the Google app, or install a content blocker from the Play Store.
        </p>
        <p className="mt-2">
          <b>Mac</b> System Settings → Screen Time → Content &amp; Privacy → Limit Adult Websites.
        </p>
        <p className="mt-2">
          <b>Tip</b> Give the passcode to someone you trust, or pick one you won’t remember easily.
        </p>
      </details>
    </Frame>
  );
}

function WakeLock() {
  useEffect(() => {
    let l: { release: () => Promise<void> } | null = null;
    (navigator as Navigator & { wakeLock?: { request: (t: "screen") => Promise<{ release: () => Promise<void> }> } }).wakeLock
      ?.request("screen")
      .then((x) => (l = x))
      .catch(() => {});
    return () => void l?.release().catch(() => {});
  }, []);
  return null;
}

/* ---------- timed intervals with the figure (move, hold) ---------- */
function Intervals({ iv, label = (n) => n, first, doneLabel, onDone, pushTarget, skipFirstOnDone, holds }: { iv: Interval[]; label?: (n: string) => string; first: string; doneLabel: string; onDone: () => void; pushTarget?: number; skipFirstOnDone?: boolean; holds?: boolean }) {
  const total = iv.reduce((a, x) => a + x.s, 0);
  const [offset, setOffset] = useState(0);
  const sec = useSeconds() - 5 + offset;
  const cued = useRef(new Set<string>());
  const lastI = useRef(-1);
  let acc = 0;
  let i = 0;
  while (i < iv.length && sec >= acc + iv[i].s) {
    acc += iv[i].s;
    i++;
  }
  const finished = i >= iv.length;
  const cur = iv[Math.min(i, iv.length - 1)];
  const into = sec - acc;
  const nx = iv[i + 1];

  useEffect(() => {
    Voice.say(first);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (sec < 0) return;
    if (finished) {
      if (lastI.current !== -2) {
        lastI.current = -2;
        Voice.say("That’s it. Nice work.");
      }
      return;
    }
    if (i !== lastI.current) {
      lastI.current = i;
      Voice.say(cur.rest ? (holds ? "Rest." : `Rest. Next, ${nx ? nx.n.toLowerCase() : "the finish"}.`) : `${label(cur.n)}. ${holds ? "Hold it." : "Go."}`);
    }
    if (cur.cues)
      for (const [t, l] of Object.entries(cur.cues))
        if (into >= +t && !cued.current.has(t)) {
          cued.current.add(t);
          Voice.say(l);
        }
    if (!cur.rest && cur.s - into <= 3.2 && !cued.current.has("c" + i)) {
      cued.current.add("c" + i);
      Voice.say("Three. Two. One.");
    }
  });

  const isPushNow = pushTarget != null && cur.n === "Pushups" && !finished;
  const showDone = finished || (isPushNow && sec >= 0);
  const name = sec < 0 ? "Get ready" : finished ? "Done" : label(cur.n);
  return (
    <div className="flex flex-1 flex-col items-center gap-3 text-center">
      <WakeLock />
      <Figure move={sec < 0 ? iv[0].n : finished ? "Rest" : cur.n} />
      <p key={name} className="anim-fade text-[clamp(28px,8vw,40px)] font-medium tracking-[-0.04em]">
        {name}
      </p>
      <p className="text-[clamp(56px,17vw,88px)] leading-none font-light tracking-[-0.05em] tabular-nums">{sec < 0 ? fmt(-sec) : finished ? "0:00" : fmt(cur.s - into)}</p>
      <p className="text-sm text-white/55">{sec < 0 ? `First · ${label(iv[0].n)}` : finished ? "" : isPushNow ? `Tap done when you hit ${pushTarget}` : nx ? `Next · ${nx.n}` : "Last one"}</p>
      <div className="mt-auto h-[2px] w-full max-w-[400px] overflow-hidden rounded bg-white/15">
        <i className="block h-full bg-white transition-[width] duration-300" style={{ width: `${Math.max(0, Math.min(100, (sec / total) * 100))}%` }} />
      </div>
      <p className="text-sm text-white/50">{sec < 0 ? "Put the phone down. Come back when you’re done." : finished ? "" : `${fmt(total - sec)} left`}</p>
      {showDone && (
        <Pill
          className="anim-fade"
          onClick={() => {
            if (!finished && skipFirstOnDone && i === 0) setOffset((o) => o + (iv[0].s - into));
            else onDone();
          }}
        >
          {finished ? "Done" : doneLabel}
        </Pill>
      )}
    </div>
  );
}

export function Move() {
  const s = useSession();
  const hi = (s.start ?? 0) >= HIGH;
  const main = hi ? "pushplus" : "push";
  const [run, setRun] = useState<{ k: string; n: 10 | 20 } | null>(null);
  const [other, setOther] = useState(false);
  useEffect(() => {
    if (hi) Voice.say("Drop and do twenty pushups.");
  }, [hi]);
  if (run) {
    const P = PROGRAMS[run.k];
    const isPush = run.k === "push" || run.k === "pushplus";
    // 10 pushups get a shorter clock. Either way they can tap Done the moment they hit the number.
    const iv = isPush && run.n === 10 ? P.iv.map((x) => (x.n === "Pushups" ? { ...x, s: run.k === "push" ? 60 : 50 } : x)) : P.iv;
    const label = (n: string) => (isPush && n === "Pushups" ? `${run.n} pushups` : n);
    return (
      <Frame skip early={false}>
        <Intervals
          iv={iv}
          label={label}
          first={`Put your phone face down. ${isPush ? `${run.n === 10 ? "Ten" : "Twenty"} pushups` : P.iv[0].n}. Starting in five.`}
          pushTarget={isPush ? run.n : undefined}
          doneLabel={isPush ? `Done, I did ${run.n}` : "Done"}
          skipFirstOnDone={run.k === "pushplus"}
          onDone={() => s.next()}
        />
      </Frame>
    );
  }
  if (other)
    return (
      <Frame title="Pick how you’ll move." sub="Whatever you pick, start by leaving the room." early>
        <div className="flex flex-col gap-2">
          {Object.entries(PROGRAMS).map(([k, p]) => (
            <RowButton key={k} title={p.name} sub={p.desc} tag={p.tag} onClick={() => setRun({ k, n: 20 })} />
          ))}
        </div>
      </Frame>
    );
  return (
    <Frame
      title={hi ? "Get up. Pushups, then keep moving." : "Get up. Drop and do pushups."}
      sub={hi ? "A strong urge needs a longer round. 10 or 20 pushups, then a couple of minutes of steady movement. Keeping it going matters more than going all out." : "10 or 20, right now. Knees on the floor totally counts. Of everything here, moving does the most to cut a craving."}
      early
      actions={
        <>
          <div className="flex gap-2.5">
            <Pill onClick={() => setRun({ k: main, n: 10 })}>Do 10</Pill>
            <Pill onClick={() => setRun({ k: main, n: 20 })}>Do 20</Pill>
          </div>
          <Pill glass onClick={() => setOther(true)}>
            Other ways to move
          </Pill>
        </>
      }
    >
      <Center>
        <Figure move="Pushups" />
      </Center>
    </Frame>
  );
}

export function Hold() {
  const s = useSession();
  const [run, setRun] = useState(false);
  if (run)
    return (
      <Frame skip early={false}>
        <Intervals iv={[{ n: "Wall sit", s: 45 }, { n: "Rest", s: 15, rest: true }, { n: "Plank", s: 45 }]} first="Wall sit first. Starting in five." doneLabel="Done" holds onDone={() => s.next()} />
      </Frame>
    );
  return (
    <Frame title="Hold it." sub="Muscle holds cut cravings too, and nobody can hear them. A wall sit, then a plank." actions={<Pill onClick={() => setRun(true)}>Start</Pill>}>
      <Center>
        <Figure move="Wall sit" />
      </Center>
    </Frame>
  );
}

/* ---------- breathe: in 4, out 6 ---------- */
export function Breathe() {
  const s = useSession();
  const sec = useSeconds();
  const t = Math.max(0, sec - 1.4);
  const ph = t % 10;
  const inhale = ph < 4;
  const left = inhale ? Math.ceil(4 - ph) : Math.ceil(10 - ph);
  const done = sec >= 45;
  useEffect(() => {
    Voice.say("Breathe in for four. And out, slowly, for six.");
  }, []);
  useEffect(() => {
    if (done) Voice.say("Good. Continue when you’re ready.");
  }, [done]);
  return (
    <Frame title="Just breathe with the circle." sub="In for four, out for six. A long exhale tells your body it’s safe to calm down." photo actions={done ? <Pill className="anim-fade" onClick={() => s.next()}>Continue</Pill> : undefined}>
      <Center>
        <div className="relative grid aspect-square w-[min(68vw,280px)] place-items-center">
          <div className="absolute inset-0 rounded-full border border-white/15" />
          <div
            className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_50%_45%,rgba(255,255,255,.22),rgba(255,255,255,.05)_60%,transparent_72%)] shadow-[inset_0_0_0_1px_rgba(255,255,255,.35),0_0_80px_rgba(255,190,140,.18)]"
            style={{ transform: `scale(${sec < 1.4 ? 0.42 : inhale ? 1 : 0.42})`, transition: `transform ${inhale ? 4 : 6}s cubic-bezier(.45,0,.55,1)` }}
          />
          <div className="relative text-center">
            <b key={String(inhale) + (sec < 1.4)} className="anim-fade block text-[1.75rem] font-medium">
              {sec < 1.4 ? "Ready" : inhale ? "In" : "Out"}
            </b>
            <span className="text-sm text-white/60 tabular-nums">{sec < 1.4 ? "" : left}</span>
          </div>
        </div>
      </Center>
      <p className="text-center text-sm text-white/50 tabular-nums">{done ? "" : fmt(45 - sec)}</p>
    </Frame>
  );
}

/* ---------- follow the dot (eye movements fade the image) ---------- */
export function Dot() {
  const s = useSession();
  const ref = useRef<HTMLCanvasElement>(null);
  const t0 = useRef<number | null>(null);
  const [phase, setPhase] = useState<"idle" | "run" | "done">("idle");
  const sec = useSeconds(phase === "run");
  useEffect(() => {
    if (phase !== "run") return;
    const t = setTimeout(() => {
      t0.current = null;
      setPhase("done");
      Voice.say("Done. Check the image now. It’s often blurrier and weaker.");
    }, 40_000);
    return () => clearTimeout(t);
  }, [phase]);
  useEffect(() => {
    const cv = ref.current!;
    const g = cv.getContext("2d");
    if (!g) return;
    const d = Math.min(2, devicePixelRatio || 1);
    cv.width = cv.clientWidth * d;
    cv.height = cv.clientHeight * d;
    let raf = 0;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const w = cv.width;
      const h = cv.height;
      g.globalCompositeOperation = "destination-out";
      g.fillStyle = "rgba(0,0,0,.28)";
      g.fillRect(0, 0, w, h);
      g.globalCompositeOperation = "source-over";
      const t = t0.current == null ? 0 : (now - t0.current) / 1000;
      const x = w / 2 + Math.sin((t / 1.1) * Math.PI * 2) * (w / 2 - 24 * d);
      const y = h / 2;
      g.strokeStyle = "rgba(255,255,255,.07)";
      g.lineWidth = d;
      g.beginPath();
      g.moveTo(24 * d, y);
      g.lineTo(w - 24 * d, y);
      g.stroke();
      const gr = g.createRadialGradient(x, y, 0, x, y, 26 * d);
      gr.addColorStop(0, "rgba(255,190,150,.55)");
      gr.addColorStop(1, "rgba(255,190,150,0)");
      g.fillStyle = gr;
      g.beginPath();
      g.arc(x, y, 26 * d, 0, 7);
      g.fill();
      g.fillStyle = "#fff";
      g.beginPath();
      g.arc(x, y, 7 * d, 0, 7);
      g.fill();
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []);
  return (
    <Frame
      title="Follow the dot."
      sub="Hold whatever picture is pulling at you. Keep your head still and follow the dot with just your eyes."
      early
      actions={
        phase === "idle" ? (
          <Pill
            onClick={() => {
              t0.current = performance.now();
              setPhase("run");
              Voice.say("Hold the image loosely. Follow the dot with your eyes.");
            }}
          >
            Start
          </Pill>
        ) : phase === "done" ? (
          <Pill className="anim-fade" onClick={() => s.next()}>
            Continue
          </Pill>
        ) : undefined
      }
    >
      <canvas ref={ref} className="h-[180px] w-full" aria-hidden />
      <p className="text-center text-sm text-white/55 tabular-nums">{phase === "run" ? fmt(40 - sec) : phase === "done" ? "Check in. Is that picture a bit fuzzier now?" : ""}</p>
    </Frame>
  );
}

/* ---------- stack the blocks ---------- */
export function BlocksStep() {
  const s = useSession();
  const [up, setUp] = useState(false);
  return (
    <Frame title="Stack the blocks." early actions={up ? <Pill className="anim-fade" onClick={() => s.next()}>Continue</Pill> : undefined}>
      <Blocks onTime={() => setUp(true)} />
      <p className="text-center text-sm text-white/55">{up ? "Time’s up. Nice work." : "Your mind can’t hold the urge and the blocks at once · drag, tap to turn, flick down"}</p>
    </Frame>
  );
}

/* ---------- somewhere else ---------- */
export function PictureStep() {
  const s = useSession();
  const [v, setV] = useState<string[]>([]);
  const [own, setOwn] = useState("");
  const [run, setRun] = useState<string | null>(null);
  const [end, setEnd] = useState(false);
  if (run)
    return (
      <Frame skip={false} early photo actions={end ? <Pill onClick={() => s.next()}>Continue</Pill> : undefined}>
        <PromptCycle lines={placeLines(run)} per={8} onEnd={() => setEnd(true)} />
      </Frame>
    );
  return (
    <Frame
      title="Go somewhere else."
      sub="Pick somewhere you love. We’re going there for a minute."
      early
      actions={
        <Pill disabled={!(own.trim() || v[0])} onClick={() => setRun(own.trim() || v[0][0].toLowerCase() + v[0].slice(1))}>
          Start
        </Pill>
      }
    >
      <Chips items={PLACES} value={v} onChange={setV} />
      <input className="w-full rounded-2xl bg-white/[0.08] px-4 py-3.5 text-base text-white outline-none placeholder:text-white/40 focus:bg-white/[0.13]" placeholder="Or type your own" maxLength={60} value={own} onChange={(e) => setOwn(e.target.value)} aria-label="Your own place" />
    </Frame>
  );
}

/* ---------- ride it out ---------- */
/** A point on the wave: two cubic curves, M0 104 C60 102 100 18 150 16 C200 18 240 102 300 104. */
function wavePoint(f: number): { x: number; y: number } {
  const seg = f < 0.5 ? [[0, 104], [60, 102], [100, 18], [150, 16]] : [[150, 16], [200, 18], [240, 102], [300, 104]];
  const t = f < 0.5 ? f * 2 : (f - 0.5) * 2;
  const u = 1 - t;
  const b = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
  return { x: b.reduce((a, k, i) => a + k * seg[i][0], 0), y: b.reduce((a, k, i) => a + k * seg[i][1], 0) };
}

export function Surf() {
  const s = useSession();
  const [end, setEnd] = useState(false);
  const sec = useSeconds();
  const T = SURF.length * 10;
  const pt = wavePoint(Math.min(1, sec / T));
  return (
    <Frame title="Ride it out." sub="Don’t fight it. Don’t feed it. Just watch it." early photo actions={end ? <Pill className="anim-fade" onClick={() => s.next()}>Continue</Pill> : undefined}>
      <PromptCycle lines={SURF} per={10} onEnd={() => setEnd(true)} className="!justify-start" />
      <svg className="h-[110px] w-full overflow-visible" viewBox="0 0 300 110" preserveAspectRatio="none" aria-hidden>
        <defs>
          <linearGradient id="wg" x1="0" x2="1">
            <stop offset="0" stopColor="#fff" stopOpacity=".05" />
            <stop offset=".5" stopColor="#fff" stopOpacity=".5" />
            <stop offset="1" stopColor="#fff" stopOpacity=".05" />
          </linearGradient>
        </defs>
        <path d="M0 104 C60 102 100 18 150 16 C200 18 240 102 300 104" fill="none" stroke="url(#wg)" strokeWidth="1.2" />
        <circle cx={pt.x} cy={pt.y} r="4.5" fill="#fff" style={{ filter: "drop-shadow(0 0 6px rgba(255,190,150,.9))" }} />
      </svg>
    </Frame>
  );
}

/* ---------- write it out ---------- */
export function Journal() {
  const s = useSession();
  const [tags, setTags] = useState<string[]>([]);
  const [mode, setMode] = useState<"pick" | "type" | "pen">("pick");
  const [text, setText] = useState("");
  const [copied, setCopied] = useState<number | null>(null);
  const sec = useSeconds(mode === "pen");
  const save = async (m: "typed" | "notebook") => {
    s.setTags(tags);
    await s.saveJournal(text, tags, m);
    s.next();
  };
  if (mode === "type")
    return (
      <Frame title="Write it out." actions={<Pill onClick={() => save("typed")}>Save entry</Pill>}>
        <p className="text-white/60">{JOURNAL_QS.join(" ")}</p>
        <textarea autoFocus className="min-h-[180px] w-full rounded-2xl bg-white/[0.08] px-4 py-3.5 text-base text-white outline-none placeholder:text-white/40" rows={8} maxLength={3000} placeholder="Start anywhere." value={text} onChange={(e) => setText(e.target.value)} aria-label="Journal entry" />
        <p className="text-sm text-white/50">Saved to your journal in this app.</p>
      </Frame>
    );
  if (mode === "pen")
    return (
      <Frame title="Grab your notebook." sub="Write your answers on paper. Take as long as you need." actions={<Pill onClick={() => save("notebook")}>I wrote it</Pill>}>
        <ol className="list-decimal space-y-2 pl-5 text-[1.0625rem] leading-snug">
          {JOURNAL_QS.map((q) => (
            <li key={q}>{q}</li>
          ))}
        </ol>
        <p className="mt-auto text-center text-sm text-white/50 tabular-nums">{sec < 90 ? fmt(90 - sec) : "Take your time."}</p>
      </Frame>
    );
  return (
    <Frame
      title="Write it out."
      sub="Now that it’s eased a little, get it on the page. Writing it down is how you start to see your own patterns."
      actions={
        <>
          <Pill onClick={() => setMode("type")}>Type it here</Pill>
          <Pill glass onClick={() => setMode("pen")}>
            I&rsquo;ll use my notebook
          </Pill>
        </>
      }
    >
      <Chips items={TAGS} value={tags} onChange={setTags} multi label="What was going on" />
      {tags.filter((t) => FIX[t]).map((t) => (
        <p key={t} className="text-[0.9375rem] leading-snug">
          <b className="font-semibold">{t}.</b> {FIX[t]}
        </p>
      ))}
      {tags.includes("Lonely") &&
        TEXTS.map((t, i) => (
          <div key={t} className="flex items-center gap-2.5 rounded-2xl bg-white/[0.08] px-4 py-2.5">
            <p className="flex-1 text-[0.9375rem]">{t}</p>
            <button
              type="button"
              className="min-h-10 rounded-full bg-white/[0.1] px-3 text-sm"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(t);
                  setCopied(i);
                } catch {
                  /* clipboard blocked */
                }
              }}
            >
              {copied === i ? "Copied" : "Copy"}
            </button>
          </div>
        ))}
      <ol className="mt-1 list-decimal space-y-1.5 pl-5 text-white/80">
        {JOURNAL_QS.map((q) => (
          <li key={q}>{q}</li>
        ))}
      </ol>
    </Frame>
  );
}

/* ---------- where's it at now, then the if-then plan ---------- */
export function Plan() {
  const s = useSession();
  const [v, setV] = useState<number | null>(null);
  const [page, setPage] = useState<"rate" | "still" | "lock">("rate");
  const tr = TRIGGERS.find((t) => t.k === s.trigger);
  const [hour, setHour] = useState<string[]>([]);
  const [own, setOwn] = useState("");
  const [iff, setIff] = useState<string[]>(tr ? [tr.iff] : []);
  const [then, setThen] = useState<string[]>(tr ? [tr.then] : []);
  const more = s.canExtend;
  if (page === "lock") {
    const thens = [...new Set([tr?.then, ...THEN_DEFAULTS].filter(Boolean) as string[])];
    return (
      <Frame
        title="Decide now, not mid-urge."
        sub="Make the call while you’re clear-headed. Future you will thank you."
        skip={false}
        early={false}
        actions={<HoldButton text="Hold to finish" onDone={() => s.finishPlan({ hour: own.trim() || hour[0] || "", iff: iff[0] || "", then: then[0] || "" })} />}
      >
        <Lab>When this ends and the phone’s still in my hand, I’ll</Lab>
        <Chips items={HOUR_PICKS} value={hour} onChange={setHour} />
        <input className="w-full rounded-2xl bg-white/[0.08] px-4 py-3.5 text-base text-white outline-none placeholder:text-white/40" placeholder="Or write your own" maxLength={60} value={own} onChange={(e) => setOwn(e.target.value)} aria-label="Your own" />
        <Lab>Next time, if I’m</Lab>
        <Chips items={TRIGGERS.map((t) => t.iff)} value={iff} onChange={setIff} />
        <Lab>then I’ll</Lab>
        <Chips items={thens} value={then} onChange={setThen} />
      </Frame>
    );
  }
  if (page === "still")
    return (
      <Frame
        title="Still pulling at you?"
        sub={more ? "That’s normal. Some urges take longer to pass, and this one isn’t done yet. Let’s keep going. You can stop whenever you’re ready." : "You’ve stayed with it a long time, and that counts. You can go another round. If urges keep coming back this strong, a therapist who does CBT or ACT can help more than any app."}
        skip={false}
        early={false}
        actions={
          <>
            <Pill onClick={s.keepGoing}>Keep going</Pill>
            <Pill glass onClick={() => setPage("lock")}>
              I&rsquo;m good, lock it in
            </Pill>
          </>
        }
      />
    );
  return (
    <Frame
      title={s.wasEarly ? "Glad it eased up. Where’s it at now?" : "Where’s it at now?"}
      skip={false}
      early={false}
      actions={
        <>
          <Pill
            disabled={v == null}
            onClick={() => {
              s.setEnd(v!);
              setPage(v! < 4 ? "lock" : "still");
            }}
          >
            Continue
          </Pill>
          <Pill
            glass
            onClick={() => {
              if (v != null) s.setEnd(v);
              if (more) s.keepGoing();
              else setPage("still");
            }}
          >
            Not good yet, keep going
          </Pill>
        </>
      }
    >
      <Dial value={v} onChange={setV} />
    </Frame>
  );
}

export const STEP_VIEWS = {
  rate: Rate,
  away: Away,
  why: Why,
  reach: Reach,
  meaning: Meaning,
  forward: Forward,
  walk: Walk,
  lock: Lock,
  hold: Hold,
  breathe: Breathe,
  dot: Dot,
  blocks: BlocksStep,
  picture: PictureStep,
  move: Move,
  surf: Surf,
  journal: Journal,
  plan: Plan,
} as const;

export type { TriggerKey };
