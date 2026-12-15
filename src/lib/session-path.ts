/**
 * Which steps a session runs, in what order (pure, unit-tested). Ported from the first
 * Urge Helper site. What set the urge off picks the two middle steps. A strong urge (6+)
 * leaves little room for reflection, and distraction works better at high intensity, so it
 * gets a blocker step, one more distraction and a silent hold, and the reflective steps move
 * later (Sheppes et al. 2011, 2014).
 */
import { STEP_INFO, TRIGGERS, type StepId, type TriggerKey } from "@content/session";

export const HIGH = 6;

export interface Step {
  id: StepId;
  label: string;
  est: string;
}

const step = (id: StepId): Step => ({ id, ...STEP_INFO[id] });

export function buildSteps(trigger: TriggerKey | null, start: number | null, blocked: boolean): Step[] {
  const tr = TRIGGERS.find((t) => t.k === trigger) ?? TRIGGERS[TRIGGERS.length - 1];
  const hi = (start ?? 0) >= HIGH;
  const ids: StepId[] = hi
    ? ["rate", "away", "lock", "why", "move", ...tr.hi, "hold", "surf", "forward", "meaning", "journal", "plan"]
    : ["rate", "away", "why", "move", ...tr.path, "forward", "surf", "meaning", "journal", ...(blocked ? [] : (["lock"] as StepId[])), "plan"];
  const out = ids.map(step);
  if (hi) out.find((s) => s.id === "move")!.est = "3 min";
  return out;
}

/** Still strong at the end: first a walk and blocks, then picture, dot and surf, inserted before the plan. */
export const EXTRA: StepId[][] = [
  ["walk", "blocks"],
  ["picture", "dot", "surf"],
];

export function extend(steps: Step[], round: number): { steps: Step[]; at: number } {
  const at = steps.findIndex((s) => s.id === "plan");
  const ids = EXTRA[Math.min(round, EXTRA.length - 1)];
  const next = [...steps];
  next.splice(at, 0, ...ids.map(step));
  return { steps: next, at };
}

export const stepOf = step;

/** "I'm OK now" shows from the move step on, except on the plan. */
export function canEndEarly(steps: Step[], idx: number): boolean {
  const cur = steps[idx];
  return !!cur && idx >= steps.findIndex((s) => s.id === "move") && cur.id !== "plan";
}
