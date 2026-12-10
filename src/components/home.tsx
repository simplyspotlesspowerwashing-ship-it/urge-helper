"use client";
import { useQueryParam } from "@/lib/hooks";
import Link from "next/link";
import { PLACES } from "@content/course";
import { BOOSTERS } from "@content/course";
import { Button, ButtonLink, Card, Eyebrow } from "@/components/ui";
import { FlameIcon } from "@/components/art";
import { DayPath, type DayStep } from "@/components/path";
import { Celebration } from "@/components/celebrate";
import { useAppData } from "@/components/shell";
import { clock, formatDay, diffDays, addDays, weekday } from "@/lib/appday";
import { moduleOrderOf, isModuleComplete } from "@/lib/calendar";
import { CLEAN_MILESTONES, newMilestones, nextStreakMark, STREAK_MILESTONES } from "@/lib/counters";
import { manySlips, returnModule, warningSigns, WARNING_TEXT } from "@/lib/adaptive";
import { matchPlan } from "@/lib/derive";
import { boosterDue, boosterIndex, morningOn, rescoreDue, weeklyDue } from "@/lib/maintenance";
import { returnToModule, setMissionDone } from "@/lib/actions";
import { LightIcon } from "@/components/lesson-cards";
import { setMeta, updateMeta } from "@/lib/db";
import type { EveningCheckin } from "@/lib/types";

function greeting(now: Date): string {
  const h = now.getHours();
  if (h >= 4 && h < 12) return "Good morning";
  if (h >= 12 && h < 17) return "Good afternoon";
  return "Good evening";
}

/**
 * What used to be the Today screen, split in two: part "learn" sits above the level path (welcome,
 * catch-up, pause, maintenance lessons); part "checkins" opens the Me tab (greeting, streak,
 * today's check-ins, and only the cards that ask for something: weekly check-in, rescore, backfill, backup).
 */
