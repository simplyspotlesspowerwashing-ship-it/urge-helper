"use client";
import { useQueryParam } from "@/lib/hooks";
import { PLACES, BOOSTERS } from "@content/course";
import { Button, ButtonLink, Card, Eyebrow } from "@/components/ui";
import { Celebration } from "@/components/celebrate";
import { useAppData } from "@/components/shell";
import { diffDays, addDays } from "@/lib/appday";
import { CLEAN_MILESTONES, newMilestones, STREAK_MILESTONES } from "@/lib/counters";
import { returnModule, warningSigns, WARNING_TEXT } from "@/lib/adaptive";
import { boosterDue, boosterIndex } from "@/lib/maintenance";
import { returnToModule, setMissionDone } from "@/lib/actions";
import { setMeta, updateMeta } from "@/lib/db";

/**
 * The cards above the level path on Learn: celebrations, today's mission, welcome, catch-up,
 * pause, and the maintenance lessons after graduation. The Me tab's dashboard is dashboard.tsx.
 */
export function Home() {
  const { raw, d } = useAppData();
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

  // Maintenance pieces.
  const grad = course.graduatedDay;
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


  return (
    <>
      {celebrate && <Celebration kind={celebrate.kind} value={celebrate.value} onClose={closeCelebration} />}

      {meta.mission && meta.mission.day === d.today && (
        <Card tint={meta.mission.done ? undefined : "dawn"} className="mb-4">
          <p className="text-[0.8125rem] font-bold text-muted">Today&rsquo;s mission</p>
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

      {welcome && (
        <Card tint="tide" className="anim-rise mb-4">
          <p className="font-display text-xl">Your plan is ready.</p>
          <p className="mt-1">Tap START for a short introduction, then Day 1. Each day takes about 10 to 15 minutes, and your place saves as you go. Your morning and evening check-ins are in the Me tab.</p>
        </Card>
      )}

      {d.needsReentry && !d.paused && (
        <Card tint="dawn" className="mb-4">
          <p className="font-display text-xl">Welcome back.</p>
          <p className="mt-1">Nothing was marked as missed. A 2-minute catch-up picks up where you left off.</p>
          <ButtonLink href="/app/catchup" full className="mt-4">
            Catch up
          </ButtonLink>
        </Card>
      )}
      {course.catchUpPending && !d.needsReentry && !d.paused && (
        <Card tint="dawn" className="mb-4">
          <p className="font-display text-xl">You&apos;re back from a pause.</p>
          <p className="mt-1">A 2-minute catch-up first, then the course continues where you left it.</p>
          <ButtonLink href="/app/catchup" full className="mt-4">
            Catch up
          </ButtonLink>
        </Card>
      )}

      {d.paused && (
        <Card className="mb-4">
          <h2 className="text-xl">Course paused</h2>
          <p className="text-muted">Your sessions stay where you left them. Check-ins, tools, and the Urge button still work.</p>
          <ButtonLink href="/app/settings#program" small tone="secondary" className="mt-3">
            Resume in Settings
          </ButtonLink>
        </Card>
      )}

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
      {grad && booster && !maint.returnModule && (
        <Card className="mb-4">
          <Eyebrow>This month&apos;s booster</Eyebrow>
          <h2 className="text-xl">{BOOSTERS[boosterIndex(booster) - 1].title}</h2>
          <p className="text-muted">3 minutes or less.</p>
          <ButtonLink href={`/app/booster?m=${booster}`} full className="mt-4">
            Open
          </ButtonLink>
        </Card>
      )}
      {grad && (
        <Card tint="mist" className="mb-4">
          <h2 className="text-xl">Daily practice, optional</h2>
          <p className="text-muted">3 minutes of {["movement", "box breathing", "a body scan"][diffDays(grad, d.today) % 3]}.</p>
          <ButtonLink href={`/app/tools?practice=${["move", "boxBreathing", "bodyScan"][diffDays(grad, d.today) % 3]}`} tone="secondary" full className="mt-4">
            Practice
          </ButtonLink>
        </Card>
      )}

    </>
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
