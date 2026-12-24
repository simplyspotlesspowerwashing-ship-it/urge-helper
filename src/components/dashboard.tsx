"use client";
/**
 * The Me tab's dashboard, modelled on the layout successful habit and recovery apps share:
 * one hero counter with a ring to the next milestone, a row of quick actions, a single
 * "Today" checklist, this week at a glance, and the person's own reason. Cards that ask for
 * something (weekly check-in, rescore, a missed evening, backup) follow only when due.
 */
import Link from "next/link";
import type { ReactNode } from "react";
import {
  BookOpen,
  ChartLineUp,
  Check,
  Compass,
  NotePencil,
  Flame,
  GearSix,
  Moon,
  Quotes,
  Sun,
  SunHorizon,
  Target,
  Wind,
} from "@phosphor-icons/react/dist/ssr";
import type { Icon as PhosphorIcon } from "@phosphor-icons/react";
import { getSession } from "@content/course";
import { Button, ButtonLink, Card } from "@/components/ui";
import { useAppData } from "@/components/shell";
import { LightIcon } from "@/components/lesson-cards";
import { formatDay, diffDays, addDays, weekday } from "@/lib/appday";
import { isModuleComplete, moduleOrderOf, unitTitle } from "@/lib/calendar";
import { CLEAN_MILESTONES, nextStreakMark } from "@/lib/counters";
import { manySlips } from "@/lib/adaptive";
import { LETTER_AT, urgesOn } from "@/lib/urge-log";
import { planFor, sayLine, slipRun, toReview, weekFacts } from "@/lib/week-plan";
import { matchPlan } from "@/lib/derive";
import { openWindow } from "@/lib/checkin-window";
import { todaysPlan } from "@/lib/checkin-insights";
import { morningOn, rescoreDue, weeklyDue } from "@/lib/maintenance";
import { setMissionDone } from "@/lib/actions";
import { setMeta } from "@/lib/db";
import type { EveningCheckin } from "@/lib/types";
import {
  commitmentDay,
  commitmentFinished,
  commitmentWeeks,
  promiseLines,
  type Commitment,
} from "@/lib/commitment";

function greeting(now: Date): string {
  const h = now.getHours();
  if (h >= 4 && h < 12) return "Good morning";
  if (h >= 12 && h < 17) return "Good afternoon";
  return "Good evening";
}

type TaskState = "done" | "current" | "open";
type Task = {
  key: string;
  state: TaskState;
  icon: PhosphorIcon;
  color: string;
  title: string;
  sub?: ReactNode;
  href?: string;
  cta?: string;
  /** Shown under the text, for steps whose text runs long (the mission). */
  action?: ReactNode;
  extra?: ReactNode;
};

