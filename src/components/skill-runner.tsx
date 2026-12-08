"use client";
/**
 * One component per skill, used in three places: the urge review (step 3 and the second round),
 * the Tools library practice mode, and course sessions.
 */
import { useEffect, useState } from "react";
import { COMPASSION_SCRIPT, DISTRACTIONS } from "@content/lists";
import { Button, Card } from "./ui";
import { Countdown, Ring, Wave } from "./wave";
import type { MetaShape } from "@/lib/db";
import type { SkillId } from "@/lib/types";

export interface SkillContext {
  meta: Partial<MetaShape>;
  /** Large single lines in the review; normal reading size in practice. */
  big?: boolean;
  /** Hide the user's own words (locked app). */
  locked?: boolean;
}

function useElapsed(): number {
  const [s, setS] = useState(0);
  useEffect(() => {
    const t0 = Date.now();
    const t = setInterval(() => setS(Math.floor((Date.now() - t0) / 1000)), 500);
    return () => clearInterval(t);
  }, []);
  return s;
}

function Line({ children, big }: { children: React.ReactNode; big?: boolean }) {
  return <p className={big ? "font-display text-center text-[1.75rem] leading-snug" : "text-[1.125rem]"}>{children}</p>;
}

function DoneButton({ onDone, minSeconds, label = "Done" }: { onDone: () => void; minSeconds: number; label?: string }) {
  const s = useElapsed();
  const ready = s >= minSeconds;
  return (
    <Button full className="mt-8" onClick={onDone} disabled={!ready} aria-disabled={!ready}>
      {ready ? label : `${label} in ${minSeconds - s}s`}
    </Button>
  );
}

const SURF_STEPS = ["Notice where you feel it.", "Put a number on it, 1 to 10.", "Breathe slowly with the wave.", "Watch it rise. It always falls.", "Notice it change. Let it pass."];

export function UrgeSurfing({ ctx, onDone, minSeconds = 60, guided = false }: { ctx: SkillContext; onDone: () => void; minSeconds?: number; guided?: boolean }) {
  const s = useElapsed();
  const step = guided ? SURF_STEPS[Math.min(SURF_STEPS.length - 1, Math.floor(s / 36))] : "Notice where you feel it. Watch it rise. It always falls.";
  return (
    <div>
      <Wave running />
      <div className="mt-4" aria-live="polite">
        <Line big={ctx.big}>{step}</Line>
      </div>
      <DoneButton onDone={onDone} minSeconds={minSeconds} />
    </div>
  );
}

const BOX = ["Breathe in", "Hold", "Breathe out", "Hold"];
export function BoxBreathing({ ctx, onDone, minSeconds = 60 }: { ctx: SkillContext; onDone: () => void; minSeconds?: number }) {
  const s = useElapsed();
  const phase = Math.floor(s / 4) % 4;
  const count = 4 - (s % 4);
  return (
    <div className="flex flex-col items-center">
      <div
        className="flex h-48 w-48 items-center justify-center rounded-[28px] border-8 border-mist transition-transform duration-[4000ms] ease-linear"
        style={{ transform: phase === 0 ? "scale(1.1)" : phase === 2 ? "scale(0.8)" : undefined }}
        aria-hidden
      >
        <span className="font-display text-5xl">{count}</span>
      </div>
      <div className="mt-6" aria-live="polite">
        <Line big={ctx.big}>{BOX[phase]}</Line>
      </div>
      <DoneButton onDone={onDone} minSeconds={minSeconds} />
    </div>
  );
}

export function Delay({ ctx, onDone, minutes = 10 }: { ctx: SkillContext; onDone: () => void; minutes?: number }) {
  const [running, setRunning] = useState(false);
  const list = ctx.meta.distractions?.length ? ctx.meta.distractions : DISTRACTIONS.slice(0, 4);
  return (
    <div>
      <Line big={ctx.big}>No decisions for {minutes} minutes. Do something with your hands.</Line>
      <ul className="mt-4 grid grid-cols-2 gap-2">
        {list.map((x) => (
          <li key={x} className="rounded-[var(--radius-input)] bg-surface p-3 text-center font-semibold">
            {x}
          </li>
        ))}
      </ul>
      <div className="mt-6">
        <Countdown seconds={minutes * 60} running={running} onDone={onDone} />
      </div>
      {!running ? (
        <Button full className="mt-6" onClick={() => setRunning(true)}>
          Start {minutes} minutes
        </Button>
      ) : (
        <DoneButton onDone={onDone} minSeconds={60} label="It's passed" />
      )}
    </div>
  );
}

