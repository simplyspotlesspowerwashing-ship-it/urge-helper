"use client";
/**
 * The check-in buddy: an automated character with pre-written lines (content/buddy.ts),
 * picked from on-device check-ins. It is labelled as automated everywhere it appears.
 */
import Link from "next/link";
import { useState } from "react";
import type { BuddyMood } from "@content/buddy";
import { buddySay } from "@/lib/buddy";
import { morningOn } from "@/lib/maintenance";
import { addDays, type DayKey } from "@/lib/appday";
import { ButtonLink, Button, Sheet } from "@/components/ui";
import { useAppData } from "@/components/shell";

/** A round drop of water with a wave crest. Eyes change with the mood. */
export function BuddyFace({ mood = "hi", size = 56, still }: { mood?: BuddyMood; size?: number; still?: boolean }) {
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden className={`shrink-0 overflow-visible ${still ? "" : mood === "cheer" ? "buddy-hop" : "buddy-bob"}`}>
      <circle cx="32" cy="35" r="26" fill="var(--c-tide)" />
      <path d="M12 26c6-10 14-14 22-12 6 1.5 9 6 7 10-1.5 3-6 3-7 0" fill="none" stroke="#fff" strokeOpacity="0.55" strokeWidth="3.2" strokeLinecap="round" />
      {mood === "cheer" ? (
        <>
          <path d="M20 38q4-5 8 0" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
          <path d="M36 38q4-5 8 0" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
        </>
      ) : mood === "calm" ? (
        <>
          <path d="M20 37h8" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
          <path d="M36 37h8" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
        </>
      ) : (
        <>
          <g className="buddy-blink">
            <circle cx="24" cy="36" r="3.4" fill="#fff" />
            <circle cx="40" cy="36" r="3.4" fill="#fff" />
          </g>
        </>
      )}
      <path d={mood === "calm" ? "M27 46q5 2 10 0" : "M26 45q6 5 12 0"} fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

/** What the buddy would say right now, from on-device data. */
function useBuddySay() {
  const { raw, d, now } = useAppData();
  const s = raw.settings;
  const grad = d.course?.graduatedDay ?? null;
  const slipDays = new Set<DayKey>([...raw.slips.map((x) => x.day), ...d.evenings.filter((e) => e.lapse).map((e) => e.day)]);
  return buddySay({
    today: d.today,
    hour: now.getHours(),
    morningOffered: !(grad && !morningOn(d.today, grad, s.maintenanceFrequency)),
    morningDone: !!d.morningToday,
    eveningDone: !!d.eveningToday,
    slipDays,
    rodeToday: raw.reviews.filter((r) => r.day === d.today && !r.practice && r.outcome === "win").length,
    streak: d.streak,
    away: d.away,
    slipLogged: raw.slips.some((x) => x.day === d.today),
    activeToday: d.activeDays.has(d.today),
    shieldCoveredYesterday: (raw.meta.shields?.used ?? []).includes(addDays(d.today, -1)),
  });
}

/**
 * The buddy as one of the dashboard's quick-action boxes. No card or pop-up pushes it at you:
 * a dot shows when it has something for you to do, and a tap opens today's line.
 */
export function BuddyTile() {
  const { raw } = useAppData();
  const [open, setOpen] = useState(false);
  const say = useBuddySay();
  if (!raw.settings.buddy) return null;
  const name = raw.settings.buddyName.trim() || "Tide";
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="group flex flex-col items-center gap-1.5 py-1 text-center" data-buddy={say.situation} aria-label={`${name}, your check-in buddy${say.action ? ", has a nudge for you" : ""}`}>
        <span
          className="pressable relative flex h-14 w-14 items-center justify-center rounded-2xl group-active:translate-y-[3px]"
          style={{ background: "var(--c-tide-soft)", ["--edge" as string]: "color-mix(in oklab, var(--c-tide) 45%, var(--c-tide-soft))" }}
        >
          <BuddyFace mood={say.mood} size={44} still />
          {say.action && <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full border-2 border-bg bg-ember" aria-hidden />}
        </span>
        <span className="text-[0.8125rem] font-bold leading-tight">{name}</span>
      </button>
      <Sheet open={open} onClose={() => setOpen(false)} title={name}>
        <div className="flex items-start gap-3" data-buddy-sheet={say.situation}>
          <BuddyFace mood={say.mood} size={64} />
          <div className="min-w-0 flex-1 rounded-2xl rounded-tl-md border-2 border-line bg-surface px-4 py-3">
            <p className="text-[1.0625rem] leading-snug">{say.text}</p>
          </div>
        </div>
        {say.action && (
          <ButtonLink href={say.action.href} full className="mt-4">
            {say.action.label}
          </ButtonLink>
        )}
        <p className="mt-4 text-[0.875rem] text-muted">
          {name} is automated. Its messages are pre-written and chosen from your check-ins on this device; nothing is sent anywhere. Rename it or turn it off in{" "}
          <Link href="/settings#reminders" className="font-semibold text-tide-ink underline underline-offset-4">
            Settings
          </Link>
          .
        </p>
      </Sheet>
    </>
  );
}

/** The buddy and one line, for end screens. */
export function BuddyLine({ mood, text }: { mood: BuddyMood; text: string }) {
  const { raw } = useAppData();
  if (!raw.settings.buddy) return null;
  const name = raw.settings.buddyName.trim() || "Tide";
  return (
    <div className="flex items-end justify-center gap-3 text-left" data-buddy-line>
      <BuddyFace mood={mood} size={64} />
      <div className="relative mb-2 min-w-0 rounded-2xl rounded-bl-md border-2 border-line bg-surface px-4 py-2.5">
        <p className="text-[0.75rem] font-bold text-muted">
          {name} · automated
        </p>
        <p className="font-semibold leading-snug">{text}</p>
      </div>
    </div>
  );
}

/** Whether the buddy is on and introduced (for places that show only the face). */
export function useBuddyOn(): boolean {
  const { raw } = useAppData();
  return !!raw.settings.buddy;
}