export function Dashboard() {
  const { raw, d, now } = useAppData();
  const { settings, meta } = raw;
  const course = d.course!;
  const grad = course.graduatedDay;
  const order = moduleOrderOf(course);
  const modulesDone = order.filter((m) => isModuleComplete(course, m)).length;
  const plan = matchPlan(
    raw.plans,
    now,
    d.morningToday ? [d.morningToday.risk === "high" ? "high" : ""] : [],
  );
  const lastWeekly = d.weeklies.at(-1)?.day ?? null;
  const lastScore =
    raw.scores.filter((s) => s.kind !== "intake").at(-1)?.day ?? null;
  const backupDue =
    settings.backupReminder === "monthly" &&
    (!meta.lastBackupPrompt ||
      diffDays(meta.lastBackupPrompt.slice(0, 10), d.today) >= 30) &&
    diffDays(d.start, d.today) >= 7;
  const why = meta.reasons?.[0] ?? meta.valueCard ?? null;
  const commitment = meta.commitment ?? null;
  const tasks = buildTasks();
  const doneCount = tasks.filter((t) => t.state === "done").length;
  const streakMark = nextStreakMark(d.streak);

  return (
    <>
      <header className="mb-5 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[0.875rem] font-semibold text-muted">
            {formatDay(d.today, {
              weekday: "long",
              month: "long",
              day: "numeric",
            })}
          </p>
          <h1 className="font-display text-[1.75rem] leading-tight">
            {greeting(now)}
          </h1>
        </div>
        <div className="flex shrink-0 items-center gap-3">
          <span
            className="flex items-center gap-1 font-display text-[1.0625rem]"
            aria-label={`${d.streak}-day practice streak`}
          >
            <Flame
              size={22}
              weight="fill"
              color={d.streak > 0 ? "#F28C28" : "var(--c-line)"}
              aria-hidden
            />
            {d.streak}
          </span>
          <Link
            href="/app/settings"
            aria-label="Settings"
            className="flex h-10 w-10 items-center justify-center rounded-full active:bg-surface-2"
          >
            <GearSix
              size={24}
              weight="fill"
              color="var(--c-muted)"
              aria-hidden
            />
          </Link>
        </div>
      </header>

      <Hero
        total={d.totalClean}
        light={d.light}
        units={grad ? "Done" : `${modulesDone}/6`}
      />

      <nav aria-label="Quick actions" className="mt-5 grid grid-cols-5 gap-x-2">
        <Quick href="/app/breathe" icon={Wind} label="Breathe" tint="tide" />
        <Quick
          href="/app/journal"
          icon={NotePencil}
          label="Journal"
          tint="indigo"
        />
        <Quick href="/app/plan" icon={Compass} label="My plan" tint="dawn" />
        <Quick
          href="/app/progress"
          icon={ChartLineUp}
          label="Progress"
          tint="mist"
        />
        <Quick href="/app/learn" icon={BookOpen} label="Lessons" tint="ember" />
      </nav>

      <UrgeLogRow />

      {!raw.meta.hardLetter && hadStrongUrge(raw) && (
        <Card className="mt-6 border-2 border-line">
          <div data-letter-card>
            <h2 className="text-[1.375rem]">Write to your next strong urge</h2>
            <p className="mt-1 text-[0.9375rem] text-muted">
              A short letter, written while things are calm. When an urge is 8 or more, the urge helper shows it to you first.
            </p>
            <ButtonLink href="/app/letter" tone="secondary" full className="mt-4">
              Write the letter
            </ButtonLink>
          </div>
        </Card>
      )}

      {slipRun(d.evenings, d.today) && (
        <Card tint="dawn" className="mt-6" as="div">
          <div data-break-run>
            <h2 className="text-[1.375rem]">Break the run</h2>
            <p className="mt-1">
              Two slips close together. The days right after a slip are when a run tends to build, and one plan for tonight is the best
              place to stop it. Nothing is lost: what you&apos;ve built is still there.
            </p>
            <ButtonLink href="/app/slip" full className="mt-4">
              Set tonight&apos;s plan
            </ButtonLink>
          </div>
        </Card>
      )}

      {d.needsReentry && !d.paused && (
        <Card tint="dawn" className="mt-6" as="div">
          <div data-welcome-back>
            <h2 className="text-[1.375rem]">Welcome back</h2>
            <p className="mt-1">
              Nothing was marked as missed. Two minutes: what got in the way, and one plan for restarting.
            </p>
            <ButtonLink href="/app/catchup" full className="mt-4">
              Catch up
            </ButtonLink>
          </div>
        </Card>
      )}

      <WeekCard />

      <Card className="mt-6 border-2 border-line">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="text-[1.375rem]">Today</h2>
          <p className="text-[0.875rem] font-semibold text-muted">
            {doneCount} of {tasks.length} done
          </p>
        </div>
        <div
          className="mt-3 h-2 overflow-hidden rounded-full bg-surface-2"
          aria-hidden
        >
          <div
            className="h-full rounded-full bg-tide transition-[width] duration-500"
            style={{
              width: `${(doneCount / Math.max(1, tasks.length)) * 100}%`,
            }}
          />
        </div>
        <ol className="mt-2">
          {tasks.map((t) => (
            <TaskRow key={t.key} t={t} />
          ))}
        </ol>
        {d.mondayNote && (
          <p className="mt-2 border-t border-line pt-3 text-[0.9375rem]">
            <span className="font-semibold">Your change this week:</span>{" "}
            {d.mondayNote}
          </p>
        )}
      </Card>

      <Card className="mt-4 border-2 border-line">
        <h2 className="text-[1.375rem]">Work through it</h2>
        <p className="mt-1 text-[0.9375rem] text-muted">
          CBT worksheets built from your own check-ins, and everything you&apos;ve written.
        </p>
        <div className="mt-3 grid grid-cols-2 gap-3" data-work-links>
          <ButtonLink href="/app/worksheets" tone="secondary" full>
            Worksheets
          </ButtonLink>
          <ButtonLink href="/app/answers" tone="secondary" full>
            My answers
          </ButtonLink>
        </div>
      </Card>

      <Card className="mt-4 border-2 border-line">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="text-[1.375rem]">This week</h2>
          <Link
            href="/app/progress"
            className="inline-flex min-h-11 items-center text-[0.9375rem] font-semibold text-tide-ink"
          >
            All progress{" "}
            <span aria-hidden className="ml-1">
              ›
            </span>
          </Link>
        </div>
        <WeekDots today={d.today} active={d.activeDays} />
        <p className="mt-3 text-[0.9375rem] text-muted">
          {d.streak > 0 && streakMark
            ? `${d.streak}-day practice streak. ${streakMark.daysLeft} more to reach ${streakMark.mark}.`
            : d.streak > 0
              ? `${d.streak}-day practice streak.`
              : "A check-in or a lesson today starts your practice streak."}
          {d.shields > 0 &&
            ` ${d.shields} streak ${d.shields === 1 ? "shield" : "shields"} ready for a missed day.`}
        </p>
      </Card>

      {commitment ? (
        <CommitmentCard c={commitment} />
      ) : (
        <Card tint="dawn" className="mt-4">
          <div className="flex items-start gap-3">
            <Quotes
              size={28}
              weight="fill"
              color="var(--c-dawn)"
              aria-hidden
              className="mt-0.5 shrink-0"
            />
            <div className="min-w-0">
              {why && (
                <>
                  <p className="text-[0.8125rem] font-bold text-muted">
                    Your reason
                  </p>
                  <p className="font-display mt-1 text-[1.25rem] leading-snug">
                    {why}
                  </p>
                </>
              )}
              <p
                className={
                  why
                    ? "mt-3 text-[0.9375rem]"
                    : "font-display text-[1.25rem] leading-snug"
                }
              >
                Put it in writing: what you&rsquo;ll do, for how long, signed.
              </p>
              <Link
                href="/app/commit"
                className="mt-1 inline-flex min-h-11 items-center text-[0.9375rem] font-semibold text-tide-ink"
              >
                Make a commitment{" "}
                <span aria-hidden className="ml-1">
                  ›
                </span>
              </Link>
            </div>
          </div>
        </Card>
      )}

      {grad && weeklyDue(lastWeekly, grad, d.today) && (
        <Card className="mt-4">
          <h2 className="text-xl">Weekly check-in</h2>
          <p className="text-muted">
            About 1 minute: slips, strongest urge, stress, sleep, one win.
          </p>
          <ButtonLink href="/app/checkin/weekly" full className="mt-4">
            Start
          </ButtonLink>
        </Card>
      )}
      {grad && rescoreDue(lastScore, grad, d.today) && (
        <Card className="mt-4">
          <h2 className="text-xl">Your monthly check-up is ready</h2>
          <p className="text-muted">Six questions, the same ones as day one.</p>
          <ButtonLink href="/app/rescore" full className="mt-4">
            Start
          </ButtonLink>
        </Card>
      )}

      {manySlips(d.map, d.today) && (
        <Card tint="mist" className="mt-4">
          <p>
            This has been a hard week. That happens, and it doesn&apos;t erase
            your progress. If you&apos;d like more support, the{" "}
            <Link
              href="/app/help"
              className="font-semibold text-tide-ink underline underline-offset-4"
            >
              Help page
            </Link>{" "}
            explains therapy options and how to find someone who specializes in
            this.
          </p>
        </Card>
      )}

      {d.backfillDays.length > 0 && (
        <Card className="mt-4">
          <p className="font-semibold">Missed last night&apos;s check-in?</p>
          <p className="text-[0.9375rem] text-muted">
            You can still fill it in until noon. After that the day stays gray
            and counts as neither clean nor a slip.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {d.backfillDays.map((day) => (
              <ButtonLink
                key={day}
                small
                tone="secondary"
                href={`/app/checkin/evening?day=${day}`}
              >
                {formatDay(day)}
              </ButtonLink>
            ))}
          </div>
        </Card>
      )}

      {backupDue && (
        <Card className="mt-4">
          <p className="font-semibold">Monthly backup</p>
          <p className="text-[0.9375rem] text-muted">
            Your entries are saved in this browser. A backup file keeps them
            safe if the browser is ever cleared.
          </p>
          <div className="mt-3 flex gap-2">
            <ButtonLink href="/app/settings#data" small tone="secondary">
              Make a backup
            </ButtonLink>
            <Button
              small
              tone="quiet"
              onClick={() =>
                setMeta("lastBackupPrompt", new Date().toISOString())
              }
            >
              Remind me next month
            </Button>
          </div>
        </Card>
      )}
    </>
  );

  function buildTasks(): Task[] {
    const out: Task[] = [];
    const win = openWindow(now);
    const morningShown = !(grad && !morningOn(d.today, grad, settings.maintenanceFrequency));
    const mine = todaysPlan(d.morningToday, d.afternoonToday);
    // Each check-in shows while it is open, or once done; a missed morning or afternoon drops off.
    if (morningShown && (d.morningToday || win === "morning")) {
      out.push({
        key: "morning",
        state: d.morningToday ? "done" : "open",
        icon: Sun,
        color: "#C98A1E",
        title: "Morning check-in",
        sub: d.morningToday
          ? d.morningToday.forecast != null
            ? `Done · you put the risk at ${d.morningToday.forecast}/10`
            : `Done · today looks ${d.morningToday.risk} risk`
          : "Plan today's risky moment · about a minute",
        href: d.morningToday ? undefined : "/app/checkin/morning",
        cta: "Check in",
        extra: d.morningToday ? (
          <div className="mt-2 rounded-xl bg-surface-2 px-3 py-2 text-[0.9375rem]">
            {mine ?? plan ? (
              <>
                <span className="font-semibold">If</span> {(mine ?? plan)!.ifText},{" "}
                <span className="font-semibold">then</span> {(mine ?? plan)!.thenText}
              </>
            ) : (
              <span className="text-muted">
                Your if-then plans show here once you write them. Until then,
                use the Urge button.
              </span>
            )}
          </div>
        ) : undefined,
      });
    }
    if (morningShown && (d.afternoonToday || win === "afternoon")) {
      const pull = { calm: "calm", some: "some pull", strong: "a strong pull" } as const;
      out.push({
        key: "afternoon",
        state: d.afternoonToday ? "done" : "open",
        icon: SunHorizon,
        color: "#3E8FC4",
        title: "Afternoon check-in",
        sub: d.afternoonToday
          ? `Done · ${pull[d.afternoonToday.pull]} at midday`
          : "How's the pull? Under a minute",
        href: d.afternoonToday ? undefined : "/app/checkin/afternoon",
        cta: "Check in",
      });
    }
    // Today's lesson, while the course runs.
    if (!grad && !d.paused && (d.unit || course.unitDays.at(-1) === d.today)) {
      const doneToday = course.unitDays.at(-1) === d.today && !course.halfDone;
      const name = d.unit
        ? unitTitle(d.unit, (m, n) => getSession(m, n).title)
        : null;
      const startable = !!d.unit && (!doneToday || d.canStart);
      out.push({
        key: "lesson",
        state: doneToday ? "done" : "open",
        icon: BookOpen,
        color: "#1F8A7A",
        title: doneToday ? "Today's lesson" : (name ?? "Today's lesson"),
        sub: doneToday
          ? startable && name
            ? `Done · next up: ${name}`
            : "Done · the next one opens tomorrow"
          : "Today's lesson · about 10 to 15 minutes",
        href: startable ? "/app/session" : undefined,
        cta: doneToday ? undefined : "Start",
      });
    }
    if (meta.mission && meta.mission.day === d.today) {
      const m = meta.mission;
      out.push({
        key: "mission",
        state: m.done ? "done" : "open",
        icon: Target,
        color: "#C8513F",
        title: m.title,
        sub: m.done ? "Mission done" : m.detail,
        action: (
          <Button
            small
            tone={m.done ? "quiet" : "secondary"}
            onClick={() => setMissionDone(!m.done)}
          >
            {m.done ? "Done · undo" : "Mark done"}
          </Button>
        ),
      });
    }
    out.push({
      key: "evening",
      state: d.eveningToday ? "done" : "open",
      icon: Moon,
      color: "#5B5FA8",
      title: "Evening check-in",
      sub: d.eveningToday
        ? (d.eveningToday as EveningCheckin).win
          ? `Done · today's win: ${(d.eveningToday as EveningCheckin).win}`
          : "Done"
        : win === "evening"
          ? meta.checkinCue?.cue
            ? `${meta.checkinCue.cue}: look back on today · 2 to 3 minutes`
            : "Look back on today · 2 to 3 minutes"
          : "Opens at 6 PM",
      href: d.eveningToday || win !== "evening" ? undefined : "/app/checkin/evening",
      cta: "Check in",
      extra:
        !d.eveningToday && win === "evening" ? (
          <Link href="/app/checkin/minimum" className="mt-1 inline-flex min-h-11 items-center text-[0.9375rem] font-semibold text-tide-ink underline underline-offset-4" data-minimum-link>
            Hard day? The 1-minute version counts too
          </Link>
        ) : undefined,
    });
    // The first open step is the one to do next.
    const next = out.find((x) => x.state === "open" && (x.href || x.action));
    if (next) next.state = "current";
    return out;
  }
}