export function Home({ part }: { part: "learn" | "checkins" }) {
  const L = part === "learn";
  const C = !L;
  const { raw, d, now } = useAppData();
  const { settings, meta } = raw;
  const course = d.course!;
  const welcome = useQueryParam("welcome") === "1";

  // Milestones: practice streak 3, 7, 14, 30, 60, 100; clean days 7, 30, 90, 180, 365.
  // Shown until closed (the overlay closes itself after a few seconds); recorded on close.
  const done = meta.celebrated ?? { streak: [], clean: [] };
  const newStreak = newMilestones(d.streak, STREAK_MILESTONES, done.streak);
  const newClean = newMilestones(d.totalClean, CLEAN_MILESTONES, done.clean);
  const celebrate: { kind: "streak" | "clean"; value: number } | null = newClean.length
    ? { kind: "clean", value: Math.max(...newClean) }
    : newStreak.length
      ? { kind: "streak", value: Math.max(...newStreak) }
      : null;
  const closeCelebration = () => setMeta("celebrated", { streak: [...done.streak, ...newStreak], clean: [...done.clean, ...newClean] });

  const unit = d.unit;
  const order = moduleOrderOf(course);
  const modulesDone = order.filter((m) => isModuleComplete(course, m)).length;
  const streakMark = nextStreakMark(d.streak);
  const plan = matchPlan(raw.plans, now, d.morningToday ? [d.morningToday.risk === "high" ? "high" : ""] : []);
  const evening = now.getHours() >= 17 || now.getHours() < 4;
  const slipsHigh = manySlips(d.map, d.today);

  // Maintenance pieces.
  const grad = course.graduatedDay;
  const lastWeekly = d.weeklies.at(-1)?.day ?? null;
  const lastScore = raw.scores.filter((s) => s.kind !== "intake").at(-1)?.day ?? null;
  const maint = meta.maintenance ?? { offeredDay: null, lastBoosterMonth: 0, returnModule: null };
  const signs = grad
    ? warningSigns({
        map: d.map,
        today: d.today,
        since: grad,
        start: d.start,
        lastCheckinDay: [...raw.checkins].map((c) => c.day).sort().at(-1) ?? null,
        weeklyUrgeAverages: weeklyAverages(d.evenings, d.weeklies, d.today),
        monthlyScores: raw.scores.filter((s) => s.kind !== "intake").map((s) => s.score),
      })
    : [];
  const offerReturn = grad && signs.length > 0 && (!maint.offeredDay || diffDays(maint.offeredDay, d.today) >= 14) && unit?.kind !== "targeted";
  const booster = grad ? boosterDue(grad, d.today, maint.lastBoosterMonth, settings.boosterDay) : null;

  const backupDue = settings.backupReminder === "monthly" && (!meta.lastBackupPrompt || diffDays(meta.lastBackupPrompt.slice(0, 10), d.today) >= 30) && diffDays(d.start, d.today) >= 7;

  const steps = buildSteps();

  return (
    <>
      {L && celebrate && <Celebration kind={celebrate.kind} value={celebrate.value} onClose={closeCelebration} />}

      {C && (
      <header className="mb-5 flex items-end justify-between gap-3">
        <div>
          <p className="text-muted">{formatDay(d.today, { weekday: "long", month: "long", day: "numeric" })}</p>
          <h1 className="text-[2rem]">{greeting(now)}</h1>
        </div>
      </header>
      )}

      {/* Streak card: the practice streak, this week's days, total clean days, units done. */}
      {C && (
        <Card className="mb-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[0.8125rem] font-bold tracking-wider text-muted uppercase">Practice streak</p>
              {/* No zero counters: an empty streak reads as a fresh start, not a score. */}
              <p className="font-display mt-1 text-[2.5rem] leading-none">
                {d.streak > 0 ? (
                  <>
                    {d.streak} <span className="text-[1.25rem]">{d.streak === 1 ? "day" : "days"}</span>
                  </>
                ) : (
                  <span className="text-[1.75rem]">Starts today</span>
                )}
              </p>
            </div>
            <FlameIcon size={40} />
          </div>
          <WeekDots today={d.today} active={d.activeDays} />
          {streakMark && d.streak > 0 && (
            <p className="mt-3 text-[0.875rem] text-muted">
              {streakMark.daysLeft} more {streakMark.daysLeft === 1 ? "day" : "days"} to reach {streakMark.mark}.
            </p>
          )}
          {d.shields > 0 && (
            <p className="mt-3 text-[0.875rem] text-muted">
              {d.shields} streak {d.shields === 1 ? "shield" : "shields"} ready. A shield covers a missed day on its own.
            </p>
          )}
          <dl className="mt-4 grid grid-cols-3 border-t border-line pt-4">
            <div>
              <dt className="text-[0.8125rem] text-muted">Clean days</dt>
              <dd className="font-display text-[1.5rem] leading-tight">{d.totalClean || "Tonight"}</dd>
            </div>
            <div className="border-l border-line pl-3">
              <dt className="text-[0.8125rem] text-muted">Light</dt>
              <dd className="font-display flex items-center gap-1 text-[1.5rem] leading-tight">
                <LightIcon size={16} />
                {d.light}
              </dd>
            </div>
            <div className="border-l border-line pl-3">
              <dt className="text-[0.8125rem] text-muted">Units done</dt>
              <dd className="font-display text-[1.5rem] leading-tight">{grad ? "Done" : `${modulesDone}/6`}</dd>
            </div>
          </dl>
          <Link href="/progress" className="mt-4 inline-flex min-h-11 items-center font-semibold text-tide-ink">
            See all progress <span aria-hidden className="ml-1">›</span>
          </Link>
        </Card>
      )}

      {meta.mission && meta.mission.day === d.today && (
        <Card tint={meta.mission.done ? undefined : "dawn"} className="mb-4">
          <p className="text-[0.8125rem] font-bold tracking-wider text-muted uppercase">Today&rsquo;s mission</p>
          <p className={`font-display mt-1 text-[1.25rem] leading-snug ${meta.mission.done ? "text-muted line-through" : ""}`}>{meta.mission.title}</p>
          {!meta.mission.done && <p className="mt-1 text-[0.9375rem]">{meta.mission.detail}</p>}
          <Button
            small
            tone={meta.mission.done ? "quiet" : "primary"}
            className="mt-3"
            onClick={() => setMissionDone(!meta.mission!.done)}
          >
            {meta.mission.done ? "Done · undo" : "Mark done"}
          </Button>
        </Card>
      )}

      {L && welcome && (
        <Card tint="tide" className="anim-rise mb-4">
          <p className="font-display text-xl">Your plan is ready.</p>
          <p className="mt-1">Tap START for a short introduction, then Day 1. Each takes about three minutes. Your morning and evening check-ins are in the Me tab.</p>
        </Card>
      )}

      {L && d.needsReentry && !d.paused && (
        <Card tint="dawn" className="mb-4">
          <p className="font-display text-xl">Welcome back.</p>
          <p className="mt-1">Nothing was marked as missed. A 2-minute catch-up picks up where you left off.</p>
          <ButtonLink href="/catchup" full className="mt-4">
            Catch up
          </ButtonLink>
        </Card>
      )}
      {L && course.catchUpPending && !d.needsReentry && !d.paused && (
        <Card tint="dawn" className="mb-4">
          <p className="font-display text-xl">You&apos;re back from a pause.</p>
          <p className="mt-1">A 2-minute catch-up first, then the course continues where you left it.</p>
          <ButtonLink href="/catchup" full className="mt-4">
            Catch up
          </ButtonLink>
        </Card>
      )}

      {L && d.paused && (
        <Card className="mb-4">
          <h2 className="text-xl">Course paused</h2>
          <p className="text-muted">Your sessions stay where you left them. Check-ins, tools, and the Urge button still work.</p>
          <ButtonLink href="/settings#program" small tone="secondary" className="mt-3">
            Resume in Settings
          </ButtonLink>
        </Card>
      )}

      {/* Today's path: morning check-in, today's level, evening check-in, in that order. */}
      {C && (
      <Card className="mb-4">
        <div className="mb-5 flex items-baseline justify-between gap-3">
          <h2 className="text-[1.375rem]">Today&apos;s check-ins</h2>
          <p className="text-[0.875rem] font-semibold text-muted">
            {steps.filter((s) => s.state === "done").length} of {steps.length} done
          </p>
        </div>
        <DayPath steps={steps} />
        {d.mondayNote && (
          <p className="mt-4 border-t border-line pt-3 text-[0.9375rem]">
            <span className="font-semibold">Your change this week:</span> {d.mondayNote}
          </p>
        )}
      </Card>
      )}

      {/* Maintenance */}
      {L && grad && offerReturn && (
        <Card tint="dawn" className="mb-4">
          <h2 className="text-xl">A short review might help</h2>
          <ul className="mt-2 list-disc pl-5 text-[0.9375rem]">
            {signs.map((s) => (
              <li key={s}>{WARNING_TEXT[s]}</li>
            ))}
          </ul>
          <p className="mt-2">
            Not the whole course: one module, {PLACES[returnModule(signs, raw.slips)].place}. It replaces this month&apos;s booster.
          </p>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <Button
              onClick={async () => {
                await returnToModule(returnModule(signs, raw.slips));
              }}
            >
              Add it
            </Button>
            <Button tone="secondary" onClick={() => updateMeta("maintenance", (m) => ({ lastBoosterMonth: m?.lastBoosterMonth ?? 0, returnModule: null, offeredDay: d.today }))}>
              Not now
            </Button>
          </div>
        </Card>
      )}
      {C && grad && weeklyDue(lastWeekly, grad, d.today) && (
        <Card className="mb-4">
          <h2 className="text-xl">Weekly check-in</h2>
          <p className="text-muted">About 1 minute: slips, strongest urge, stress, sleep, one win.</p>
          <ButtonLink href="/checkin/weekly" full className="mt-4">
            Start
          </ButtonLink>
        </Card>
      )}
      {C && grad && rescoreDue(lastScore, grad, d.today) && (
        <Card className="mb-4">
          <h2 className="text-xl">Your monthly check-up is ready</h2>
          <p className="text-muted">Six questions, the same ones as day one.</p>
          <ButtonLink href="/rescore" full className="mt-4">
            Start
          </ButtonLink>
        </Card>
      )}
      {L && grad && booster && !maint.returnModule && (
        <Card className="mb-4">
          <Eyebrow>This month&apos;s booster</Eyebrow>
          <h2 className="text-xl">{BOOSTERS[boosterIndex(booster) - 1].title}</h2>
          <p className="text-muted">3 minutes or less.</p>
          <ButtonLink href={`/booster?m=${booster}`} full className="mt-4">
            Open
          </ButtonLink>
        </Card>
      )}
      {L && grad && (
        <Card tint="mist" className="mb-4">
          <h2 className="text-xl">Daily practice, optional</h2>
          <p className="text-muted">3 minutes of {["urge surfing", "box breathing", "a body scan"][diffDays(grad, d.today) % 3]}.</p>
          <ButtonLink href={`/tools?practice=${["urgeSurfing", "boxBreathing", "bodyScan"][diffDays(grad, d.today) % 3]}`} tone="secondary" full className="mt-4">
            Practice
          </ButtonLink>
        </Card>
      )}

      {C && slipsHigh && (
        <Card tint="mist" className="mb-4">
          <p>
            This has been a hard week. That happens, and it doesn&apos;t erase your progress. If you&apos;d like more support, the{" "}
            <Link href="/help" className="font-semibold text-tide-ink underline underline-offset-4">
              Help page
            </Link>{" "}
            explains therapy options and how to find someone who specializes in this.
          </p>
        </Card>
      )}

      {C && d.backfillDays.length > 0 && (
        <Card className="mb-4">
          <p className="font-semibold">Missed an evening?</p>
          <p className="text-[0.9375rem] text-muted">You can fill in a missed day for up to 3 days. After that it stays gray and counts as neither clean nor a slip.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {d.backfillDays.map((day) => (
              <ButtonLink key={day} small tone="secondary" href={`/checkin/evening?day=${day}`}>
                {formatDay(day)}
              </ButtonLink>
            ))}
          </div>
        </Card>
      )}

      {C && backupDue && (
        <Card className="mb-4">
          <p className="font-semibold">Monthly backup</p>
          <p className="text-[0.9375rem] text-muted">Your data is only on this device. A backup file keeps it safe if the browser is cleared.</p>
          <div className="mt-3 flex gap-2">
            <ButtonLink href="/settings#data" small tone="secondary">
              Make a backup
            </ButtonLink>
            <Button small tone="quiet" onClick={() => setMeta("lastBackupPrompt", new Date().toISOString())}>
              Remind me next month
            </Button>
          </div>
        </Card>
      )}

    </>
  );

  function buildSteps(): DayStep[] {
    const out: DayStep[] = [];
    const morningShown = !(grad && !morningOn(d.today, grad, settings.maintenanceFrequency));
    if (morningShown) {
      out.push({
        key: "morning",
        state: d.morningToday ? "done" : "open",
        color: "#d49a2a",
        icon: "sun",
        title: "Morning check-in",
        sub: d.morningToday ? `Done · today looks ${d.morningToday.risk} risk` : "3 questions, about 30 seconds",
        href: "/checkin/morning",
        cta: "Check in",
        extra: d.morningToday ? (
          <div className="mt-2 rounded-xl bg-surface-2 px-3 py-2 text-[0.9375rem]">
            {plan ? (
              <>
                <span className="font-semibold">If</span> {plan.ifText}, <span className="font-semibold">then</span> {plan.thenText}
              </>
            ) : (
              <span className="text-muted">Your if-then plans show here once you write them in Unit 2. Until then, use the Urge button.</span>
            )}
          </div>
        ) : undefined,
      });
    }
    out.push({
      key: "evening",
      state: d.eveningToday ? "done" : "open",
      color: "#5b5fa8",
      icon: "moon",
      title: "Evening check-in",
      sub: d.eveningToday
        ? (d.eveningToday as EveningCheckin).win
          ? `Done · today's win: ${(d.eveningToday as EveningCheckin).win}`
          : "Done"
        : evening
          ? "How did today go? About a minute."
          : `Best around ${clock(settings.eveningTime)}, but open any time.`,
      href: "/checkin/evening",
      cta: "Check in",
    });
    // The first step not done is the one to do next.
    const next = out.find((x) => x.state === "open");
    if (next) next.state = "current";
    return out;
  }
}

