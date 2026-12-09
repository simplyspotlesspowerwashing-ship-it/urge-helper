"use client";
import { useClientValue, useQueryParam } from "@/lib/hooks";
import Link from "next/link";
import { useEffect, useMemo } from "react";
import { getSession, PLACES } from "@content/course";
import type { ModuleNumber } from "@content/types";
import { BOOSTERS } from "@content/course";
import { Button, ButtonLink, Card, Eyebrow, Screen, Stat } from "@/components/ui";
import { BuoyIcon, CheckinScene, Milo, SunIcon, WaveIcon } from "@/components/art";
import { Celebration } from "@/components/celebrate";
import { isStandalone, useAppData } from "@/components/shell";
import { NotificationCard } from "@/components/notify-card";
import { formatDay, diffDays, addDays } from "@/lib/appday";
import { moduleOrderOf, nextFinishLine, unitTitle, isModuleComplete } from "@/lib/calendar";
import { CLEAN_MILESTONES, newMilestones, nextStreakMark, STREAK_MILESTONES } from "@/lib/counters";
import { manySlips, returnModule, warningSigns, WARNING_TEXT } from "@/lib/adaptive";
import { matchPlan } from "@/lib/derive";
import { findInsight, insightDue } from "@/lib/trends";
import { skill } from "@/lib/skills";
import { boosterDue, boosterIndex, morningOn, rescoreDue, weeklyDue } from "@/lib/maintenance";
import { returnToModule } from "@/lib/actions";
import { setMeta, updateMeta } from "@/lib/db";
import type { EveningCheckin } from "@/lib/types";

function greeting(now: Date): string {
  const h = now.getHours();
  if (h >= 4 && h < 12) return "Good morning";
  if (h >= 12 && h < 17) return "Good afternoon";
  return "Good evening";
}