/** One tap to log an urge as it happens, with today's count. */
function UrgeLogRow() {
  const { raw, d } = useAppData();
  const t = urgesOn(raw.meta.urgeLogs ?? [], raw.reviews, d.today);
  return (
    <Link
      href="/app/log"
      className="mt-4 flex min-h-14 items-center justify-between gap-3 rounded-2xl border-2 border-line bg-surface px-4 py-2 font-semibold"
      data-urge-log-link
    >
      <span>Log an urge</span>
      <span className="text-[0.875rem] font-normal text-muted">
        {t.count ? `${t.count} today · strongest ${t.strongest}` : "One tap, as it happens"} ›
      </span>
    </Link>
  );
}

function hadStrongUrge(raw: ReturnType<typeof useAppData>["raw"]): boolean {
  return (raw.meta.urgeLogs ?? []).some((l) => l.strength >= LETTER_AT) || raw.reviews.some((r) => !r.practice && (r.rating1 ?? 0) >= LETTER_AT);
}

/** The week's commitment, pinned: plan it, see it all week, look back when it ends. */
function WeekCard() {
  const { raw, d } = useAppData();
  const plans = raw.meta.weekPlans ?? [];
  const review = toReview(plans, d.today);
  const cur = planFor(plans, d.today);
  const f = cur ? weekFacts(d.evenings, cur.week, d.today) : null;
  return (
    <Card className="mt-6 border-2 border-line">
      <div data-week-card>
        <h2 className="text-[1.375rem]">Your week</h2>
        {review ? (
          <p className="mt-1 text-[0.9375rem] text-muted">Last week you said: “{review.commit}”. Look back on it, then plan this week.</p>
        ) : cur ? (
          <>
            <p className="mt-1">“{sayLine(cur)}”</p>
            <p className="mt-1 text-[0.9375rem] text-muted">
              {f!.evenings} of {cur.evenings} evening check-ins so far.
            </p>
          </>
        ) : (
          <p className="mt-1 text-[0.9375rem] text-muted">One commitment for this week, in your own words, said out loud. Two minutes.</p>
        )}
        <ButtonLink href="/app/week" tone={cur && !review ? "secondary" : "primary"} full className="mt-4">
          {review ? "Look back on last week" : cur ? "See my week" : "Plan my week out loud"}
        </ButtonLink>
      </div>
    </Card>
  );
}

