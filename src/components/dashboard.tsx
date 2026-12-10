"use client";
/**
 * The Me tab's dashboard, modelled on the layout successful habit and recovery apps share:
 * one hero counter with a ring to the next milestone, a row of quick actions, a single
 * "Today" checklist, this week at a glance, and the person's own reason. Cards that ask for
 * something (weekly check-in, rescore, a missed evening, backup) follow only when due.
 */
import Link from "next/link";
import type { ReactNode } from "react";
import { BookOpen, ChartLineUp, Check, Compass, Flame, GearSix, Moon, Quotes, Sun, Target, Wind } from "@phosphor-icons/react/dist/ssr";
import type { Icon as PhosphorIcon } from "@phosphor-icons/react";
import { getSession } from "@content/course";
import { Button, ButtonLink, Card } from "@/components/ui";
import { useAppData } from "@/components/shell";
import { LightIcon } from "@/components/lesson-cards";
import { clock, formatDay, diffDays, addDays, weekday } from "@/lib/appday";
import { isModuleComplete, moduleOrderOf, unitTitle } from "@/lib/calendar";
import { CLEAN_MILESTONES, nextStreakMark } from "@/lib/counters";
import { manySlips } from "@/lib/adaptive";
import { matchPlan } from "@/lib/derive";
import { morningOn, rescoreDue, weeklyDue } from "@/lib/maintenance";
import { setMissionDone } from "@/lib/actions";
import { setMeta } from "@/lib/db";
import type { EveningCheckin } from "@/lib/types";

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
  const plan = matchPlan(raw.plans, now, d.morningToday ? [d.morningToday.risk === "high" ? "high" : ""] : []);
  const evening = now.getHours() >= 17 || now.getHours() < 4;
  const lastWeekly = d.weeklies.at(-1)?.day ?? null;
  const lastScore = raw.scores.filter((s) => s.kind !== "intake").at(-1)?.day ?? null;
  const backupDue = settings.backupReminder === "monthly" && (!meta.lastBackupPrompt || diffDays(meta.lastBackupPrompt.slice(0, 10), d.today) >= 30) && diffDays(d.start, d.today) >= 7;
  const why = meta.reasons?.[0] ?? meta.valueCard ?? null;
  const tasks = buildTasks();
  const doneCount = tasks.filter((t) => t.state === "done").length;
  const streakMark = nextStreakMark(d.streak);

  return (
    <>
      <header className="mb-5 flex items-start justify-between gap-3">
        <div>
          <p className="text-[0.9375rem] text-muted">{formatDay(d.today, { weekday: "long", month: "long", day: "numeric" })}</p>
          <h1 className="font-display text-[2rem] leading-tight">{greeting(now)}</h1>
        </div>
        <Link
          href="/settings"
          aria-label="Settings"
          className="pressable mt-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-line bg-surface"
        >
          <GearSix size={24} weight="fill" color="var(--c-muted)" aria-hidden />
        </Link>
      </header>

      <Hero total={d.totalClean} streak={d.streak} light={d.light} units={grad ? "Done" : `${modulesDone}/6`} />

      <nav aria-label="Quick actions" className="mt-4 grid grid-cols-4 gap-2">
        <Quick href="/tools?practice=boxBreathing" icon={Wind} label="Breathe" tint="tide" />
        <Quick href="/plan" icon={Compass} label="My plan" tint="dawn" />
        <Quick href="/progress" icon={ChartLineUp} label="Progress" tint="mist" />
        <Quick href="/learn" icon={BookOpen} label="Lessons" tint="ember" />
      </nav>

      <Card className="mt-6">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="text-[1.375rem]">Today</h2>
          <p className="text-[0.875rem] font-semibold text-muted">
            {doneCount} of {tasks.length} done
          </p>
        </div>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-surface-2" aria-hidden>
          <div className="h-full rounded-full bg-tide transition-[width] duration-500" style={{ width: `${(doneCount / Math.max(1, tasks.length)) * 100}%` }} />
        </div>
        <ol className="mt-2">
          {tasks.map((t) => (
            <TaskRow key={t.key} t={t} />
          ))}
        </ol>
        {d.mondayNote && (
          <p className="mt-2 border-t border-line pt-3 text-[0.9375rem]">
            <span className="font-semibold">Your change this week:</span> {d.mondayNote}
          </p>
        )}
      </Card>

      <Card className="mt-4">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="text-[1.375rem]">This week</h2>
          <Link href="/progress" className="inline-flex min-h-11 items-center text-[0.9375rem] font-semibold text-tide-ink">
            All progress <span aria-hidden className="ml-1">›</span>
          </Link>
        </div>
        <WeekDots today={d.today} active={d.activeDays} />
        <p className="mt-3 text-[0.9375rem] text-muted">
          {d.streak > 0 && streakMark
            ? `${d.streak}-day practice streak. ${streakMark.daysLeft} more to reach ${streakMark.mark}.`
            : d.streak > 0
              ? `${d.streak}-day practice streak.`
              : "A check-in or a lesson today starts your practice streak."}
          {d.shields > 0 && ` ${d.shields} streak ${d.shields === 1 ? "shield" : "shields"} ready for a missed day.`}
        </p>
      </Card>

      {why && (
        <Card tint="dawn" className="mt-4">
          <div className="flex items-start gap-3">
            <Quotes size={28} weight="fill" color="var(--c-dawn)" aria-hidden className="mt-0.5 shrink-0" />
            <div className="min-w-0">
              <p className="text-[0.8125rem] font-bold tracking-wider text-muted uppercase">Your reason</p>
              <p className="font-display mt-1 text-[1.25rem] leading-snug">{why}</p>
              <Link href="/plan" className="mt-2 inline-flex min-h-11 items-center text-[0.9375rem] font-semibold text-tide-ink">
                Edit your reasons <span aria-hidden className="ml-1">›</span>
              </Link>
            </div>
          </div>
        </Card>
      )}

      {grad && weeklyDue(lastWeekly, grad, d.today) && (
        <Card className="mt-4">
          <h2 className="text-xl">Weekly check-in</h2>
          <p className="text-muted">About 1 minute: slips, strongest urge, stress, sleep, one win.</p>
          <ButtonLink href="/checkin/weekly" full className="mt-4">
            Start
          </ButtonLink>
        </Card>
      )}
      {grad && rescoreDue(lastScore, grad, d.today) && (
        <Card className="mt-4">
          <h2 className="text-xl">Your monthly check-up is ready</h2>
          <p className="text-muted">Six questions, the same ones as day one.</p>
          <ButtonLink href="/rescore" full className="mt-4">
            Start
          </ButtonLink>
        </Card>
      )}

      {manySlips(d.map, d.today) && (
        <Card tint="mist" className="mt-4">
          <p>
            This has been a hard week. That happens, and it doesn&apos;t erase your progress. If you&apos;d like more support, the{" "}
            <Link href="/help" className="font-semibold text-tide-ink underline underline-offset-4">
              Help page
            </Link>{" "}
            explains therapy options and how to find someone who specializes in this.
          </p>
        </Card>
      )}

      {d.backfillDays.length > 0 && (
        <Card className="mt-4">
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

      {backupDue && (
        <Card className="mt-4">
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

  function buildTasks(): Task[] {
    const out: Task[] = [];
    if (!(grad && !morningOn(d.today, grad, settings.maintenanceFrequency))) {
      out.push({
        key: "morning",
        state: d.morningToday ? "done" : "open",
        icon: Sun,
        color: "#C98A1E",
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
              <span className="text-muted">Your if-then plans show here once you write them. Until then, use the Urge button.</span>
            )}
          </div>
        ) : undefined,
      });
    }
    // Today's lesson, while the course runs.
    if (!grad && !d.paused && (d.unit || course.unitDays.at(-1) === d.today)) {
      const doneToday = course.unitDays.at(-1) === d.today && !course.halfDone;
      const name = d.unit ? unitTitle(d.unit, (m, n) => getSession(m, n).title) : null;
      const startable = !!d.unit && (!doneToday || d.canStart);
      out.push({
        key: "lesson",
        state: doneToday ? "done" : "open",
        icon: BookOpen,
        color: "#1F8A7A",
        title: doneToday ? "Today's lesson" : (name ?? "Today's lesson"),
        sub: doneToday ? (startable && name ? `Done · next up: ${name}` : "Done · the next one opens tomorrow") : "Today's lesson · about 3 minutes",
        href: startable ? "/session" : undefined,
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
          <Button small tone={m.done ? "quiet" : "secondary"} onClick={() => setMissionDone(!m.done)}>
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
        : evening
          ? "How did today go? About a minute."
          : `Best around ${clock(settings.eveningTime)}, but open any time.`,
      href: "/checkin/evening",
      cta: "Check in",
    });
    // The first open step is the one to do next.
    const next = out.find((x) => x.state === "open" && (x.href || x.action));
    if (next) next.state = "current";
    return out;
  }
}

/** Clean days in a ring that fills toward the next milestone (7, 30, 90, 180, 365). */
function Hero({ total, streak, light, units }: { total: number; streak: number; light: number; units: string }) {
  const next = CLEAN_MILESTONES.find((m) => m > total) ?? null;
  const prev = [...CLEAN_MILESTONES].reverse().find((m) => m <= total) ?? 0;
  const frac = next ? (total - prev) / (next - prev) : 1;
  // The sky warms from night toward dawn over the first year.
  const dawn = Math.min(1, Math.log1p(total) / Math.log1p(365));
  const R = 54;
  const CIRC = 2 * Math.PI * R;
  return (
    <section
      aria-label="Clean days"
      className="relative overflow-hidden rounded-[28px] text-white shadow-[0_10px_30px_-12px_rgba(15,23,32,0.55)]"
      style={{
        background: `linear-gradient(172deg, #0E1A2B 0%, #18304D 52%, color-mix(in oklab, #2C4766 ${Math.round(100 - dawn * 70)}%, #E09A74) 100%)`,
      }}
      data-hero
    >
      <HeroBackdrop />
      <div className="relative flex items-center gap-5 px-5 pt-6">
        <div className="relative h-[132px] w-[132px] shrink-0">
          <svg viewBox="0 0 132 132" className="h-full w-full -rotate-90" aria-hidden>
            <circle cx="66" cy="66" r={R} fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth="10" />
            <defs>
              <linearGradient id="hero-ring" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#7FE0CF" />
                <stop offset="1" stopColor="#F7CF7C" />
              </linearGradient>
            </defs>
            {frac > 0 && (
              <circle
                cx="66"
                cy="66"
                r={R}
                fill="none"
                stroke="url(#hero-ring)"
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={`${Math.max(0.02, frac) * CIRC} ${CIRC}`}
                className="transition-[stroke-dasharray] duration-700"
              />
            )}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            {total > 0 ? (
              <>
                <span className="font-display text-[2.75rem] leading-none" data-clean-days>
                  {total}
                </span>
                <span className="mt-1 text-[0.8125rem] font-semibold text-white/80">{total === 1 ? "clean day" : "clean days"}</span>
              </>
            ) : (
              <>
                <Moon size={30} weight="fill" color="#F4EEDC" aria-hidden />
                <span className="mt-1 text-[0.8125rem] font-semibold text-white/85">Day 1 tonight</span>
              </>
            )}
          </div>
        </div>
        <div className="min-w-0">
          <p className="text-[0.75rem] font-bold tracking-[0.12em] text-white/70 uppercase">Clean days</p>
          <p className="font-display mt-1 text-[1.25rem] leading-snug">
            {total === 0
              ? "Your first one counts at tonight's check-in."
              : next
                ? `${next - total} ${next - total === 1 ? "day" : "days"} to your ${next}-day mark`
                : "Past a full year"}
          </p>
          <p className="mt-1.5 text-[0.875rem] text-white/70">They add up and never reset.</p>
        </div>
      </div>
      <dl className="relative mx-5 mt-5 mb-16 grid grid-cols-3 rounded-2xl bg-white/10 py-3 backdrop-blur-sm">
        <HeroStat label="Day streak" icon={<Flame size={16} weight="fill" color="#F7B955" aria-hidden />} value={streak > 0 ? String(streak) : "New"} />
        <HeroStat label="Light" icon={<LightIcon size={16} />} value={String(light)} border />
        <HeroStat label="Units done" value={units} border />
      </dl>
    </section>
  );
}

function HeroStat({ label, value, icon, border }: { label: string; value: string; icon?: ReactNode; border?: boolean }) {
  return (
    <div className={`flex flex-col-reverse px-3 text-center ${border ? "border-l border-white/15" : ""}`}>
      <dt className="mt-0.5 text-[0.75rem] font-semibold text-white/70">{label}</dt>
      <dd className="font-display flex items-center justify-center gap-1 text-[1.375rem] leading-tight">
        {icon}
        {value}
      </dd>
    </div>
  );
}

/** Stars, a calm sea along the bottom edge, and a small lit lighthouse on the right. */
function HeroBackdrop() {
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden>
      <svg viewBox="0 0 360 120" preserveAspectRatio="xMaxYMin slice" className="absolute inset-x-0 top-0 h-[120px] w-full">
        <g fill="#F4EEDC">
          {[
            [300, 18, 1.2], [330, 44, 0.8], [250, 30, 0.9], [210, 12, 0.7], [345, 90, 0.7], [180, 40, 0.6], [280, 70, 0.7],
          ].map(([x, y, r]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r={r} opacity="0.7" />
          ))}
        </g>
      </svg>
      <svg viewBox="0 0 360 30" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-[30px] w-full">
        <defs>
          <linearGradient id="hero-sea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#1F4B63" />
            <stop offset="1" stopColor="#0D2232" />
          </linearGradient>
        </defs>
        <path d="M0 6 q30 -4 60 0 t60 0 t60 0 t60 0 t60 0 t60 0 V30 H0 Z" fill="url(#hero-sea)" />
      </svg>
      <svg viewBox="0 0 80 64" className="absolute right-3 bottom-0 h-16 w-20">
        <defs>
          <radialGradient id="hero-lamp">
            <stop offset="0" stopColor="#FFE6A3" stopOpacity="0.85" />
            <stop offset="1" stopColor="#FFE6A3" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="44" cy="20" r="24" fill="url(#hero-lamp)" />
        <path d="M18 60 C24 50 34 47 44 49 C54 47 62 52 70 60 Z" fill="#0F1B28" />
        <path d="M39 51 L41 26 H47 L49 51 Z" fill="#E9E4DA" />
        <path d="M39.7 43 L40.3 37 H47.7 L48.3 43 Z" fill="#C8513F" />
        <rect x="40" y="19" width="8" height="7" rx="1" fill="#FFE3A0" />
        <path d="M39 19 Q44 12 49 19 Z" fill="#1A2633" />
      </svg>
    </div>
  );
}

function Quick({ href, icon: I, label, tint }: { href: string; icon: PhosphorIcon; label: string; tint: "tide" | "dawn" | "mist" | "ember" }) {
  return (
    <Link href={href} className="pressable flex flex-col items-center gap-1.5 rounded-2xl border-2 border-line bg-surface px-1 py-3 text-center">
      <span className="flex h-11 w-11 items-center justify-center rounded-full" style={{ background: `color-mix(in oklab, var(--c-${tint}) 18%, transparent)` }}>
        <I size={24} weight="fill" color={`var(--c-${tint})`} aria-hidden />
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
    <li className="border-b border-line py-3 last:border-b-0" data-step={t.key} data-state={t.state}>
      <div className="flex items-center gap-3">
        <span
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
          style={{ background: done ? t.color : `color-mix(in oklab, ${t.color} 16%, transparent)` }}
        >
          {done ? <Check size={22} weight="bold" color="#fff" aria-hidden /> : <I size={22} weight="fill" color={t.color} aria-hidden />}
        </span>
        <div className="min-w-0 flex-1">
          {current && (
            <p className="text-[0.6875rem] font-extrabold tracking-wider uppercase" style={{ color: t.color }}>
              Up next
            </p>
          )}
          <p className={`leading-snug font-bold ${done ? "text-muted" : ""}`}>{t.title}</p>
          {t.sub && <div className="text-[0.875rem] leading-snug text-muted">{t.sub}</div>}
        </div>
        {!done && t.href && t.cta && (
          <Link
            href={t.href}
            className="pressable inline-flex min-h-11 shrink-0 items-center rounded-xl px-4 text-[0.9375rem] font-bold"
            style={
              current
                ? { background: t.color, color: "#fff", boxShadow: `0 3px 0 0 color-mix(in oklab, ${t.color} 70%, black)` }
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
    <ol className="mt-3 grid grid-cols-7 gap-1 text-center" aria-label="This week">
      {days.map((day, i) => {
        const on = active.has(day);
        const isToday = day === today;
        const future = diffDays(today, day) > 0;
        return (
          <li key={day} className="flex flex-col items-center gap-1">
            <span className={`text-[0.75rem] font-semibold ${isToday ? "text-text" : "text-muted"}`}>{"MTWTFSS"[i]}</span>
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
