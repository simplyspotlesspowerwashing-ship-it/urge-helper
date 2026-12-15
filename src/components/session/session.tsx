"use client";
/**
 * The Urge session (ported from the first Urge Helper site): rate it, step away, name what led
 * here and the excuses the urge is making, move, two steps picked by the trigger, what matters,
 * lock down access, rate again, then lock in the next few hours (where the phone goes, what's
 * next, what to do if it comes back). Still strong at the end: more rounds. Then the minutes
 * after, and check-ins at +30, +90 minutes and bedtime (aftershock-check.tsx), because the risk
 * is the evening, not the one urge. Success is measured by behavior (clear at +90), not a rating.
 * Leaving mid-session asks why first, and quitting takes a 3-second hold. "I'm about to give in"
 * is on every screen and pushes the decision back 10 minutes. The session saves its place, so
 * leaving to turn on a blocker and coming back picks up on the same step.
 */
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { LEAVE, QUICK, STEP_INFO, TRIGGERS, type LeaveKey, type StepId, type TriggerKey } from "@content/session";
import { saveReview, tagReview } from "@/lib/actions";
import { appDay } from "@/lib/appday";
import { commitmentFinished, promiseLines } from "@/lib/commitment";
import { EXTRA, buildSteps, canEndEarly, extend, stepOf, type Step } from "@/lib/session-path";
import { checkTimes, restorable, store, type Aftershock, type SessionLog } from "@/lib/session-store";
import type { Raw as AppRaw } from "@/lib/derive";
import { Music, Voice, setSound } from "./audio";
import { SessionCtx, type SessionApi } from "./context";
import { Decide } from "./decide";
import { DarkSheet, HoldButton, Pill, RowButton, fmt } from "./kit";
import { Frame, STEP_VIEWS } from "./steps";

type Mode = "flow" | "finish" | "after" | "afterDone" | "quick" | "quickStep" | "decide" | "reentry";
/** Where "I'm about to give in" returns to. */
type Back = "flow" | "finish" | "after" | "afterDone" | "reentry";

interface Data {
  start: number;
  ratingStart: number | null;
  ratingEnd: number | null;
  trigger: TriggerKey | null;
  tags: string[];
  done: string[];
  skipped: string[];
  extended: number;
  early: boolean;
  /** The next few hours. (Older saved sessions have iff/then instead of phone/back.) */
  plan: { hour: string; phone?: string; back?: string } | null;
  after: { start: number; mins: number; backs: number; said: number[]; done?: boolean; endedEarly?: boolean } | null;
  /** The 10-minute delay in progress. */
  decide: { start: number; from: Back } | null;
  decides: { at: number; z: number | null; more: boolean }[];
}

interface Live {
  v: 1;
  at: number;
  practice: boolean;
  steps: Step[];
  idx: number;
  mode: Mode;
  quickFrom: "after" | "decide";
  data: Data;
  saved: boolean;
}

const fresh = (): Data => ({ start: Date.now(), ratingStart: null, ratingEnd: null, trigger: null, tags: [], done: [], skipped: [], extended: 0, early: false, plan: null, after: null, decide: null, decides: [] });

function readLive(practice: boolean): Live | null {
  const l = store.live();
  if (!restorable(l, practice, Date.now())) return null;
  const x = l as Live;
  // Steps that were since removed (surf, journal, forward) are dropped from a saved session.
  const keep = x.steps.filter((st) => st.id in STEP_INFO);
  const idx = Math.min(x.steps.slice(0, x.idx).filter((st) => st.id in STEP_INFO).length, keep.length - 1);
  if (!keep.length) return null;
  // A quick round restarts from its menu; the review was already saved once past the plan.
  let mode: Mode = x.mode === "quickStep" ? x.quickFrom : x.mode;
  if (mode === "decide" && !x.data.decide) mode = "flow";
  if (mode === "after" && !x.data.after) mode = "finish";
  const past = mode !== "flow" && !(mode === "decide" && x.data.decide?.from === "flow");
  return { ...x, steps: keep, idx, mode, data: { ...fresh(), ...x.data }, saved: x.saved || past };
}