/** Clean days in a ring that fills toward the next milestone (7, 30, 90, 180, 365). */
function Hero({
  total,
  light,
  units,
}: {
  total: number;
  light: number;
  units: string;
}) {
  const next = CLEAN_MILESTONES.find((m) => m > total) ?? null;
  const prev = [...CLEAN_MILESTONES].reverse().find((m) => m <= total) ?? 0;
  const frac = next ? (total - prev) / (next - prev) : 1;
  const R = 46;
  const CIRC = 2 * Math.PI * R;
  return (
    <section
      aria-label="Clean days"
      className="rounded-2xl border-2 border-line bg-surface p-5"
      data-hero
    >
      <div className="flex items-center gap-5">
        <div className="relative h-[112px] w-[112px] shrink-0">
          <svg
            viewBox="0 0 112 112"
            className="h-full w-full -rotate-90"
            aria-hidden
          >
            <circle
              cx="56"
              cy="56"
              r={R}
              fill="none"
              stroke="var(--c-surface-2)"
              strokeWidth="11"
            />
            {frac > 0 && (
              <circle
                cx="56"
                cy="56"
                r={R}
                fill="none"
                stroke="var(--c-tide)"
                strokeWidth="11"
                strokeLinecap="round"
                strokeDasharray={`${Math.max(0.02, frac) * CIRC} ${CIRC}`}
                className="transition-[stroke-dasharray] duration-700"
              />
            )}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            {total > 0 ? (
              <span
                className="font-display text-[2.5rem] leading-none"
                data-clean-days
              >
                {total}
              </span>
            ) : (
              <Moon size={30} weight="fill" color="var(--c-mist)" aria-hidden />
            )}
          </div>
        </div>
        <div className="min-w-0">
          <p className="text-[0.75rem] font-extrabold text-muted">Clean days</p>
          <p className="font-display mt-1 text-[1.1875rem] leading-snug">
            {total === 0
              ? "Day 1 counts at tonight's check-in"
              : next
                ? `${next - total} ${next - total === 1 ? "day" : "days"} to your ${next}-day mark`
                : "Past a full year"}
          </p>
          <p className="mt-1 text-[0.875rem] text-muted">
            They add up and never reset.
          </p>
        </div>
      </div>
      <dl className="mt-4 grid grid-cols-2 border-t-2 border-line pt-3">
        <HeroStat
          label="Light"
          icon={<LightIcon size={16} />}
          value={String(light)}
        />
        <HeroStat label="Units done" value={units} border />
      </dl>
    </section>
  );
}

