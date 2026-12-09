"use client";
/** Progress: proof it's working, from the user's own logs. No fake numbers: empty states until data exists. */
import { useMemo, useState } from "react";
import { PPCS6_CUTOFF } from "@content/ppcs6";
import { BarChart, Heatmap, LineChart } from "@/components/charts";
import { Button, Card, Empty, PageTitle, Screen, Stat } from "@/components/ui";
import { SunIcon, WaveIcon } from "@/components/art";
import { useAppData } from "@/components/shell";
import { addDays, appDay, diffDays, formatDay } from "@/lib/appday";
import { HEAT_DAYS, HEAT_TIMES, riskHeatmap, weeklySeries } from "@/lib/progress";
import { weekNumbers } from "@/lib/review";
import { skill } from "@/lib/skills";
import type { SkillId } from "@/lib/types";

export default function Progress() {
  const { raw, d } = useAppData();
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
  const heatTotal = heat.flat().reduce((a, b) => a + b, 0);
  const scores = [...raw.scores].sort((a, b) => a.at.localeCompare(b.at));
  const skillRows = (Object.keys(d.stats) as SkillId[]).filter((id) => d.stats[id].uses > 0).sort((a, b) => d.stats[b].score - d.stats[a].score);
  const trend = d.trend;

  return (
    <Screen className="pt-6 pb-40">
      <PageTitle sub="From your own logs, on this device.">Progress</PageTitle>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <Stat icon={<WaveIcon />} value={d.streak || "New"} label={d.streak ? "practice days in a row" : "practice starts today"} />
        <Stat icon={<SunIcon />} value={d.totalClean || "New"} label={d.totalClean ? "total clean days" : "clean days start tonight"} />
        {d.practiceDays > 0 && <Stat value={d.practiceDays} label="practice days in all" small />}
        {d.urgesRidden > 0 && <Stat value={d.urgesRidden} label="urges ridden out" small />}
      </div>

      <Card className="mt-6">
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
          <Empty title="Urge strength">Appears after your first evening check-ins or urge reviews.</Empty>
        )}
      </Card>

      <Card className="mt-4">
        {hasEvenings ? (
          <BarChart title="Lapses per week" summary="Days with a lapse. Fewer is the direction, not zero overnight." labels={labels} values={weeks.map((w) => w.lapses)} max={7} unit="Lapse days" color="var(--c-mist)" />
        ) : (
          <Empty title="Lapses per week">Appears after your first evening check-in.</Empty>
        )}
      </Card>

      <Card className="mt-4">
        {hasPractice ? (
          <BarChart title="Practice days per week" summary="Days you checked in, did a session, or used a tool." labels={labels} values={weeks.map((w) => w.practiceDays)} max={7} unit="Practice days" />
        ) : (
          <Empty title="Practice days per week">Fills in as you check in, do sessions, and use tools.</Empty>
        )}
      </Card>

      <Card className="mt-4">
        {heatTotal >= 3 ? (
          <Heatmap title="Risky times" summary="Urges and slips by day and time. Darker means more." rows={HEAT_DAYS} cols={HEAT_TIMES} grid={heat} />
        ) : (
          <Empty title="Risky times">A map of when urges hit, after a few urge reviews.</Empty>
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
      ["practice days in a row", d.streak],
      ["check-ins this week", n.checkins],
      ["total clean days", d.totalClean],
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
