/** The numbers shown at the top of a weekly review. */
import { addDays, diffDays, type DayKey } from "./appday";
import type { Raw } from "./derive";
import { skill } from "./skills";
import type { SkillId } from "./types";

export interface WeekNumbers {
  checkins: number;
  urges: number;
  avgStrength: number | null;
  lapses: number;
  bestSkill: string | null;
}

const URGE_COUNT: Record<string, number> = { "0": 0, "1-2": 1.5, "3+": 3 };

/** The 7 app days ending today. Urge count is estimated from evening answers plus logged reviews. */
export function weekNumbers(raw: Pick<Raw, "checkins" | "reviews" | "skillUses">, today: DayKey): WeekNumbers {
  const from = addDays(today, -6);
  const inWeek = (d: DayKey) => diffDays(from, d) >= 0 && diffDays(d, today) >= 0;
  const checkins = raw.checkins.filter((c) => (c.kind === "morning" || c.kind === "evening") && inWeek(c.day));
  const evenings = checkins.filter((c) => c.kind === "evening");
  const reviews = raw.reviews.filter((r) => !r.practice && inWeek(r.day));
  const fromEvenings = evenings.reduce((s, e) => s + (e.kind === "evening" ? (URGE_COUNT[e.urges] ?? 0) : 0), 0);
  const urges = Math.max(Math.round(fromEvenings), reviews.length);
  const strengths = [
    ...evenings.map((e) => (e.kind === "evening" ? e.strongest : null)),
    ...reviews.map((r) => r.rating1),
  ].filter((x): x is number => x != null);
  const lapses = new Set(evenings.filter((e) => e.kind === "evening" && e.lapse).map((e) => e.day)).size;
  const wins = new Map<SkillId, number>();
  for (const u of raw.skillUses) if (u.context === "review" && u.success && inWeek(u.day)) wins.set(u.skill, (wins.get(u.skill) ?? 0) + 1);
  const best = [...wins.entries()].sort((a, b) => b[1] - a[1])[0];
  return {
    checkins: checkins.length,
    urges,
    avgStrength: strengths.length ? Math.round((strengths.reduce((a, b) => a + b, 0) / strengths.length) * 10) / 10 : null,
    lapses,
    bestSkill: best ? skill(best[0]).name : null,
  };
}