function HeroStat({
  label,
  value,
  icon,
  border,
}: {
  label: string;
  value: string;
  icon?: ReactNode;
  border?: boolean;
}) {
  return (
    <div
      className={`flex flex-col-reverse items-center ${border ? "border-l-2 border-line" : ""}`}
    >
      <dt className="text-[0.75rem] font-semibold text-muted">{label}</dt>
      <dd className="font-display flex items-center gap-1 text-[1.25rem] leading-tight">
        {icon}
        {value}
      </dd>
    </div>
  );
}

function Quick({
  href,
  icon: I,
  label,
  tint,
}: {
  href: string;
  icon: PhosphorIcon;
  label: string;
  tint: "tide" | "dawn" | "mist" | "ember" | "indigo";
}) {
  const c = tint === "indigo" ? "#5B5FA8" : `var(--c-${tint})`;
  return (
    <Link
      href={href}
      className="group flex flex-col items-center gap-1.5 py-1 text-center"
    >
      <span
        className="pressable flex h-14 w-14 items-center justify-center rounded-2xl group-active:translate-y-[3px]"
        style={{
          background: c,
          ["--edge" as string]: `color-mix(in oklab, ${c} 70%, black)`,
        }}
      >
        <I size={28} weight="fill" color="#fff" aria-hidden />
      </span>
      <span className="text-[0.8125rem] font-bold leading-tight">{label}</span>
    </Link>
  );
}

