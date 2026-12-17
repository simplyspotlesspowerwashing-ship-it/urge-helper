// Writes public/reminders/checkin-HHMM.ics: one daily calendar reminder per half hour that opens the
// check-in (src/components/calendar-reminder.tsx links to them). Floating local time, so the reminder
// rings at that clock time wherever the phone is. Run: node scripts/gen-reminders.mjs
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const URL = "https://urgehelper.com/app/checkin/";
const dir = join(import.meta.dirname, "../public/reminders");
mkdirSync(dir, { recursive: true });
for (let m = 0; m < 24 * 60; m += 30) {
  const hhmm = `${String(Math.floor(m / 60)).padStart(2, "0")}${String(m % 60).padStart(2, "0")}`;
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Helper//Daily check-in//EN",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:daily-checkin-${hhmm}@urgehelper.com`,
    "DTSTAMP:20261217T000000Z",
    `DTSTART:20261201T${hhmm}00`,
    "DURATION:PT5M",
    "RRULE:FREQ=DAILY",
    "SUMMARY:Daily check-in",
    `URL:${URL}`,
    `DESCRIPTION:Open your check-in: ${URL}`,
    "TRANSP:TRANSPARENT",
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    "DESCRIPTION:Daily check-in",
    "TRIGGER:PT0M",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
  writeFileSync(join(dir, `checkin-${hhmm}.ics`), ics);
}
console.log("Wrote 48 reminders to public/reminders");