export function ValuesCard({ ctx, onDone }: { ctx: SkillContext; onDone: () => void }) {
  const values = ctx.meta.values?.ranked ?? (ctx.meta.valueCard ? [ctx.meta.valueCard] : []);
  const reasons = ctx.meta.reasons ?? [];
  return (
    <div>
      {ctx.locked ? (
        <Line big={ctx.big}>Think of the reason you started. Say it to yourself once.</Line>
      ) : (
        <>
          {values.length > 0 && <p className="font-display text-center text-3xl text-dawn-ink">{values.join(" · ")}</p>}
          <ul className="mt-4 space-y-3">
            {reasons.map((r) => (
              <li key={r}>
                <Line big={ctx.big}>{r}</Line>
              </li>
            ))}
          </ul>
          {!reasons.length && !values.length && <Line big={ctx.big}>Think of the reason you started. Say it to yourself once.</Line>}
        </>
      )}
      <DoneButton onDone={onDone} minSeconds={5} />
    </div>
  );
}

export function ChangeScene({ ctx, onDone }: { ctx: SkillContext; onDone: () => void }) {
  return (
    <div>
      <Line big={ctx.big}>Go somewhere public or outside. Take your keys, leave the phone if you can.</Line>
      <div className="mt-6 flex justify-center">
        <Ring seconds={300} size={160}>
          <span className="font-display text-xl">5 min</span>
        </Ring>
      </div>
      <DoneButton onDone={onDone} minSeconds={30} label="I'm out" />
    </div>
  );
}

export function ReachOut({ ctx, onDone }: { ctx: SkillContext; onDone: () => void }) {
  const c = ctx.meta.contact;
  return (
    <div>
      {c?.name ? (
        <>
          <Line big={ctx.big}>Message {c.name}. No details needed.</Line>
          <Card className="mt-4">
            <p>&ldquo;{c.template}&rdquo;</p>
          </Card>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <a
              href={`sms:${c.phone ?? ""}${c.phone ? "?" : "?"}&body=${encodeURIComponent(c.template)}`}
              className="pressable font-display flex min-h-14 items-center justify-center rounded-[var(--radius-btn)] bg-tide font-extrabold text-on-tide [--edge:var(--c-tide-edge)]"
            >
              Text
            </a>
            {c.phone ? (
              <a
                href={`tel:${c.phone}`}
                className="pressable font-display flex min-h-14 items-center justify-center rounded-[var(--radius-btn)] border-2 border-line bg-surface font-extrabold"
              >
                Call
              </a>
            ) : (
              <span />
            )}
          </div>
        </>
      ) : (
        <Line big={ctx.big}>Text or call someone you trust. &ldquo;Rough night, can you talk for 5 minutes?&rdquo; is enough.</Line>
      )}
      <DoneButton onDone={onDone} minSeconds={10} />
    </div>
  );
}

export function ThoughtCheck({ ctx, onDone }: { ctx: SkillContext; onDone: () => void }) {
  const list = ctx.locked ? [] : (ctx.meta.permission ?? []).filter((p) => p.answer);
  const blew = ctx.locked ? "" : ctx.meta.blewIt;
  return (
    <div>
      <Line big={ctx.big}>Is a thought giving you permission right now?</Line>
      <ul className="mt-4 space-y-3">
        {list.map((p) => (
          <li key={p.thought}>
            <Card>
              <p className="text-muted">&ldquo;{p.thought}&rdquo;</p>
              <p className="mt-1 font-semibold">{p.answer}</p>
            </Card>
          </li>
        ))}
        {blew && (
          <li>
            <Card>
              <p className="text-muted">&ldquo;I already blew it.&rdquo;</p>
              <p className="mt-1 font-semibold">{blew}</p>
            </Card>
          </li>
        )}
      </ul>
      {!list.length && !blew && <p className="mt-4 text-muted">Play it forward: not the next five minutes, but an hour from now, and tomorrow morning.</p>}
      <DoneButton onDone={onDone} minSeconds={10} />
    </div>
  );
}