/** This week, Monday to Sunday: filled for a practice day, ringed for today. */
function WeekDots({ today, active }: { today: string; active: Set<string> }) {
  const monday = addDays(today, -((weekday(today) + 6) % 7));
  const days = Array.from({ length: 7 }, (_, i) => addDays(monday, i));
  return (
    <ol className="mt-4 grid grid-cols-7 gap-1 text-center" aria-label="This week">
      {days.map((day, i) => {
        const on = active.has(day);
        const isToday = day === today;
        const future = diffDays(today, day) > 0;
        return (
          <li key={day} className="flex flex-col items-center gap-1">
            <span className={`text-[0.75rem] font-semibold ${isToday ? "text-text" : "text-muted"}`}>{"MTWTFSS"[i]}</span>
            <span
              className={`flex h-8 w-8 items-center justify-center rounded-full ${on ? "bg-tide text-on-tide" : future ? "border-2 border-dashed border-line" : "bg-surface-2"} ${isToday ? "ring-2 ring-text ring-offset-2 ring-offset-surface" : ""}`}
              aria-label={`${day}${on ? ", practiced" : ""}${isToday ? ", today" : ""}`}
            >
              {on && (
                <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden>
                  <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

function weeklyAverages(
  evenings: { day: string; strongest: number | null }[],
  weeklies: { day: string; strongest: number | null }[],
  today: string,
): (number | null)[] {
  const out: (number | null)[] = [];
  for (let w = 2; w >= 0; w--) {
    const from = addDays(today, -7 * (w + 1) + 1);
    const to = addDays(today, -7 * w);
    const vals = [...evenings, ...weeklies]
      .filter((e) => e.strongest != null && diffDays(from, e.day) >= 0 && diffDays(e.day, to) >= 0)
      .map((e) => e.strongest as number);
    out.push(vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : null);
  }
  return out;
}
