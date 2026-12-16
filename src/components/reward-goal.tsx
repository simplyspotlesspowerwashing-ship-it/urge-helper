"use client";
/**
 * "Your reward": something real the user picks, unlocked by light earned from here on.
 * Light comes from actions the app can see (light.ts), so the reward follows real practice.
 */
import { useState } from "react";
import { LIGHT } from "@content/program";
import { setMeta, updateMeta } from "@/lib/db";
import { EARN, REWARD_IDEAS, REWARD_TARGETS, rewardProgress, type RewardGoal as Goal } from "@/lib/light";
import { Button, Card, TextInput, Tiles } from "@/components/ui";
import { syncPartner } from "@/lib/partner-client";

const HOW = [
  `Finish a lesson day: ${LIGHT.session}, plus ${LIGHT.correct} for each right answer`,
  `Do yesterday's mission in real life: ${LIGHT.mission}`,
  ...Object.values(EARN).map((e) => `${e.label}: ${e.light}${e.cap > 1 ? `, up to ${e.cap} a day` : ", once a day"}`),
];

export function RewardGoal({ goal, total }: { goal: Goal | undefined; total: number }) {
  const [editing, setEditing] = useState(false);
  const [what, setWhat] = useState("");
  const [target, setTarget] = useState<number | null>(null);

  if (!goal || editing) {
    return (
      <Card className="mt-4" tint="dawn">
        <div data-reward-setup>
          <h2 className="font-semibold">{goal?.reachedAt ? "Pick your next reward" : "Set yourself a reward"}</h2>
          <p className="mt-1 text-[0.9375rem]">
            Pick something real you&rsquo;ll get yourself when you&rsquo;ve earned it. Light comes from things you actually do: check-ins on time, urges you got through, missions done. Clean days don&rsquo;t count for or against it, so being honest never costs you.
          </p>
          <ul className="mt-3 space-y-1 text-[0.9375rem]">
            {REWARD_IDEAS.map((r) => (
              <li key={r.kind}>
                <span className="font-semibold">{r.kind}:</span> <span className="text-muted">{r.eg}</span>
              </li>
            ))}
          </ul>
          <div className="mt-4">
            <TextInput label="Your reward" value={what} onChange={setWhat} maxLength={80} placeholder="e.g. new running shoes" />
          </div>
          <Tiles label="How much light" options={REWARD_TARGETS.map((t) => t.light)} value={target} onChange={setTarget} render={(v) => `${v} light · ${REWARD_TARGETS.find((t) => t.light === v)!.about}`} />
          <div className="mt-4 flex gap-3">
            <Button
              disabled={!what.trim() || !target}
              onClick={async () => {
                const past = goal?.reachedAt ? [...(goal.past ?? []), { what: goal.what, target: goal.target, reachedAt: goal.reachedAt }] : goal?.past;
                await setMeta("reward", { what: what.trim(), target: target!, from: total, setAt: new Date().toISOString(), ...(past?.length ? { past } : {}) });
                setEditing(false);
                setWhat("");
                setTarget(null);
              }}
            >
              Set it
            </Button>
            {goal && (
              <Button tone="secondary" onClick={() => setEditing(false)}>
                Cancel
              </Button>
            )}
          </div>
        </div>
      </Card>
    );
  }

  const p = rewardProgress(goal, total);
  const reached = p.reached || !!goal.reachedAt;
  return (
    <Card className="mt-4" tint={reached ? "dawn" : undefined}>
      <div data-reward>
        <p className="text-[0.8125rem] font-semibold tracking-wide text-muted uppercase">Your reward</p>
        <h2 className="font-display mt-1 text-[1.375rem] leading-snug">{goal.what}</h2>
        <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-surface-2" role="progressbar" aria-label="Light toward your reward" aria-valuemin={0} aria-valuemax={goal.target} aria-valuenow={p.have}>
          <div className="h-full rounded-full bg-dawn transition-[width] duration-700" style={{ width: `${p.pct}%` }} />
        </div>
        <p className="mt-2 text-[0.9375rem]">
          {reached ? (
            <span className="font-semibold">You earned it. Go get it: it stands for real practice, done in real life.</span>
          ) : (
            <>
              <span className="font-semibold">{p.have}</span> of {goal.target} light
            </>
          )}
        </p>
        {reached ? (
          <Button
            className="mt-4"
            onClick={async () => {
              if (!goal.reachedAt) {
                await updateMeta("reward", (g) => (g ? { ...g, reachedAt: new Date().toISOString() } : g!));
                void syncPartner({ kind: "reward", what: goal.what });
              }
              setEditing(true);
            }}
          >
            Got it. Set the next one
          </Button>
        ) : (
          <details className="mt-3 text-[0.9375rem]">
            <summary className="min-h-11 cursor-pointer py-2 font-semibold text-tide-ink">How light is earned</summary>
            <ul className="list-disc space-y-1 pl-5 text-muted">
              {HOW.map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ul>
            <button type="button" className="mt-2 min-h-11 font-semibold text-tide-ink" onClick={() => setEditing(true)}>
              Change the reward
            </button>
          </details>
        )}
        {!!goal.past?.length && <p className="mt-3 text-[0.875rem] text-muted">Earned so far: {goal.past.map((x) => x.what).join(", ")}.</p>}
      </div>
    </Card>
  );
}
