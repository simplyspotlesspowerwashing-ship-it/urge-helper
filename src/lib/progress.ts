/** Numbers for the Progress tab. */
import { addDays, diffDays, type DayKey } from "./appday";
import type { Raw } from "./derive";

export interface WeekPoint {
  start: DayKey;
  urge: number | null;
  lapses: number;
  practiceDays: number;
}

/** The last `weeks` 7-day windows ending today, oldest first. */
export function weeklySeries(raw: Pick<Raw, "checkins" | "reviews" | "slips">, activeDays: Set<DayKey>, today: DayKey, weeks = 8): WeekPoint[] {
  const out: WeekPoint[] = [];
  for (let w = weeks - 1; w >= 0; w--) {
    const end = addDays(today, -7 * w);
    const start = addDays(end, -6);
    const inW = (d: DayKey) => diffDays(start, d) >= 0 && diffDays(d, end) >= 0;
    const vals: number[] = [];
    const lapseDays = new Set<DayKey>();
    for (const c of raw.checkins) {
      if (!inW(c.day)) continue;
      if (c.kind === "evening") {
        if (c.strongest != null) vals.push(c.strongest);
        if (c.lapse) lapseDays.add(c.day);
      } else if (c.kind === "weekly" && c.strongest != null) vals.push(c.strongest);
    }
    for (const r of raw.reviews) if (!r.practice && inW(r.day) && r.rating1 != null) vals.push(r.rating1);
    for (const s of raw.slips) if (inW(s.day)) lapseDays.add(s.day);
    let practice = 0;
    for (let i = 0; i < 7; i++) if (activeDays.has(addDays(start, i))) practice++;
    out.push({ start, urge: vals.length ? Math.round((vals.reduce((a, b) => a + b, 0) / vals.length) * 10) / 10 : null, lapses: lapseDays.size, practiceDays: practice });
  }
  return out;
}

export const HEAT_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;
export const HEAT_TIMES = ["Morning", "Afternoon", "Evening", "Late night"] as const;

function bucket(h: number): number {
  if (h >= 4 && h < 12) return 0;
  if (h >= 12 && h < 17) return 1;
  if (h >= 17 && h < 22) return 2;
  return 3;
}

/** Urges (real reviews) and slips by weekday and time of day, in local time. [day][time]. */
export function riskHeatmap(raw: Pick<Raw, "reviews" | "slips">): number[][] {
  const grid = HEAT_DAYS.map(() => HEAT_TIMES.map(() => 0));
  const add = (iso: string) => {
    const d = new Date(iso);
    if (isNaN(d.getTime())) return;
    // Late-night hours before 4 a.m. belong to the previous app day.
    const shifted = new Date(d.getTime() - (d.getHours() < 4 ? 86400000 : 0));
    grid[(shifted.getDay() + 6) % 7][bucket(d.getHours())]++;
  };
  for (const r of raw.reviews) if (!r.practice) add(r.at);
  for (const s of raw.slips) add(s.at);
  return grid;
}
