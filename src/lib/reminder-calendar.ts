/** Daily check-in reminder in the phone's own calendar (no server). See scripts/gen-reminders.mjs. */

/** Half-hour slots, "00:00" to "23:30". The .ics files exist for exactly these. */
export const SLOTS = Array.from({ length: 48 }, (_, i) => `${String(Math.floor(i / 2)).padStart(2, "0")}:${i % 2 ? "30" : "00"}`);

/** Rounds "21:40" to the nearest half hour, "21:30". */
export function nearestSlot(hhmm: string): string {
  const [h, m] = hhmm.split(":").map(Number);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return "21:30";
  const total = (Math.round((h * 60 + m) / 30) * 30) % (24 * 60);
  return SLOTS[total / 30];
}

export function icsPath(slot: string): string {
  return `/reminders/checkin-${slot.replace(":", "")}.ics`;
}

const pad = (n: number) => String(n).padStart(2, "0");
const stamp = (d: Date) => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(d.getMinutes())}00`;

/** Google Calendar's "add event" link: daily at slot, starting at its next occurrence, in the phone's time zone. */
export function googleLink(slot: string, url: string, now: Date, timeZone: string): string {
  const [h, m] = slot.split(":").map(Number);
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate(), h, m);
  if (start <= now) start.setDate(start.getDate() + 1);
  const end = new Date(start.getTime() + 5 * 60_000);
  const q = new URLSearchParams({
    action: "TEMPLATE",
    text: "Daily check-in",
    details: `Open your check-in: ${url}`,
    dates: `${stamp(start)}/${stamp(end)}`,
    recur: "RRULE:FREQ=DAILY",
    ctz: timeZone,
  });
  return `https://calendar.google.com/calendar/render?${q}`;
}

export function clock12(slot: string): string {
  const [h, m] = slot.split(":").map(Number);
  return `${h % 12 || 12}:${pad(m)} ${h < 12 ? "AM" : "PM"}`;
}
