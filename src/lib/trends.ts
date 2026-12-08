/**
 * Urge trend and personal insights. SPEC.md "Exact data rules".
 */
import { addDays, diffDays, isWeekend, type DayKey } from "./appday";
import type { EveningCheckin, MorningCheckin } from "./types";

export type Trend = "down" | "up" | "flat" | null;

/** Average strongest-urge rating, last 7 days vs the 7 before. Needs 4+ logs in each window and a 1.0 change. */
export function urgeTrend(evenings: Pick<EveningCheckin, "day" | "strongest">[], today: DayKey): Trend {
  const recent: number[] = [];
  const prior: number[] = [];
  for (const e of evenings) {
    if (e.strongest == null) continue;
    const age = diffDays(e.day, today);
    if (age >= 0 && age < 7) recent.push(e.strongest);
    else if (age >= 7 && age < 14) prior.push(e.strongest);
  }
  if (recent.length < 4 || prior.length < 4) return null;
  const avg = (a: number[]) => a.reduce((s, x) => s + x, 0) / a.length;
  const delta = avg(recent) - avg(prior);
  if (delta <= -1.0) return "down";
  if (delta >= 1.0) return "up";
  return "flat";
}

export interface Insight {
  id: string;
  text: string;
  a: number;
  b: number;
}

interface DayRow {
  day: DayKey;
  strongest: number | null;
  lapse: boolean;
  sleep?: MorningCheckin["sleep"];
  mood?: number;
}

const avg = (a: number[]) => a.reduce((s, x) => s + x, 0) / a.length;
const fmt = (n: number) => (Math.round(n * 10) / 10).toString();

/**
 * Personal insight card: 14+ days of logs, 5+ days in each group, and a difference of
 * 1.5+ points in urge strength or 30+ percentage points in lapse rate.
 */
export function findInsight(mornings: MorningCheckin[], evenings: EveningCheckin[]): Insight | null {
  const byDay = new Map<DayKey, DayRow>();
  for (const e of evenings) byDay.set(e.day, { day: e.day, strongest: e.urges === "0" ? 0 : e.strongest, lapse: e.lapse });
  for (const m of mornings) {
    const row = byDay.get(m.day);
    if (row) Object.assign(row, { sleep: m.sleep, mood: m.mood });
  }
  const rows = [...byDay.values()];
  if (rows.length < 14) return null;

  type Split = { id: string; a: (r: DayRow) => boolean; b: (r: DayRow) => boolean; urge: string; lapse: string };
  const splits: Split[] = [
    {
      id: "sleep",
      a: (r) => r.sleep === "6to8" || r.sleep === "over8",
      b: (r) => r.sleep === "under6",
      urge: "Your urges were weaker on days after 6 or more hours of sleep",
      lapse: "Slips were less common on days after 6 or more hours of sleep",
    },
    {
      id: "mood",
      a: (r) => (r.mood ?? 0) >= 4,
      b: (r) => r.mood != null && r.mood <= 2,
      urge: "Your urges were weaker on days you started in a good mood",
      lapse: "Slips were less common on days you started in a good mood",
    },
    {
      id: "weekday",
      a: (r) => !isWeekend(r.day),
      b: (r) => isWeekend(r.day),
      urge: "Your urges were weaker on weekdays than on weekends",
      lapse: "Slips were less common on weekdays than on weekends",
    },
  ];

  for (const s of splits) {
    for (const [first, second, flip] of [
      [s.a, s.b, false],
      [s.b, s.a, true],
    ] as const) {
      const ga = rows.filter(first);
      const gb = rows.filter(second);
      if (ga.length < 5 || gb.length < 5) continue;
      const ua = ga.filter((r) => r.strongest != null).map((r) => r.strongest as number);
      const ub = gb.filter((r) => r.strongest != null).map((r) => r.strongest as number);
      if (ua.length >= 5 && ub.length >= 5 && avg(ub) - avg(ua) >= 1.5) {
        return {
          id: `${s.id}-urge${flip ? "-flip" : ""}`,
          text: flip ? flipText(s.urge) : `${s.urge}: ${fmt(avg(ua))} vs ${fmt(avg(ub))} on average, out of 10.`,
          a: avg(ua),
          b: avg(ub),
        };
      }
      const la = ga.filter((r) => r.lapse).length / ga.length;
      const lb = gb.filter((r) => r.lapse).length / gb.length;
      if (lb - la >= 0.3) {
        return {
          id: `${s.id}-lapse${flip ? "-flip" : ""}`,
          text: flip ? flipText(s.lapse) : `${s.lapse}: ${Math.round(la * 100)}% of days vs ${Math.round(lb * 100)}%.`,
          a: la,
          b: lb,
        };
      }
    }
  }
  return null;
}

function flipText(t: string): string {
  // The reverse pattern is real data too, but worded plainly as a pattern.
  return `${t.replace("weaker", "stronger").replace("less common", "more common")}, in your own logs. Worth watching.`;
}

/** Insight cards appear at most once a week. */
export function insightDue(lastShownDay: DayKey | null, today: DayKey): boolean {
  return !lastShownDay || diffDays(lastShownDay, today) >= 7;
}

export function windowDays(today: DayKey, n: number): DayKey[] {
  return Array.from({ length: n }, (_, i) => addDays(today, -i));
}
