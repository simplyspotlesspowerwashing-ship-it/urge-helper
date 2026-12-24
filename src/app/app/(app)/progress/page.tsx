"use client";
/** Progress: proof it's working, from the user's own logs. No fake numbers: empty states until data exists. */
import { useMemo, useState } from "react";
import { PPCS6_CUTOFF } from "@content/ppcs6";
import { TIME_BINS, allUrges, byTimeOfDay } from "@/lib/urge-log";
import { BarChart, DiaryChart, HBars, Heatmap, LineChart } from "@/components/charts";
import { diaryDays, moodVsUrges, tally } from "@/lib/diary";
import { patterns } from "@/lib/checkin-insights";
import { BackLink, Button, ButtonLink, Card, PageTitle, Screen } from "@/components/ui";
import { CourseRing, DayCalendar, GhostChart, StatTile } from "@/components/progress-viz";
import { isIntro, isModuleComplete, moduleOrderOf } from "@/lib/calendar";
import { FlameIcon, SunIcon, WaveIcon } from "@/components/art";
import { useAppData } from "@/components/shell";
import { addDays, appDay, diffDays, formatDay } from "@/lib/appday";
import { HEAT_DAYS, HEAT_TIMES, riskHeatmap, weeklySeries } from "@/lib/progress";
import { weekNumbers } from "@/lib/review";
import { findInsight } from "@/lib/trends";
import { skill } from "@/lib/skills";
import { useClientValue } from "@/lib/hooks";
import { RewardGoal } from "@/components/reward-goal";
import { store } from "@/lib/session-store";
import type { SkillId } from "@/lib/types";