function TaskRow({ t }: { t: Task }) {
  const done = t.state === "done";
  const current = t.state === "current";
  const I = t.icon;
  return (
    <li
      className="border-b border-line py-3 last:border-b-0"
      data-step={t.key}
      data-state={t.state}
    >
      <div className="flex items-center gap-3">
        <span
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
          style={{
            background: done
              ? t.color
              : `color-mix(in oklab, ${t.color} 16%, transparent)`,
          }}
        >
          {done ? (
            <Check size={22} weight="bold" color="#fff" aria-hidden />
          ) : (
            <I size={22} weight="fill" color={t.color} aria-hidden />
          )}
        </span>
        <div className="min-w-0 flex-1">
          {current && (
            <p
              className="text-[0.6875rem] font-extrabold"
              style={{ color: t.color }}
            >
              Up next
            </p>
          )}
          <p className={`leading-snug font-bold ${done ? "text-muted" : ""}`}>
            {t.title}
          </p>
          {t.sub && (
            <div className="text-[0.875rem] leading-snug text-muted">
              {t.sub}
            </div>
          )}
        </div>
        {!done && t.href && t.cta && (
          <Link
            href={t.href}
            className="pressable inline-flex min-h-11 shrink-0 items-center rounded-xl px-4 text-[0.9375rem] font-bold"
            style={
              current
                ? {
                    background: t.color,
                    color: "#fff",
                    boxShadow: `0 3px 0 0 color-mix(in oklab, ${t.color} 70%, black)`,
                  }
                : { color: t.color, border: "2px solid var(--c-line)" }
            }
          >
            {t.cta}
          </Link>
        )}
      </div>
      {t.action && <div className="mt-2 pl-14">{t.action}</div>}
      {t.extra}
    </li>
  );
}