export function SelfCompassion({ ctx, onDone }: { ctx: SkillContext; onDone: () => void }) {
  const script = !ctx.locked && ctx.meta.compassion?.length === 3 ? ctx.meta.compassion : COMPASSION_SCRIPT;
  const s = useElapsed();
  const shown = Math.min(script.length, 1 + Math.floor(s / 6));
  return (
    <div>
      <ul className="space-y-6">
        {script.slice(0, shown).map((l) => (
          <li key={l} className="anim-fade">
            <Line big={ctx.big}>{l}</Line>
          </li>
        ))}
      </ul>
      <DoneButton onDone={onDone} minSeconds={15} />
    </div>
  );
}

const SCAN = ["Feet and legs.", "Hips and belly.", "Chest and breath.", "Shoulders and arms.", "Jaw, face, and forehead.", "The whole body at once."];
export function BodyScan({ ctx, onDone }: { ctx: SkillContext; onDone: () => void }) {
  const s = useElapsed();
  const i = Math.min(SCAN.length - 1, Math.floor(s / 25));
  return (
    <div>
      <Wave running tone="mist" label={false} height={120} />
      <p className="text-center text-muted">Notice, without changing anything.</p>
      <div className="mt-4" aria-live="polite">
        <Line big={ctx.big}>{SCAN[i]}</Line>
      </div>
      <DoneButton onDone={onDone} minSeconds={60} />
    </div>
  );
}

export function Move({ ctx, onDone, seconds = 20 }: { ctx: SkillContext; onDone: () => void; seconds?: number }) {
  return (
    <div className="flex flex-col items-center">
      <Line big={ctx.big}>Stand up. Leave the room.</Line>
      <div className="mt-8">
        <Ring seconds={seconds} onDone={onDone} />
      </div>
      <p className="mt-6 text-center text-muted">20 squats or a brisk walk if you can.</p>
    </div>
  );
}

export function IfThen({ ctx, onDone, plan }: { ctx: SkillContext; onDone: () => void; plan: { ifText: string; thenText: string } | null }) {
  return (
    <div>
      {plan && !ctx.locked ? (
        <Line big={ctx.big}>
          If {plan.ifText}, then {plan.thenText}
        </Line>
      ) : (
        <Line big={ctx.big}>Do the first step of your plan now.</Line>
      )}
      <DoneButton onDone={onDone} minSeconds={5} />
    </div>
  );
}

export function SkillRunner({
  id,
  ctx,
  onDone,
  plan = null,
  practice = false,
}: {
  id: SkillId;
  ctx: SkillContext;
  onDone: () => void;
  plan?: { ifText: string; thenText: string } | null;
  practice?: boolean;
}) {
  switch (id) {
    case "urgeSurfing":
      return <UrgeSurfing ctx={ctx} onDone={onDone} minSeconds={practice ? 180 : 60} guided={practice} />;
    case "boxBreathing":
      return <BoxBreathing ctx={ctx} onDone={onDone} minSeconds={practice ? 120 : 60} />;
    case "delay":
      return <Delay ctx={ctx} onDone={onDone} />;
    case "valuesCard":
      return <ValuesCard ctx={ctx} onDone={onDone} />;
    case "ifThen":
      return <IfThen ctx={ctx} onDone={onDone} plan={plan} />;
    case "reachOut":
      return <ReachOut ctx={ctx} onDone={onDone} />;
    case "changeScene":
      return <ChangeScene ctx={ctx} onDone={onDone} />;
    case "thoughtCheck":
      return <ThoughtCheck ctx={ctx} onDone={onDone} />;
    case "selfCompassion":
      return <SelfCompassion ctx={ctx} onDone={onDone} />;
    case "bodyScan":
      return <BodyScan ctx={ctx} onDone={onDone} />;
    case "move":
      return <Move ctx={ctx} onDone={onDone} seconds={practice ? 60 : 20} />;
  }
}
