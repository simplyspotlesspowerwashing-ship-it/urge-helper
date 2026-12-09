/**
 * App day: runs from 4:00 a.m. to 3:59 a.m. local time (SPEC.md "Exact data rules").
 * Days are stored as "YYYY-MM-DD" keys so arithmetic never depends on time zones or DST.
 */
export const DAY_START_HOUR = 4;

export type DayKey = string;

const pad = (n: number) => String(n).padStart(2, "0");

export function appDay(date: Date = new Date()): DayKey {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate(), date.getHours(), date.getMinutes());
  if (d.getHours() < DAY_START_HOUR) d.setDate(d.getDate() - 1);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function toUTC(key: DayKey): number {
  const [y, m, d] = key.split("-").map(Number);
  return Date.UTC(y, m - 1, d);
}

function fromUTC(ms: number): DayKey {
  const d = new Date(ms);
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
}

export function addDays(key: DayKey, n: number): DayKey {
  return fromUTC(toUTC(key) + n * 86400000);
}

/** Whole days from a to b (b - a). */
export function diffDays(a: DayKey, b: DayKey): number {
  return Math.round((toUTC(b) - toUTC(a)) / 86400000);
}

/** 0 = Sunday ... 6 = Saturday */
export function weekday(key: DayKey): number {
  return new Date(toUTC(key)).getUTCDay();
}

export function isWeekend(key: DayKey): boolean {
  const w = weekday(key);
  return w === 0 || w === 6;
}

/** The next Monday strictly after the given day. */
export function nextMonday(key: DayKey): DayKey {
  const w = weekday(key);
  const delta = ((8 - w) % 7) || 7;
  return addDays(key, delta);
}

/** Inclusive range of day keys. */
export function dayRange(from: DayKey, to: DayKey): DayKey[] {
  const n = diffDays(from, to);
  const out: DayKey[] = [];
  for (let i = 0; i <= n; i++) out.push(addDays(from, i));
  return out;
}

/** Local Date for a day key at a given "HH:MM". Times before 4:00 belong to the next calendar date. */
export function dateAt(key: DayKey, hhmm: string): Date {
  const [y, m, d] = key.split("-").map(Number);
  const [hh, mm] = hhmm.split(":").map(Number);
  const date = new Date(y, m - 1, d, hh, mm, 0, 0);
  if (hh < DAY_START_HOUR) date.setDate(date.getDate() + 1);
  return date;
}

export function minutesOf(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

export function formatDay(key: DayKey, opts: Intl.DateTimeFormatOptions = { weekday: "short", month: "short", day: "numeric" }): string {
  return new Date(toUTC(key)).toLocaleDateString(undefined, { ...opts, timeZone: "UTC" });
}

/** "21:30" → "9:30 PM". */
export function clock(t: string): string {
  const [h, m] = t.split(":").map(Number);
  if (Number.isNaN(h)) return t;
  return `${((h + 11) % 12) + 1}:${String(m || 0).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
}