/** This week, Monday to Sunday: filled for a practice day, ringed for today. */
function WeekDots({ today, active }: { today: string; active: Set<string> }) {
  const monday = addDays(today, -((weekday(today) + 6) % 7));
  const days = Array.from({ length: 7 }, (_, i) => addDays(monday, i));
  return (
    <ol
      className="mt-3 grid grid-cols-7 gap-1 text-center"
      aria-label="This week"
    >
      {days.map((day, i) => {
        const on = active.has(day);
        const isToday = day === today;
        const future = diffDays(today, day) > 0;
        return (
          <li key={day} className="flex flex-col items-center gap-1">
            <span
              className={`text-[0.75rem] font-semibold ${isToday ? "text-text" : "text-muted"}`}
            >
              {"MTWTFSS"[i]}
            </span>
            <span
              className={`flex h-9 w-9 items-center justify-center rounded-full ${on ? "bg-tide text-on-tide" : future ? "border-2 border-dashed border-line" : "bg-surface-2"} ${isToday ? "ring-2 ring-text ring-offset-2 ring-offset-surface" : ""}`}
              aria-label={`${formatDay(day)}${on ? ", practiced" : ""}${isToday ? ", today" : ""}`}
            >
              {on && <Check size={16} weight="bold" aria-hidden />}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

function CommitmentCard({ c }: { c: Commitment }) {
  const { raw, d } = useAppData();
  const weeks = commitmentWeeks(
    c,
    {
      eveningDays: d.evenings.map((e) => e.day),
      lessonDays: raw.unitLogs.map((l) => l.day),
      urgeDays: raw.reviews.map((r) => r.day),
    },
    d.today,
  );
  const finished = commitmentFinished(c, d.today);
  const day = commitmentDay(c, d.today);
  const w =
    weeks.find((x) => x.daysSoFar > 0 && x.daysSoFar < 7) ??
    weeks.filter((x) => x.daysSoFar > 0).at(-1) ??
    weeks[0];
  return (
    <Link
      href="/app/commit"
      className="mt-4 block rounded-[var(--radius-card)] bg-dawn-soft p-5"
      data-commit-card
    >
      <div className="flex items-baseline justify-between gap-2">
        <p className="text-[0.8125rem] font-bold text-muted">My commitment</p>
        <p className="text-[0.8125rem] font-bold text-muted">
          {finished ? "Finished" : `Day ${day} of ${c.weeks * 7}`}
        </p>
      </div>
      <p className="font-display mt-1 text-[1.25rem] leading-snug">
        {finished
          ? `You saw it through: ${c.weeks} weeks.`
          : c.why || promiseLines(c)[0]}
      </p>
      {!finished && (
        <p className="mt-2 text-[0.9375rem] text-muted">
          This week:{" "}
          {[
            c.evenings && `${w.evenings}/7 evenings`,
            c.lessonsPerWeek > 0 &&
              `${w.lessonDays}/${c.lessonsPerWeek} lessons`,
            c.urgeFirst && `Urge tool ${w.urgeUses}×`,
          ]
            .filter(Boolean)
            .join(" · ")}
        </p>
      )}
      <p className="mt-2 text-[0.9375rem] font-semibold text-tide-ink">
        {finished ? "Make a new one" : "See it"} <span aria-hidden>›</span>
      </p>
    </Link>
  );
}
