/**
 * Skills, unlocks, and urge review skill ranking.
 * SPEC.md "Skills library", "Urge review tool: How it adapts", and "Exact data rules: Skill success".
 */
import { SKILL_ROWS } from "@content/course";
import type { ModuleNumber } from "@content/types";
import type { CourseState, SkillId, SkillUse } from "./types";

export interface SkillDef {
  id: SkillId;
  name: string;
  what: string;
  length: string;
  unlocks: string;
  evidence: string;
  /** Unlock rule: "day1", a module that must be reached, or maintenance. */
  unlock: { type: "day1" } | { type: "module"; module: ModuleNumber; session: number } | { type: "maintenance" };
  /** Can be the review tool's main skill step (Move, values, and plan have their own steps). */
  reviewable: boolean;
}

const IDS: SkillId[] = [
  "move",
  "boxBreathing",
  "delay",
  "valuesCard",
  "ifThen",
  "reachOut",
  "changeScene",
  "thoughtCheck",
  "selfCompassion",
  "bodyScan",
];

/** The session that teaches each skill. */
const UNLOCKS: Record<SkillId, SkillDef["unlock"]> = {
  move: { type: "day1" },
  boxBreathing: { type: "day1" },
  delay: { type: "module", module: 4, session: 2 },
  valuesCard: { type: "module", module: 1, session: 3 },
  ifThen: { type: "module", module: 3, session: 5 },
  reachOut: { type: "module", module: 4, session: 4 },
  changeScene: { type: "module", module: 3, session: 2 },
  thoughtCheck: { type: "module", module: 5, session: 1 },
  selfCompassion: { type: "module", module: 5, session: 3 },
  bodyScan: { type: "maintenance" },
};

const NOT_REVIEWABLE: SkillId[] = ["move", "valuesCard", "ifThen"];

export const SKILLS: SkillDef[] = IDS.map((id, i) => {
  const row = SKILL_ROWS[i];
  return {
    id,
    name: row.name,
    what: row.what,
    length: row.length,
    unlocks: row.unlocks,
    evidence: row.evidence,
    unlock: UNLOCKS[id],
    reviewable: !NOT_REVIEWABLE.includes(id),
  };
});

/** Saved data can hold ids of skills that were since removed (urge surfing). */
export function isSkill(id: unknown): id is SkillId {
  return typeof id === "string" && (IDS as string[]).includes(id);
}

export function skill(id: SkillId): SkillDef {
  const s = SKILLS.find((x) => x.id === id);
  if (!s) throw new Error(`Unknown skill ${id}`);
  return s;
}

/** Default order before there's data: changing the scene first (SPEC.md review step 3). */
export const DEFAULT_ORDER: SkillId[] = [
  "changeScene",
  "delay",
  "boxBreathing",
  "reachOut",
  "thoughtCheck",
  "selfCompassion",
  "bodyScan",
];

export function isUnlocked(id: SkillId, course: CourseState | null, completedSessions: Set<string>): boolean {
  const u = UNLOCKS[id];
  if (u.type === "day1") return true;
  if (u.type === "maintenance") return !!course?.graduatedDay;
  return completedSessions.has(`${u.module}.${u.session}`);
}

/** Sessions done, as "module.session" keys, from course state. */
export function completedSessionKeys(course: CourseState | null): Set<string> {
  const out = new Set<string>();
  if (!course) return out;
  for (const u of course.units) {
    if (u.kind === "session" && course.completed[u.id]) for (const s of u.sessions ?? []) out.add(`${u.module}.${s}`);
  }
  return out;
}

/** Skill success: second rating 3 or below, or dropped 3+ points. */
export function isSuccess(r1: number | null, r2: number | null): boolean {
  if (r2 == null) return false;
  if (r2 <= 3) return true;
  return r1 != null && r1 - r2 >= 3;
}

export interface SkillStats {
  uses: number;
  successes: number;
  /** (successes + 1) / (uses + 2) */
  score: number;
  practices: number;
}

export function skillStats(uses: SkillUse[]): Record<SkillId, SkillStats> {
  const out = {} as Record<SkillId, SkillStats>;
  for (const id of IDS) out[id] = { uses: 0, successes: 0, score: 0.5, practices: 0 };
  for (const u of uses) {
    const s = out[u.skill];
    if (!s) continue;
    if (u.context === "review" && u.success !== null) {
      s.uses++;
      if (u.success) s.successes++;
    } else {
      s.practices++;
    }
  }
  for (const id of IDS) out[id].score = (out[id].successes + 1) / (out[id].uses + 2);
  return out;
}

/** Joins the review rotation once practiced at least twice (in practice, a session, or a real review). */
export function inRotation(id: SkillId, stats: SkillStats, unlocked: boolean): boolean {
  if (!unlocked) return false;
  return stats.practices + stats.uses >= 2;
}

/**
 * Ranked skills for the review tool. Ranking by score starts after 3 uses; before that a skill
 * keeps its place in the starting order. Changing the scene is always available as the default.
 */
export function rankSkills(opts: {
  stats: Record<SkillId, SkillStats>;
  unlocked: (id: SkillId) => boolean;
  startingOrder: SkillId[];
  manual: SkillId[] | null;
  hidden: SkillId[];
}): SkillId[] {
  const manual = opts.manual?.filter(isSkill) ?? null;
  const start = opts.startingOrder.filter(isSkill);
  const base = manual && manual.length ? manual : start.length ? start : DEFAULT_ORDER;
  const order = [...base, ...DEFAULT_ORDER.filter((x) => !base.includes(x))].filter(
    (id) => skill(id).reviewable && !opts.hidden.includes(id),
  );
  const eligible = order.filter((id) => inRotation(id, opts.stats[id], opts.unlocked(id)));
  if (manual && manual.length) {
    return withDefault(eligible);
  }
  const ranked = eligible.filter((id) => opts.stats[id].uses >= 3).sort((a, b) => opts.stats[b].score - opts.stats[a].score);
  const unranked = eligible.filter((id) => opts.stats[id].uses < 3);
  // Ranked skills that beat the neutral prior go first; the rest keep their starting order.
  const strong = ranked.filter((id) => opts.stats[id].score >= 0.5);
  const weak = ranked.filter((id) => opts.stats[id].score < 0.5);
  return withDefault([...strong, ...unranked, ...weak]);
}

function withDefault(list: SkillId[]): SkillId[] {
  return list.length ? list : ["changeScene"];
}

/** 1 in 5 reviews uses the second-ranked skill so rankings stay current. */
export function pickReviewSkills(ranked: SkillId[], reviewCount: number): [SkillId, SkillId | null] {
  const first = ranked[0];
  const second = ranked[1] ?? null;
  if (second && reviewCount % 5 === 4) return [second, first];
  return [first, second ?? (first === "changeScene" ? "delay" : "changeScene")];
}

/** Skills you sit still for: these practices show a photo band (src/components/photo-backdrop.tsx). */
export const CALM_SKILLS: ReadonlySet<SkillId> = new Set<SkillId>(["boxBreathing", "bodyScan", "selfCompassion", "valuesCard"]);
