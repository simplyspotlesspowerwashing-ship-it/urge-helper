"use client";
import { useId, useState } from "react";
import { CalendarPlus } from "@phosphor-icons/react/dist/ssr";
import { Card } from "@/components/ui";
import { withBase } from "@/lib/base";
import { useClientValue } from "@/lib/hooks";
import { clock12, googleLink, icsPath, nearestSlot, SLOTS } from "@/lib/reminder-calendar";

const btn =
  "font-display pressable mb-1 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-[var(--radius-btn)] px-4 text-center text-[1.0625rem] font-extrabold select-none";

/**
 * Adds a daily "Daily check-in" event to the phone's calendar that opens /app/checkin. Until the
 * app sends reminders itself, this is how someone gets reminded every day. The event's title is
 * neutral; its link shows urgehelper.com.
 */
export function CalendarReminder({ defaultTime }: { defaultTime: string }) {
  const id = useId();
  const [slot, setSlot] = useState(() => nearestSlot(defaultTime));
  // Built on the phone: its own address, date and time zone.
  const google = useClientValue(
    () => googleLink(slot, `${location.origin}${withBase("/app/checkin/")}`, new Date(), Intl.DateTimeFormat().resolvedOptions().timeZone),
    "https://calendar.google.com/calendar/render",
  );
  return (
    <div data-calendar-reminder>
      <Card tint="mist" className="text-left">
        <p className="font-display flex items-center gap-2 text-[1.25rem] leading-snug">
          <CalendarPlus size={24} weight="bold" aria-hidden /> A daily reminder
        </p>
        <p className="mt-1 text-[0.9375rem]">
          Add a &ldquo;Daily check-in&rdquo; to your phone&rsquo;s calendar. It rings every day and opens your check-in. The title says nothing else; its link shows urgehelper.com.
        </p>
        <div className="mt-3 flex min-h-12 items-center justify-between gap-4">
          <label htmlFor={id} className="font-semibold">
            Every day at
          </label>
          <select
            id={id}
            value={slot}
            onChange={(e) => setSlot(e.target.value)}
            className="min-h-12 rounded-[var(--radius-input)] border-2 border-line bg-surface px-3 text-text"
          >
            {SLOTS.map((s) => (
              <option key={s} value={s}>
                {clock12(s)}
              </option>
            ))}
          </select>
        </div>
        <div className="mt-3 grid gap-2">
          <a data-calendar-ics href={withBase(icsPath(slot))} className={`${btn} border-2 border-line bg-surface text-text [--edge:var(--c-line)]`}>
            iPhone or Outlook calendar
          </a>
          <a data-calendar-google href={google} target="_blank" rel="noopener noreferrer" className={`${btn} border-2 border-line bg-surface text-text [--edge:var(--c-line)]`}>
            Google Calendar
          </a>
        </div>
      </Card>
    </div>
  );
}
