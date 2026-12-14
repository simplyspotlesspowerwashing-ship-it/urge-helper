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
import { patchSettings, setMeta } from "@/lib/db";
import type { DayKey } from "@/lib/appday";
import { ButtonLink, Button } from "@/components/ui";
import { useAppData } from "@/components/shell";

/** A round drop of water with a wave crest. Eyes change with the mood. */
export function BuddyFace({ mood = "hi", size = 56 }: { mood?: BuddyMood; size?: number }) {
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden className="shrink-0">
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
          <circle cx="24" cy="36" r="3.4" fill="#fff" />
          <circle cx="40" cy="36" r="3.4" fill="#fff" />
        </>
      )}
      <path d={mood === "calm" ? "M27 46q5 2 10 0" : "M26 45q6 5 12 0"} fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

function AutomatedTag() {
  return <span className="rounded-full bg-surface-2 px-2 py-0.5 text-[0.75rem] font-semibold text-muted">Automated</span>;
}

/** The dashboard card. Shows a one-time introduction first. */
export function BuddyCard() {
  const { raw, d, now } = useAppData();
  const s = raw.settings;
  const [about, setAbout] = useState(false);
  if (!s.buddy) return null;
  const name = s.buddyName.trim() || "Tide";

  if (!raw.meta.buddyIntro) {
    return (
      <section aria-label={`${name}, your check-in buddy`} className="mb-5 rounded-[var(--radius-card)] border-2 border-line bg-surface p-5">
        <div className="flex items-center gap-3">
          <BuddyFace mood="hi" />
          <div className="min-w-0">
            <p className="font-display text-[1.25rem] leading-tight">Meet {name}</p>
            <p className="text-[0.875rem] text-muted">Your check-in buddy</p>
          </div>
        </div>
        <p className="mt-3">
          {name} nudges you to check in each day and notices when you do. It&apos;s automated: every message is pre-written and picked from your check-ins on this device.
          Nobody reads what you write.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button small onClick={() => setMeta("buddyIntro", new Date().toISOString())}>
            Sounds good
          </Button>
          <Button
            small
            tone="quiet"
            onClick={async () => {
              await patchSettings({ buddy: false });
              await setMeta("buddyIntro", new Date().toISOString());
            }}
          >
            No buddy, thanks
          </Button>
        </div>
      </section>
    );
  }

  const grad = d.course?.graduatedDay ?? null;
  const slipDays = new Set<DayKey>([...raw.slips.map((x) => x.day), ...d.evenings.filter((e) => e.lapse).map((e) => e.day)]);
  const say = buddySay({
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
  });

  return (
    <section aria-label={`${name}, your check-in buddy`} className="mb-5 flex items-start gap-3" data-buddy={say.situation}>
      <BuddyFace mood={say.mood} />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className="font-bold">{name}</p>
          <AutomatedTag />
          <button type="button" className="ml-auto min-h-11 px-1 text-[0.875rem] font-semibold text-muted underline underline-offset-4" aria-expanded={about} onClick={() => setAbout((v) => !v)}>
            {about ? "Close" : "What is this?"}
          </button>
        </div>
        <div className="relative mt-1 rounded-2xl rounded-tl-md border-2 border-line bg-surface px-4 py-3">
          <p className="text-[1rem] leading-snug">{say.text}</p>
          {say.action && (
            <ButtonLink href={say.action.href} small tone="secondary" className="mt-3">
              {say.action.label}
            </ButtonLink>
          )}
        </div>
        {about && (
          <p className="mt-2 text-[0.875rem] text-muted">
            {name} is automated. Its messages are pre-written and chosen from your check-ins on this device; nothing is sent anywhere. You can rename it or turn it off in{" "}
            <Link href="/settings#reminders" className="font-semibold text-tide-ink underline underline-offset-4">
              Settings
            </Link>
            .
          </p>
        )}
      </div>
    </section>
  );
}