/** "It's pulling again" from a check-in: straight to the 2-minute re-entry with tonight's plan. */
function reentryBoot(): Live | null {
  const a = store.aftershock();
  if (!a) return null;
  const now = Date.now();
  const data: Data = { ...fresh(), plan: { hour: a.next, phone: a.phone, back: a.back }, after: { start: now, mins: store.afterMins(), backs: 1, said: [] } };
  return { v: 1, at: now, practice: false, steps: buildSteps(null, null, false), idx: 0, mode: "reentry", quickFrom: "after", data, saved: true };
}

export function UrgeSession({ raw, practice, locked, home, extras, reentry = false }: { raw: AppRaw; practice: boolean; locked: boolean; home: string; extras: React.ReactNode; reentry?: boolean }) {
  const router = useRouter();
  const [boot] = useState(() => (reentry && !practice ? reentryBoot() : null) ?? readLive(practice));
  const [restored, setRestored] = useState(!!boot && boot.mode !== "reentry");
  const [blocked] = useState(() => store.blocked());
  const [steps, setSteps] = useState<Step[]>(() => boot?.steps ?? buildSteps(null, null, false));
  const [idx, setIdx] = useState(boot?.idx ?? 0);
  const [mode, setMode] = useState<Mode>(boot?.mode ?? "flow");
  const [quickId, setQuickId] = useState<StepId | null>(null);
  const [quickFrom, setQuickFrom] = useState<"after" | "decide">(boot?.quickFrom ?? "after");
  const [leave, setLeave] = useState<null | "ask" | LeaveKey>(null);
  const [earlySheet, setEarlySheet] = useState(false);
  const [sound, setSoundState] = useState(true);
  const [mins, setMins] = useState(1);
  const [afterBack, setAfterBack] = useState(false);
  // Session data: state for rendering, mirrored in a ref so handlers that run back to back see each other's writes.
  const [data, setData] = useState<Data>(() => boot?.data ?? fresh());
  const dr = useRef(data);
  const upd = (f: (x: Data) => Data) => {
    dr.current = f(dr.current);
    setData(dr.current);
  };
  const saved = useRef(boot?.saved ?? false);
  // Set on exit, so a state change that lands after leaving can't save the session back.
  const closed = useRef(false);

  // Save the place on every change, once there's something to come back to.
  useEffect(() => {
    if (closed.current || (data.ratingStart == null && !data.decide && !data.after)) return;
    const live: Live = { v: 1, at: Date.now(), practice, steps, idx, mode, quickFrom, data, saved: saved.current };
    store.setLive(live);
  }, [steps, idx, mode, quickFrom, data, practice]);
  useEffect(() => {
    if (!restored) return;
    const t = setTimeout(() => setRestored(false), 8000);
    return () => clearTimeout(t);
  }, [restored]);
  const minsNow = () => Math.max(1, Math.round((Date.now() - dr.current.start) / 60000));

  // Music starts with the session (the tap that opened it counts); a first tap here also works.
  useEffect(() => {
    Music.start();
    const first = () => {
      Music.start();
      Voice.unlock();
    };
    addEventListener("pointerdown", first, { once: true });
    return () => {
      removeEventListener("pointerdown", first);
      Music.stop();
      Voice.stop();
    };
  }, []);

  const rebuild = (trigger: TriggerKey | null, start: number | null) => setSteps(buildSteps(trigger, start, blocked));

  const log = (): SessionLog => {
    const s = dr.current;
    return {
      start: s.start,
      end: Date.now(),
      ratingStart: s.ratingStart,
      ratingEnd: s.ratingEnd,
      trigger: TRIGGERS.find((t) => t.k === s.trigger)?.t ?? null,
      tags: s.tags,
      steps: s.done.length,
      practice,
      after: s.after ? { start: s.after.start, mins: s.after.mins, backs: s.after.backs, done: s.after.done, endedEarly: s.after.endedEarly } : undefined,
      decides: s.decides.length || undefined,
    };
  };

  const finish = async () => {
    const s = dr.current;
    setMins(minsNow());
    setMode("finish");
    const a = s.ratingStart;
    const z = s.ratingEnd;
    const l = log();
    store.save(l);
    // The check-ins at +30, +90 and bedtime run from here (aftershock-check.tsx).
    if (!practice && s.plan) {
      const sh: Aftershock = { sid: s.start, start: l.end!, phone: s.plan.phone ?? "", next: s.plan.hour, back: s.plan.back ?? "", bed: store.bedtime(), answers: {} };
      store.setAftershock(sh);
    }
    Voice.say("Session done. Now the next few hours.");
    if (!saved.current) {
      saved.current = true;
      // A finished session is the win; whether it held is asked at +90 minutes, not read off a rating.
      const id = await saveReview({ practice, rating1: a, rating2: z, rating3: null, skill: s.done.includes("move") ? "move" : null, skill2: null, outcome: "win", exitTap: null });
      const tr = TRIGGERS.find((t) => t.k === s.trigger);
      if (tr && id) await tagReview(id, tr.t);
    }
  };

  const next = (skipped = false) => {
    if (mode === "quickStep") {
      setMode(quickFrom);
      setQuickId(null);
      return;
    }
    const cur = steps[idx];
    if (cur) upd((x) => (skipped ? { ...x, skipped: [...x.skipped, cur.id] } : { ...x, done: [...x.done, cur.id] }));
    if (idx + 1 < steps.length) setIdx(idx + 1);
    else void finish();
  };

  const jump = (id: StepId) => setIdx(steps.findIndex((s) => s.id === id));

  const exit = async (tap: "passed" | "notnow" | "didnthelp" | null = null) => {
    const s = dr.current;
    if (!saved.current && s.ratingStart != null) {
      saved.current = true;
      await saveReview({ practice, rating1: s.ratingStart, rating2: s.ratingEnd, rating3: null, skill: null, skill2: null, outcome: "left", exitTap: tap });
    }
    if (s.after) store.save(log());
    closed.current = true;
    store.clearLive();
    router.push(home);
  };

  /** "I'm about to give in": push the decision back 10 minutes, then return to where they were. */
  const giveIn = () => {
    if (mode === "decide") return;
    if (mode === "quickStep" && quickFrom === "decide" && dr.current.decide) {
      setQuickId(null);
      return setMode("decide");
    }
    const from: Back = mode === "quick" || mode === "quickStep" ? "after" : mode;
    setQuickId(null);
    upd((x) => ({ ...x, decide: { start: Date.now(), from } }));
    setMode("decide");
  };
  const endDecide = (z: number | null, more: boolean) => {
    const d = dr.current.decide;
    if (!d) return;
    upd((x) => ({ ...x, decides: [...x.decides, { at: d.start, z, more }], decide: more ? { start: Date.now(), from: d.from } : null }));
    if (!more) setMode(d.from);
  };
  const startOver = () => {
    store.clearLive();
    const f = fresh();
    dr.current = f;
    setData(f);
    saved.current = false;
    setSteps(buildSteps(null, null, false));
    setIdx(0);
    setMode("flow");
    setQuickId(null);
    setRestored(false);
  };

  const keepGoing = () => {
    const r = extend(steps, dr.current.extended);
    upd((x) => ({ ...x, extended: x.extended + 1 }));
    setSteps(r.steps);
    setIdx(r.at);
    setMode("flow");
  };

  const startAfter = () => {
    if (!dr.current.after) upd((x) => ({ ...x, after: { start: Date.now(), mins: store.afterMins(), backs: 0, said: [] } }));
    setMode("after");
  };

  const c = raw.meta.commitment;
  const promise = !locked && c && !c.endedAt && !commitmentFinished(c, appDay(new Date())) ? { why: c.why, lines: promiseLines(c), signature: c.signature } : null;
  const reason = locked ? null : (raw.meta.reasons?.[0] ?? raw.meta.valueCard ?? null);
  const contact = raw.meta.contact?.name ? raw.meta.contact : null;

  const api: SessionApi = {
    next,
    jump,
    earlyOut: () => (mode === "quickStep" ? next() : setEarlySheet(true)),
    keepGoing,
    canEndEarly: mode === "flow" && canEndEarly(steps, idx),
    canExtend: data.extended < EXTRA.length,
    wasEarly: data.early,
    start: data.ratingStart,
    trigger: data.trigger,
    setStart: (v) => {
      upd((x) => ({ ...x, ratingStart: v }));
      rebuild(dr.current.trigger, v);
    },
    setEnd: (v) => upd((x) => ({ ...x, ratingEnd: v })),
    setTrigger: (k) => {
      upd((x) => ({ ...x, trigger: k }));
      rebuild(k, dr.current.ratingStart);
    },
    setBlocked: () => store.setBlocked(),
    finishPlan: (p) => {
      upd((x) => ({ ...x, plan: p }));
      next();
    },
    stepIndex: (id) => steps.findIndex((s) => s.id === id),
    promise,
    reason,
    contact,
    extras,
  };

  const cur = mode === "quickStep" && quickId ? stepOf(quickId) : steps[idx];
  const View = cur ? STEP_VIEWS[cur.id] : null;
  const label =
    mode === "decide" ? "Decide in 10 minutes" : mode === "reentry" ? "Back in" : mode === "finish" ? "Tonight’s plan" : mode === "after" || mode === "quick" ? `The next ${data.after?.mins ?? 20} minutes` : mode === "afterDone" ? "Done" : cur ? `${cur.label} · ${cur.est}` : "";
  const flowish = mode === "flow" || (mode === "decide" && data.decide?.from === "flow");
  const filled = flowish ? idx : steps.length;
  const inAfter = mode === "after" || mode === "quick" || mode === "quickStep" || mode === "reentry" || (mode === "decide" && (data.decide?.from === "after" || data.decide?.from === "reentry"));

  return (
    <SessionCtx.Provider value={api}>
      <div className="fixed inset-0 isolate z-50 flex flex-col bg-[#0b1118] text-white" data-urge-session data-step={mode === "flow" ? cur?.id : mode}>
        <div className="flex items-center gap-3.5 px-5 pt-[max(14px,env(safe-area-inset-top))] pb-1.5">
          <div className="flex flex-1 gap-1" aria-hidden>
            {steps.map((s, i) => (
              <i key={i} className="relative h-[2px] flex-1 overflow-hidden rounded bg-white/15">
                <i className="absolute inset-0 origin-left bg-white transition-transform duration-1000" style={{ transform: `scaleX(${i < filled ? 1 : i === filled && flowish ? 0.4 : 0})` }} />
              </i>
            ))}
          </div>
          <button
            type="button"
            aria-label={sound ? "Turn sound off" : "Turn sound on"}
            aria-pressed={sound}
            className="grid h-10 w-10 place-items-center rounded-full text-white/70 hover:text-white"
            onClick={() => {
              setSound(!sound);
              setSoundState(!sound);
            }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M4 9v6h4l5 4V5L8 9H4z" />
              {sound ? <path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" /> : <path d="M17 9l5 6M22 9l-5 6" />}
            </svg>
          </button>
          <button
            type="button"
            aria-label="Close"
            className="grid h-10 w-10 place-items-center rounded-full text-white/70 hover:text-white"
            onClick={() => {
              if (mode === "finish" || mode === "afterDone") return void exit();
              if (dr.current.ratingStart == null && !dr.current.after) {
                closed.current = true;
                store.clearLive();
                return router.push(home);
              }
              setMins(minsNow());
              setLeave("ask");
            }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden>
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </div>
        <div className="flex min-h-10 items-center justify-between gap-3 px-5">
          <p className="text-[0.8125rem] tracking-wide text-white/50 uppercase" data-step-label>
            {practice ? "Practice · " : ""}
            {label}
          </p>
          {mode !== "decide" && (
            <button type="button" onClick={giveIn} className="min-h-9 shrink-0 rounded-full bg-[#ffb877]/15 px-3.5 text-[0.8125rem] font-semibold text-[#ffd9b3] hover:bg-[#ffb877]/25" data-givein>
              I&rsquo;m about to give in
            </button>
          )}
        </div>
        {restored && (
          <div className="anim-fade mx-5 mt-1 flex items-center justify-between gap-3 rounded-2xl bg-white/[0.08] px-4 py-2.5 text-[0.9375rem]" role="status">
            <span>Picked up where you left off.</span>
            <button type="button" className="min-h-9 shrink-0 text-white/60 underline underline-offset-4 hover:text-white" onClick={startOver}>
              Start over
            </button>
          </div>
        )}

        <div className="relative mx-auto flex w-full max-w-[560px] flex-1 flex-col overflow-x-hidden overflow-y-auto">
          {(mode === "flow" || mode === "quickStep") && View && <View key={`${mode}-${idx}-${cur!.id}-${data.extended}`} />}
          {mode === "finish" && <Finish d={data} practice={practice} onAfter={startAfter} onDone={() => exit()} />}
          {mode === "reentry" && (
            <Reentry
              plan={data.plan}
              onMove={() => {
                setQuickFrom("after");
                setQuickId("move");
                setMode("quickStep");
              }}
              onOther={() => setMode("quick")}
            />
          )}
          {mode === "after" && data.after && (
            <After
              after={data.after}
              plan={data.plan?.hour ?? ""}
              phone={data.plan?.phone ?? ""}
              back={afterBack}
              onSaid={(m) => upd((x) => ({ ...x, after: x.after && { ...x.after, said: [...x.after.said, m] } }))}
              onBack={() => {
                setAfterBack(true);
                upd((x) => ({ ...x, after: x.after && { ...x.after, backs: x.after.backs + 1 } }));
                setMode("reentry");
              }}
              onEnd={() => {
                upd((x) => ({ ...x, after: x.after && { ...x.after, endedEarly: true } }));
                void exit();
              }}
              onDone={() => {
                upd((x) => ({ ...x, after: x.after && { ...x.after, done: true } }));
                store.save(log());
                setMode("afterDone");
              }}
            />
          )}
          {mode === "quick" && (
            <Frame title="Quick round. Pick one." sub="Then you’re back to the countdown. It keeps running." skip={false} early={false} actions={<Pill glass onClick={() => setMode("after")}>Back to the countdown</Pill>}>
              <div className="flex flex-col gap-2">
                {QUICK.map(([k, n, sub]) => (
                  <RowButton
                    key={k}
                    title={n}
                    sub={sub}
                    onClick={() => {
                      setQuickFrom("after");
                      setQuickId(k);
                      setMode("quickStep");
                    }}
                  />
                ))}
              </div>
            </Frame>
          )}
          {mode === "afterDone" && <AfterDone mins={data.after?.mins ?? 20} onDone={() => exit()} />}
          {mode === "decide" && data.decide && (
            <Decide
              key={data.decide.start}
              start={data.decide.start}
              reason={reason}
              promise={promise?.why ?? null}
              contact={contact}
              onQuick={(k) => {
                setQuickFrom("decide");
                setQuickId(k);
                setMode("quickStep");
              }}
              onBack={(z) => endDecide(z, false)}
              onMore={(z) => endDecide(z, true)}
            />
          )}
        </div>

        {earlySheet && (
          <DarkSheet onClose={() => setEarlySheet(false)}>
            <h2 className="text-[1.75rem] leading-tight font-medium tracking-[-0.03em]">Quieter isn&rsquo;t gone.</h2>
            <p className="text-white/60">This is when most people stop, and when the urge comes back. Finish this step, then decide.</p>
            <Pill onClick={() => setEarlySheet(false)}>Finish this step</Pill>
            <button
              type="button"
              className="min-h-11 text-white/55 hover:text-white"
              onClick={() => {
                setEarlySheet(false);
                upd((x) => ({ ...x, early: true, done: [...x.done, `${cur?.id}:early`] }));
                jump("plan");
              }}
            >
              It&rsquo;s really gone, wrap up
            </button>
          </DarkSheet>
        )}

        {leave && (
          <DarkSheet>
            {leave === "ask" ? (
              <>
                <h2 className="text-[1.75rem] leading-tight font-medium tracking-[-0.03em]">Wait. Why are you leaving?</h2>
                <p className="text-white/60">
                  You&rsquo;ve stuck with it {mins} minute{mins > 1 ? "s" : ""}. Leaving now is the easy path back to it.
                </p>
                {promise && <p className="text-[1.125rem] leading-snug">You promised: &ldquo;{promise.why}&rdquo;</p>}
                <div className="flex flex-col gap-2">
                  {(Object.keys(LEAVE) as LeaveKey[]).map((k) => (
                    <RowButton key={k} title={LEAVE[k].t} onClick={() => setLeave(k)} />
                  ))}
                </div>
                <Pill onClick={() => setLeave(null)}>Never mind, I&rsquo;ll stay</Pill>
              </>
            ) : (
              <>
                <h2 className="text-[1.75rem] leading-tight font-medium tracking-[-0.03em]">{LEAVE[leave].h}</h2>
                <p className="text-white/60">{LEAVE[leave].p}</p>
                <Pill
                  onClick={() => {
                    const k = leave;
                    setLeave(null);
                    if (k === "givein") giveIn();
                    else if (mode === "flow" && k === "better") jump("plan");
                    else if (mode === "flow" && k === "nothelp") next(true);
                    else if (inAfter && k === "nothelp") setMode("quick");
                  }}
                >
                  {LEAVE[leave].stay}
                </Pill>
                <HoldButton
                  glass
                  text="Hold 3 seconds to quit"
                  doneText="Bye for now"
                  ms={3000}
                  onDone={() => {
                    if (dr.current.after) upd((x) => ({ ...x, after: x.after && { ...x.after, endedEarly: true } }));
                    void exit(({ better: "passed", nothelp: "didnthelp", time: "notnow", givein: null } as const)[leave]);
                  }}
                />
              </>
            )}
          </DarkSheet>
        )}
      </div>
    </SessionCtx.Provider>
  );
}

const clock = (t: number) => new Date(t).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });

/**
 * The end of the session is not the end of the risk. No "from 8 to 2": a lower rating isn't the
 * goal. The screen shows tonight's plan and when the check-ins come, and bedtime can be changed.
 */
function Finish({ d, practice, onAfter, onDone }: { d: Data; practice: boolean; onAfter: () => void; onDone: () => void }) {
  const [bed, setBed] = useState(() => store.bedtime());
  const [end] = useState(() => Date.now());
  const all = store.log().filter((s) => !s.practice && s.end);
  const today = new Date().toDateString();
  const n = all.filter((s) => new Date(s.start).toDateString() === today).length;
  const clear = all.filter((s) => s.clear90).length;
  const t = checkTimes({ sid: 0, start: end, phone: "", next: "", back: "", bed, answers: {} });
  const p = d.plan;
  const rows = p ? ([["Phone", p.phone], ["Next", p.hour], ["If it comes back", p.back]] as const).filter(([, v]) => v) : [];
  return (
    <Frame title="Session done. Now the next few hours." sub="This is where it’s won or lost: alone, later, with the phone. Here’s tonight’s plan." skip={false} early={false} photo actions={
      <>
        <Pill onClick={onAfter}>Stay with it: the next {store.afterMins()} minutes</Pill>
        <Pill glass onClick={onDone}>
          I&rsquo;m done for now
        </Pill>
      </>
    }>
      {rows.length > 0 && (
        <dl className="flex flex-col gap-2 rounded-2xl bg-white/[0.08] px-4 py-3.5" data-tonight>
          {rows.map(([k, v]) => (
            <div key={k} className="flex justify-between gap-4">
              <dt className="text-white/55">{k}</dt>
              <dd className="text-right font-medium">{v}</dd>
            </div>
          ))}
        </dl>
      )}
      {!practice && (
        <div className="flex flex-col gap-2 leading-relaxed" data-checkins>
          <p>
            Check-ins at <b>{clock(t.c30)}</b>, <b>{clock(t.c90)}</b> and bedtime. One tap each.
          </p>
          <label className="flex items-center justify-between gap-3 text-white/70">
            Bedtime tonight
            <input
              type="time"
              className="rounded-xl bg-white/[0.1] px-3 py-2 text-white"
              value={bed}
              onChange={(e) => {
                if (!e.target.value) return;
                setBed(e.target.value);
                store.setBedtime(e.target.value);
                const a = store.aftershock();
                if (a && a.sid === d.start) store.setAftershock({ ...a, bed: e.target.value });
              }}
            />
          </label>
        </div>
      )}
      {all.length > 1 && (
        <p className="text-center text-white/60">
          {all.length} sessions so far{clear ? `, ${clear} still clear 90 minutes later` : ""}.
        </p>
      )}
      {n >= 3 && (
        <p className="rounded-2xl bg-[#ffb877]/10 px-4 py-3 text-center leading-relaxed text-[#ffe2c4]">
          That&rsquo;s {n} times today. It&rsquo;s been a rough one, and that&rsquo;s okay. When it&rsquo;s this often, a therapist who does CBT or ACT can help more than any app can. If you&rsquo;re thinking about harming yourself, you can call or text 988, any time.
        </p>
      )}
    </Frame>
  );
}

/** It's coming back: same plan, one action (move), then back to the countdown. */
function Reentry({ plan, onMove, onOther }: { plan: Data["plan"]; onMove: () => void; onOther: () => void }) {
  useEffect(() => {
    Voice.say("It’s back. Same plan. Stand up first.");
  }, []);
  return (
    <Frame
      title="It’s back. Same plan."
      sub="No need to start over. Move first, then back to the countdown."
      skip={false}
      early={false}
      actions={
        <>
          <Pill onClick={onMove}>Stand up and move</Pill>
          <Pill glass onClick={onOther}>
            Something else
          </Pill>
        </>
      }
    >
      <div className="flex flex-col gap-3 text-[clamp(22px,6vw,28px)] leading-snug tracking-[-0.02em]" data-reentry>
        {plan?.phone && <p>Phone: {plan.phone.toLowerCase()}.</p>}
        {plan?.hour && <p>Next: {plan.hour.toLowerCase()}.</p>}
        {!plan?.phone && !plan?.hour && <p>Change rooms. Phone out of reach.</p>}
      </div>
    </Frame>
  );
}

/**
 * The minutes after. Slips cluster right after a session ends: the urge has eased but isn't
 * gone, and they're alone with the phone. Self-control mostly works by avoiding temptation,
 * not resisting it (Milyavskaya & Inzlicht 2017; Duckworth et al. 2016), so the session stays
 * open, checks in every 5 minutes, and one tap starts a quick round.
 */
function After({ after: A, plan, phone, back, onSaid, onBack, onEnd, onDone }: { after: NonNullable<Data["after"]>; plan: string; phone: string; back: boolean; onSaid: (m: number) => void; onBack: () => void; onEnd: () => void; onDone: () => void }) {
  const total = A.mins * 60;
  const [now, setNow] = useState(() => Date.now());
  const [noteUntil, setNoteUntil] = useState(0);
  useEffect(() => {
    // check-ins that passed during a quick round aren't read out late
    if (back) {
      for (let m = 5; m < A.mins; m += 5) if (Date.now() - A.start >= m * 60000 && !A.said.includes(m)) onSaid(m);
    } else Voice.say("This is the risky part. Stay with me a little longer.");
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
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const el = (now - A.start) / 1000;
  const rem = Math.max(0, total - el);
  const m = Math.floor(el / 300) * 5;
  const over = rem <= 0;
  useEffect(() => {
    if (over) return onDone();
    if (m >= 5 && !A.said.includes(m)) {
      onSaid(m);
      const r = requestAnimationFrame(() => setNoteUntil(Date.now() + 60000));
      Voice.say(m === 5 ? "Five minutes down. Still with me?" : "Another five minutes down. Still with me?");
      navigator.vibrate?.([10, 60, 10]);
      return () => cancelAnimationFrame(r);
    }
  }, [m, over]); // eslint-disable-line react-hooks/exhaustive-deps
  const C = 2 * Math.PI * 46;
  return (
    <Frame
      title={back ? "Back to the countdown." : "Stay with it a little longer."}
      sub={
        <>
          Right after an urge eases is when it most often sneaks back. Keep this open.{" "}
          {plan ? (
            <>
              Your plan: <b className="text-white">{plan.toLowerCase()}</b>
              {phone && (
                <>
                  , phone <b className="text-white">{phone.toLowerCase()}</b>
                </>
              )}
              .
            </>
          ) : (
            "Do something with your hands, away from where you were."
          )}
        </>
      }
      skip={false}
      early={false}
      photo
      actions={
        <>
          <Pill onClick={onBack}>It&rsquo;s coming back</Pill>
          <HoldButton glass text="Hold to end early" doneText="Okay" onDone={onEnd} />
        </>
      }
    >
      <div className="grid flex-1 place-items-center" data-after>
        <div className="relative grid aspect-square w-[min(56vw,220px)] place-items-center">
          <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-90">
            <circle cx="50" cy="50" r="46" fill="none" stroke="rgba(255,255,255,.1)" strokeWidth="1.5" />
            <circle cx="50" cy="50" r="46" fill="none" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - el / total)} style={{ transition: "stroke-dashoffset .5s linear" }} />
          </svg>
          <b className="text-[56px] font-light tracking-[-0.05em] tabular-nums" data-after-time>
            {fmt(rem)}
          </b>
        </div>
      </div>
      <p className="text-center leading-relaxed" aria-live="polite">
        {now < noteUntil ? `${m} minutes down. Still okay? If it’s coming back, tap below.` : `Next check-in in ${fmt(300 - (el % 300))}`}
      </p>
    </Frame>
  );
}

function AfterDone({ mins, onDone }: { mins: number; onDone: () => void }) {
  useEffect(() => {
    Voice.say("That’s it. The hardest part is behind you.");
  }, []);
  return <Frame title="You made it through." sub={`${mins} minutes past the session, and you held on. The check-ins pick up from here.`} skip={false} early={false} photo actions={<Pill onClick={onDone}>Done</Pill>} />;
}