export default function Today() {
  const { raw, d, now } = useAppData();
  const { settings, meta } = raw;
  const course = d.course!;
  const welcome = useQueryParam("welcome") === "1";
  const standalone = useClientValue(isStandalone, true);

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
  const curModule = (unit?.module ?? 6) as ModuleNumber;
  const moduleIdx = order.indexOf(curModule);
  const modulesDone = order.filter((m) => isModuleComplete(course, m)).length;
  const finish = nextFinishLine(course);
  const streakMark = nextStreakMark(d.streak);
  const doneToday = course.unitDays.at(-1) === d.today && !course.halfDone;
  const plan = matchPlan(raw.plans, now, d.morningToday ? [d.morningToday.risk === "high" ? "high" : ""] : []);
  const reasons = (meta.reasons ?? []).filter(Boolean);
  const gap = meta.gap;
  const dailyLine = useMemo(() => {
    const pool = [...reasons, ...(gap ? [gap] : [])];
    if (!pool.length) return null;
    return pool[diffDays("2026-01-01", d.today) % pool.length];
  }, [reasons, gap, d.today]);
  const unlockedSkills = d.ranked.length ? d.ranked : ["urgeSurfing" as const];
  const skillOfDay = skill(unlockedSkills[Math.abs(diffDays("2026-01-01", d.today)) % unlockedSkills.length]);
  const evening = now.getHours() >= 17 || now.getHours() < 4;
  const slipsHigh = manySlips(d.map, d.today);

  const insight = useMemo(() => {
    if (!insightDue(meta.lastInsight?.day ?? null, d.today) && meta.lastInsight?.day !== d.today) return null;
    return findInsight(d.mornings, d.evenings);
  }, [d.mornings, d.evenings, d.today, meta.lastInsight]);
  useEffect(() => {
    if (insight && meta.lastInsight?.day !== d.today) void setMeta("lastInsight", { day: d.today, id: insight.id });
  }, [insight, d.today, meta.lastInsight]);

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

  return (
    <Screen>
      {celebrate && <Celebration kind={celebrate.kind} value={celebrate.value} milo={settings.milo} onClose={closeCelebration} />}

      <header className="mb-5 flex items-end justify-between gap-3">
        <div>
          <p className="text-muted">{formatDay(d.today, { weekday: "long", month: "long", day: "numeric" })}</p>
          <h1 className="text-[2rem]">{greeting(now)}</h1>
        </div>
        {settings.milo && <Milo pose={doneToday ? "cheer" : "idle"} size={72} />}
      </header>

      {/* Three stats: practice streak (wave), total clean days (sun), module progress (buoy). */}
      <Card className="mb-4">
        <div className="grid grid-cols-3 gap-2">
          {/* No zero counters: an empty count reads as a fresh start, not a score. */}
          <Stat
            icon={<WaveIcon />}
            value={d.streak || "New"}
            label={d.streak === 0 ? "practice starts today" : d.streak === 1 ? "practice day" : "practice days in a row"}
          />
          <Stat icon={<SunIcon />} value={d.totalClean || "New"} label={d.totalClean === 0 ? "clean days start tonight" : "total clean days"} />
          <Stat icon={<BuoyIcon />} value={grad ? "Done" : `${modulesDone}/6`} label={grad ? "course" : "modules"} />
        </div>
        <p className="mt-3 text-center text-[0.875rem] text-muted">
          {/* No zero counters (slip protocol tone rules): the current run only shows once it has started. */}
          {[
            d.run > 0 ? `Current run: ${d.run} ${d.run === 1 ? "day" : "days"}` : null,
            streakMark && d.streak > 0 ? `${streakMark.daysLeft} ${streakMark.daysLeft === 1 ? "day" : "days"} to your ${streakMark.mark}-day practice mark` : null,
          ]
            .filter(Boolean)
            .join(" · ")}
        </p>
      </Card>

      {welcome && (
        <Card tint="tide" className="anim-rise mb-4">
          <p className="font-display text-xl">Your plan is ready.</p>
          <p className="mt-1">It already counts one step done: you built your plan. Start with the morning check-in, then today&apos;s first session.</p>
        </Card>
      )}

      {!standalone && (
        <Card tint="mist" className="mb-4">
          <p className="font-semibold">You&apos;re using the browser version.</p>
          <p className="mt-1 text-[0.9375rem]">Browsers can erase this site&apos;s data. Save it to your home screen to keep your progress, or make a backup in Me.</p>
        </Card>
      )}

      {d.needsReentry && !d.paused && (
        <Card tint="dawn" className="mb-4">
          <p className="font-display text-xl">Welcome back.</p>
          <p className="mt-1">Your course waited for you. Nothing was marked missed. Two minutes catches you up.</p>
          <ButtonLink href="/catchup" full className="mt-4">
            Catch up
          </ButtonLink>
        </Card>
      )}
      {course.catchUpPending && !d.needsReentry && !d.paused && (
        <Card tint="dawn" className="mb-4">
          <p className="font-display text-xl">You&apos;re back from a pause.</p>
          <p className="mt-1">A 2-minute catch-up first, then the course continues where you left it.</p>
          <ButtonLink href="/catchup" full className="mt-4">
            Catch up
          </ButtonLink>
        </Card>
      )}

      {d.mondayNote && (
        <Card className="mb-4">
          <Eyebrow>Your change for this week</Eyebrow>
          <p className="text-[1.125rem]">{d.mondayNote}</p>
        </Card>
      )}

      {/* Morning check-in */}
      {grad && !morningOn(d.today, grad, settings.maintenanceFrequency) ? null : !d.morningToday ? (
        <Card className="mb-4 overflow-hidden p-0">
          <CheckinScene kind="morning" />
          <div className="p-5">
            <h2 className="text-xl">Morning check-in</h2>
            <p className="text-muted">30 seconds to set up your day.</p>
            <ButtonLink href="/checkin/morning" full className="mt-4">
              Check in
            </ButtonLink>
          </div>
        </Card>
      ) : (
        <Card className="mb-4">
          <Eyebrow>Today&apos;s plan</Eyebrow>
          {plan ? (
            <p className="text-[1.125rem]">
              <span className="font-semibold">If</span> {plan.ifText}, <span className="font-semibold">then</span> {plan.thenText}
            </p>
          ) : (
            <p className="text-muted">Your if-then plans arrive in Module 3. Until then, your plan is the urge tool: tap Urge any time.</p>
          )}
          <p className="mt-2 text-[0.875rem] text-muted">Risk today: {d.morningToday.risk}. Checked in.</p>
        </Card>
      )}

      {/* Today's session */}
      {renderSession()}

      {/* Maintenance */}
      {grad && offerReturn && (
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
      {grad && weeklyDue(lastWeekly, grad, d.today) && (
        <Card className="mb-4">
          <h2 className="text-xl">Weekly check-in</h2>
          <p className="text-muted">About 1 minute: slips, strongest urge, stress, sleep, one win.</p>
          <ButtonLink href="/checkin/weekly" full className="mt-4">
            Start
          </ButtonLink>
        </Card>
      )}
      {grad && rescoreDue(lastScore, grad, d.today) && (
        <Card className="mb-4">
          <h2 className="text-xl">Your monthly check-up is ready</h2>
          <p className="text-muted">Six questions, the same ones as day one.</p>
          <ButtonLink href="/rescore" full className="mt-4">
            Start
          </ButtonLink>
        </Card>
      )}
      {grad && booster && !maint.returnModule && (
        <Card className="mb-4">
          <Eyebrow>This month&apos;s booster</Eyebrow>
          <h2 className="text-xl">{BOOSTERS[boosterIndex(booster) - 1].title}</h2>
          <p className="text-muted">3 minutes or less.</p>
          <ButtonLink href={`/booster?m=${booster}`} full className="mt-4">
            Open
          </ButtonLink>
        </Card>
      )}
      {grad && (
        <Card tint="mist" className="mb-4">
          <h2 className="text-xl">Daily practice, optional</h2>
          <p className="text-muted">3 minutes of {["urge surfing", "box breathing", "a body scan"][diffDays(grad, d.today) % 3]}.</p>
          <ButtonLink href={`/tools?practice=${["urgeSurfing", "boxBreathing", "bodyScan"][diffDays(grad, d.today) % 3]}`} tone="secondary" full className="mt-4">
            Practice
          </ButtonLink>
        </Card>
      )}

      {slipsHigh && (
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

      {insight && (
        <Card tint="dawn" className="mb-4">
          <Eyebrow>A pattern in your own logs</Eyebrow>
          <p className="text-[1.0625rem]">{insight.text}</p>
          <p className="mt-2 text-[0.8125rem] text-muted">A pattern from your data, not a rule. It can change.</p>
        </Card>
      )}

      {dailyLine && (
        <Card className="mb-4">
          <Eyebrow>In your words</Eyebrow>
          <p className="font-display text-xl">{dailyLine}</p>
        </Card>
      )}

      {evening && (meta.dailyReward || Object.keys(meta.replacements ?? {}).length > 0) && (
        <Card className="mb-4">
          <Eyebrow>For tonight</Eyebrow>
          {meta.dailyReward && <p>Your daily reward: {meta.dailyReward}</p>}
          {Object.entries(meta.replacements ?? {}).map(([job, r]) => (
            <p key={job} className="text-muted">
              For {job.toLowerCase()}: {r}
            </p>
          ))}
        </Card>
      )}

      {/* Evening check-in */}
      {!d.eveningToday ? (
        <Card className={`mb-4 overflow-hidden p-0 ${evening ? "" : "opacity-95"}`}>
          {evening && <CheckinScene kind="evening" />}
          <div className="p-5">
            <h2 className="text-xl">Evening check-in</h2>
            <p className="text-muted">{evening ? "How did today go?" : `Opens any time. Best around ${settings.eveningTime}.`}</p>
            <ButtonLink href="/checkin/evening" tone={evening ? "primary" : "secondary"} full className="mt-4">
              Check in
            </ButtonLink>
          </div>
        </Card>
      ) : (
        <Card className="mb-4">
          <p className="font-semibold">Evening check-in done.</p>
          {(d.eveningToday as EveningCheckin).win && <p className="mt-1 text-muted">Today&apos;s win: {(d.eveningToday as EveningCheckin).win}</p>}
        </Card>
      )}

      {d.backfillDays.length > 0 && (
        <Card className="mb-4">
          <p className="font-semibold">Missed an evening?</p>
          <p className="text-[0.9375rem] text-muted">You can fill in a day for up to 3 days. After that it stays gray: never counted as clean or as a slip.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {d.backfillDays.map((day) => (
              <ButtonLink key={day} small tone="secondary" href={`/checkin/evening?day=${day}`}>
                {formatDay(day)}
              </ButtonLink>
            ))}
          </div>
        </Card>
      )}

      <Card className="mb-4">
        <Eyebrow>Skill of the day</Eyebrow>
        <h2 className="text-xl">{skillOfDay.name}</h2>
        <p className="text-muted">{skillOfDay.what}.</p>
        <ButtonLink href={`/tools?practice=${skillOfDay.id}`} small tone="secondary" className="mt-3">
          Practice now
        </ButtonLink>
      </Card>

      {standalone && !settings.notifications && <NotificationCard />}

      {backupDue && (
        <Card className="mb-4">
          <p className="font-semibold">Monthly backup</p>
          <p className="text-[0.9375rem] text-muted">Your data lives only on this device. A backup file keeps it safe if the browser is cleared.</p>
          <div className="mt-3 flex gap-2">
            <ButtonLink href="/me#data" small tone="secondary">
              Make a backup
            </ButtonLink>
            <Button small tone="quiet" onClick={() => setMeta("lastBackupPrompt", new Date().toISOString())}>
              Remind me next month
            </Button>
          </div>
        </Card>
      )}

      {finish && !grad && (
        <p className="mt-6 text-center text-muted">
          {finish.count} {finish.count === 1 ? "session" : "sessions"} to {finish.label}
          {moduleIdx >= 0 ? ` · Module ${moduleIdx + 1} of 6` : ""}
        </p>
      )}
    </Screen>
  );

  function renderSession() {
    if (d.paused) {
      return (
        <Card className="mb-4">
          <h2 className="text-xl">Course paused</h2>
          <p className="text-muted">Your calendar is frozen. Check-ins, tools, and the urge button still work.</p>
          <ButtonLink href="/me#program" small tone="secondary" className="mt-3">
            Resume in Settings
          </ButtonLink>
        </Card>
      );
    }
    if (!unit) return null;
    const place = unit.module ? PLACES[unit.module as ModuleNumber] : null;
    const title = unitTitle(unit, (m, n) => getSession(m, n).title);
    if (doneToday && !d.canStart) {
      return (
        <Card tint="tide" className="mb-4">
          <Eyebrow>Today&apos;s session</Eyebrow>
          <p className="font-display text-xl">Done for today.</p>
          <p className="mt-1">Next up: {title}{place ? `, at ${place.place}` : ""}.</p>
        </Card>
      );
    }
    const half = course.halfDone === unit.id;
    const minutes = unit.kind === "apply" ? 2 : unit.kind === "review" ? 3 : unit.kind === "practice" || unit.kind === "targeted" ? 5 : settings.dailyMinutes;
    return (
      <Card className="mb-4">
        <Eyebrow>{unit.kind === "graduation" ? "Graduation" : place ? `${place.place} · Module ${(unit.module ? order.indexOf(unit.module as ModuleNumber) : 0) + 1}` : "Today"}</Eyebrow>
        <h2 className="text-[1.375rem]">{title}</h2>
        <p className="text-muted">
          {unit.kind === "apply"
            ? "A small real-world task. Confirm it tonight."
            : half
              ? "Part 2: the exercise."
              : settings.dailyMinutes === 5 && unit.kind === "session"
                ? "About 5 minutes, in two short parts."
                : `About ${minutes} minutes.`}
        </p>
        {doneToday && d.canStart && <p className="mt-2 text-[0.9375rem]">Seven clean days and urges trending down: you can keep going today if you want.</p>}
        <ButtonLink href="/session" full className="mt-4">
          {half ? "Continue" : unit.kind === "apply" ? "See the task" : "Start"}
        </ButtonLink>
      </Card>
    );
  }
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