export default function Progress() {
  const { raw, d } = useAppData();
  // The outcome that counts after an urge: still clear at the 90-minute check-in.
  const clear90 = useClientValue(() => store.log().filter((x) => !x.practice && x.clear90).length, 0);
  // Only weeks since the person started: no empty history before day one.
  const weeks = useMemo(() => {
    let start = raw.meta.intake ? appDay(new Date(raw.meta.intake.completedAt)) : d.today;
    for (const c of raw.checkins) if (diffDays(c.day, start) > 0) start = c.day;
    for (const sl of raw.slips) if (diffDays(sl.day, start) > 0) start = sl.day;
    return weeklySeries(raw, d.activeDays, d.today, 8).filter((w) => diffDays(start, addDays(w.start, 6)) >= 0);
  }, [raw, d.activeDays, d.today]);
  const hasPractice = weeks.some((w) => w.practiceDays > 0);
  const hasEvenings = raw.checkins.some((c) => c.kind === "evening") || raw.slips.length > 0;
  const heat = useMemo(() => riskHeatmap(raw), [raw]);
  const labels = weeks.map((w) => formatDay(w.start, { month: "short", day: "numeric" }));
  const hasUrges = weeks.some((w) => w.urge != null);
  const tod = useMemo(() => byTimeOfDay(allUrges(raw.meta.urgeLogs ?? [], raw.reviews), addDays(d.today, -29)), [raw.meta.urgeLogs, raw.reviews, d.today]);
  const heatTotal = heat.flat().reduce((a, b) => a + b, 0);
  const scores = [...raw.scores].sort((a, b) => a.at.localeCompare(b.at));
  const skillRows = (Object.keys(d.stats) as SkillId[]).filter((id) => d.stats[id].uses > 0).sort((a, b) => d.stats[b].score - d.stats[a].score);
  const trend = d.trend;
  const insight = useMemo(() => findInsight(d.mornings, d.evenings), [d.mornings, d.evenings]);
  const diary = useMemo(() => diaryDays(d.evenings, d.mornings, d.today, 14), [d.evenings, d.mornings, d.today]);
  const diaryLabels = diary.map((x) => formatDay(x.day, { month: "short", day: "numeric" }));
  const mood = useMemo(() => moodVsUrges(diaryDays(d.evenings, d.mornings, d.today, 60)), [d.evenings, d.mornings, d.today]);
  const recent = useMemo(() => [...d.evenings].sort((a, b) => b.day.localeCompare(a.day)).slice(0, 30), [d.evenings]);
  const triggerBars = tally(recent.filter((e) => e.urges !== "0").map((e) => e.triggers));
  const helpedBars = tally(recent.map((e) => e.helped ?? []));
  const planBars = (["worked", "partly", "no"] as const).map((v) => ({ label: { worked: "Worked", partly: "Partly", no: "Didn't work" }[v], n: recent.filter((e) => e.planResult === v).length }));
  const planTried = planBars.reduce((a, b) => a + b.n, 0);
  const patternLines = patterns(recent);
  const course = d.course;
  // Days of the program; the introduction shares Day 1's day and isn't counted.
  const dayUnits = course ? course.units.filter((u) => !isIntro(u)) : [];
  const levelsDone = course ? dayUnits.filter((u) => course.completed[u.id]).length : 0;
  const unitsDone = course ? moduleOrderOf(course).filter((m) => isModuleComplete(course, m)).length : 0;

  return (
    <Screen className="pt-6 pb-40">
      <BackLink href="/app/me">Me</BackLink>
      <PageTitle sub="From your own logs, on this device.">Progress</PageTitle>

      {course && (
        <Card className="mt-4">
          <CourseRing
            done={levelsDone}
            total={dayUnits.length}
            title={course.graduatedDay ? "Course complete" : `${levelsDone} of ${dayUnits.length} days`}
            sub={course.graduatedDay ? "You finished all six units." : `${unitsDone} of 6 units done. One session a day.`}
          />
        </Card>
      )}

      <div className="mt-4 grid grid-cols-2 gap-3">
        <StatTile icon={<FlameIcon />} color="var(--c-dawn)" value={d.streak || "New"} label={d.streak ? (d.streak === 1 ? "practice day" : "practice days in a row") : "practice starts today"} />
        <StatTile icon={<SunIcon />} color="var(--c-dawn)" value={d.totalClean || "New"} label={d.totalClean ? (d.totalClean === 1 ? "clean day" : "total clean days") : "clean days start tonight"} />
        {d.practiceDays > d.streak && <StatTile icon={<CalIcon />} color="#5b5fa8" value={d.practiceDays} label={d.practiceDays === 1 ? "day practiced" : "days practiced"} />}
        {d.urgesRidden > 0 && <StatTile icon={<WaveIcon />} color="var(--c-ember)" value={d.urgesRidden} label={d.urgesRidden === 1 ? "urge you got through" : "urges you got through"} />}
        {clear90 > 0 && <StatTile icon={<SunIcon />} color="var(--c-tide)" value={clear90} label={clear90 === 1 ? "time still clear 90 minutes later" : "times still clear 90 minutes later"} />}
      </div>

      <RewardGoal goal={raw.meta.reward} total={raw.meta.light?.total ?? 0} />

      <div data-diary-card>
        <Card className="mt-4">
          <DiaryChart days={diary} labels={diaryLabels} />
          {raw.settings.goal === "cutback" && raw.settings.limit && <p className="mt-2 text-[0.9375rem] text-muted">Your limit: {raw.settings.limit}. Slip days show how many times in the table view.</p>}
        </Card>
      </div>

      <div data-patterns>
      <Card className="mt-4">
        <h2 className="font-semibold">Your patterns</h2>
        <p className="text-sm text-muted">Drawn only from what you logged. A pattern needs 3 or more matching days.</p>
        {patternLines.length > 0 ? (
          <ul className="mt-3 flex flex-col gap-2">
            {patternLines.map((l) => (
              <li key={l} className="rounded-xl bg-dawn-soft px-3 py-2 text-[0.9375rem]">
                {l}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-[0.9375rem]">After 5 evening check-ins, the patterns in your answers show here.</p>
        )}
        {mood && (
          <div className="mt-5" data-mood-compare>
            <HBars
              title="Mood and urges"
              summary={mood.low > mood.good ? "On low-mood days your urges ran stronger. Low mood is worth planning for, not just urges." : "Your urges weren't stronger on low-mood days. Something else drives them more."}
              unit="Average strongest urge (0 to 10)"
              items={[
                { label: `Low-mood days (${mood.lowN})`, n: mood.low },
                { label: `Good-mood days (${mood.goodN})`, n: mood.good },
              ]}
              color="var(--c-dawn)"
            />
          </div>
        )}
        {triggerBars.length > 0 && (
          <div className="mt-5">
            <HBars title="What set urges off" summary="Days each trigger came up, from your evening check-ins." items={triggerBars} unit="Days" color="var(--c-mist)" />
          </div>
        )}
        {helpedBars.length > 0 && (
          <div className="mt-5">
            <HBars title="What helped" summary="Days you said each one helped." items={helpedBars} unit="Days" />
          </div>
        )}
        {planTried > 0 && (
          <div className="mt-5">
            <HBars title="When the risky moment came" summary="How your morning plan went, on days the moment came." items={planBars} unit="Days" color="var(--c-dawn)" />
          </div>
        )}
        <ButtonLink href="/app/answers" tone="secondary" full className="mt-5">
          Read everything you&apos;ve written
        </ButtonLink>
        <ButtonLink href="/app/worksheets" tone="secondary" full className="mt-3">
          Worksheets: work through it
        </ButtonLink>
      </Card>
      </div>

      {insight && (
        <Card className="mt-4" tint="dawn">
          <h2 className="font-semibold">A pattern in your check-ins</h2>
          <p className="mt-1">{insight.text}</p>
        </Card>
      )}

      <Card className="mt-4">
        <h2 className="mb-3 font-semibold">{diffDays(d.start, d.today) < 7 ? "Your first week" : "Your weeks"}</h2>
        <DayCalendar today={d.today} start={d.start} map={d.map} active={d.activeDays} />
      </Card>

      <Card className="mt-4">
        {hasUrges ? (
          <LineChart
            title="Urge strength"
            summary={
              trend === "down" ? "Lower than the week before." : trend === "up" ? "Higher than the week before. Worth a look at what changed." : "Weekly average of your strongest urges, 1 to 10."
            }
            labels={labels}
            values={weeks.map((w) => w.urge)}
            max={10}
            unit="Average strength"
          />
        ) : (
          <GhostChart kind="line" title="Urge strength">Your line starts after your first evening check-in.</GhostChart>
        )}
      </Card>

      <Card className="mt-4">
        {hasEvenings ? (
          <BarChart title="Lapses per week" summary={weeks.every((w) => w.lapses === 0) ? "No lapse days logged so far." : "Days with a lapse. Fewer is the direction, not zero overnight."} labels={labels} values={weeks.map((w) => w.lapses)} max={7} unit="Lapse days" color="var(--c-mist)" />
        ) : (
          <GhostChart kind="bar" title="Lapses per week">Fills in after your first evening check-in.</GhostChart>
        )}
      </Card>

      <Card className="mt-4">
        {hasPractice ? (
          <BarChart title="Practice days per week" summary="Days you checked in, did a session, or used a tool." labels={labels} values={weeks.map((w) => w.practiceDays)} max={7} unit="Practice days" />
        ) : (
          <GhostChart kind="bar" title="Practice days per week">Fills in as you check in, do sessions, and use tools.</GhostChart>
        )}
      </Card>

      <Card className="mt-4">
        <div data-time-of-day>
          {tod.total >= 3 ? (
            <BarChart
              title="When urges hit"
              summary={`Urges you logged or rode out, last 30 days, by time of day.${tod.peak ? ` Most often: ${tod.peak}.` : ""}`}
              labels={[...TIME_BINS]}
              xTicks={["12a", "3a", "6a", "9a", "12p", "3p", "6p", "9p"]}
              values={tod.counts}
              max={Math.max(2, ...tod.counts)}
              unit="Urges"
              labelHead="Time of day"
              color="var(--c-dawn)"
            />
          ) : (
            <GhostChart kind="bar" title="When urges hit">
              Fills in after 3 urges, logged with Log an urge on Me or ridden out with the urge helper.
            </GhostChart>
          )}
        </div>
      </Card>

      <Card className="mt-4">
        {heatTotal >= 3 ? (
          <Heatmap title="Risky times" summary="Urges and slips by day and time. Darker means more." rows={HEAT_DAYS} cols={HEAT_TIMES} grid={heat} />
        ) : (
          <GhostChart kind="heat" title="Risky times">A map of when urges hit, after a few urge reviews.</GhostChart>
        )}
      </Card>

      <Card className="mt-4">
        {scores.length > 1 ? (
          <LineChart
            title="Monthly score"
            summary={`PPCS-6, 6 to 42. ${PPCS6_CUTOFF} or more suggests a problem. Lower is better.`}
            labels={scores.map((s) => formatDay(s.day, { month: "short", day: "numeric" }))}
            values={scores.map((s) => s.score)}
            max={42}
            unit="Score"
            color="var(--c-dawn)"
          />
        ) : (
          <>
            <h2 className="font-semibold">Monthly score</h2>
            <p className="mt-1 text-muted">{scores[0] ? `Starting score: ${scores[0].score}. ` : ""}The six questions come back at graduation and then monthly.</p>
          </>
        )}
      </Card>

      <Card className="mt-4">
        <h2 className="font-semibold">Which skills work for you</h2>
        {skillRows.length ? (
          <ul className="mt-3 space-y-3">
            {skillRows.map((id) => {
              const s = d.stats[id];
              const pct = Math.round((s.successes / s.uses) * 100);
              return (
                <li key={id}>
                  <div className="flex justify-between text-[0.9375rem]">
                    <span>{skill(id).name}</span>
                    <span className="text-muted">
                      {s.successes} of {s.uses}
                    </span>
                  </div>
                  <div className="mt-1 h-2 rounded-full bg-surface-2" aria-hidden>
                    <div className="h-2 rounded-full bg-tide" style={{ width: `${pct}%` }} />
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="mt-1 text-muted">After urge reviews, each skill shows how often it brought the urge down.</p>
        )}
      </Card>

      <Postcard />
    </Screen>
  );
}

/** A weekly postcard the user can save as an image. Counts only, no lapses or text. */
function Postcard() {
  const { raw, d } = useAppData();
  const [busy, setBusy] = useState(false);
  const n = weekNumbers(raw, d.today);
  const rows = (
    [
      [d.streak === 1 ? "practice day" : "practice days in a row", d.streak],
      [n.checkins === 1 ? "check-in this week" : "check-ins this week", n.checkins],
      [d.totalClean === 1 ? "clean day" : "total clean days", d.totalClean],
    ] as const
  ).filter(([, v]) => v > 0);
  const save = async () => {
    setBusy(true);
    try {
      const c = document.createElement("canvas");
      c.width = 1080;
      c.height = 1080;
      const g = c.getContext("2d")!;
      g.fillStyle = "#1b2a3a";
      g.fillRect(0, 0, 1080, 1080);
      g.fillStyle = "#e9b98a";
      g.fillRect(0, 760, 1080, 320);
      g.fillStyle = "#1f8a7a";
      g.beginPath();
      g.moveTo(0, 760);
      for (let x = 0; x <= 1080; x += 20) g.lineTo(x, 760 + Math.sin(x / 60) * 18);
      g.lineTo(1080, 1080);
      g.lineTo(0, 1080);
      g.fill();
      g.fillStyle = "#f5f1ea";
      g.font = "700 44px system-ui, sans-serif";
      g.fillText(`Week of ${formatDay(d.today, { month: "long", day: "numeric" })}`, 80, 140);
      const row = (label: string, value: string, y: number) => {
        g.font = "800 120px system-ui, sans-serif";
        g.fillText(value, 80, y);
        g.font = "500 40px system-ui, sans-serif";
        g.fillText(label, 80, y + 56);
      };
      rows.forEach(([label, v], i) => row(label, String(v), 320 + i * 200));
      const blob = await new Promise<Blob | null>((r) => c.toBlob(r, "image/png"));
      if (!blob) return;
      const file = new File([blob], `week-${d.today}.png`, { type: "image/png" });
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file] }).catch(() => undefined);
      } else {
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = file.name;
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      }
    } finally {
      setBusy(false);
    }
  };
  if (rows.length === 0) return null;
  return (
    <Card className="mt-4" tint="dawn">
      <h2 className="font-semibold">This week&rsquo;s postcard</h2>
      <p className="mt-1 text-[0.9375rem]">
        {rows.map(([label, v]) => `${v} ${label}`).join(" · ")}
      </p>
      <p className="mt-1 text-sm text-muted">Saved as an image. It shows only these counts.</p>
      <Button small tone="secondary" className="mt-3" disabled={busy} onClick={save}>
        Save as image
      </Button>
    </Card>
  );
}

function CalIcon() {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
      <rect x="4" y="5" width="16" height="15" rx="3" />
      <path d="M8 3v4M16 3v4M4 10h16" />
    </svg>
  );
}
