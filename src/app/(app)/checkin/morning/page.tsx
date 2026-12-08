"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { BackLink, Button, Card, Eyebrow, MoodPicker, Screen, Tiles } from "@/components/ui";
import { CheckinScene } from "@/components/art";
import { DoneFill } from "@/components/done-fill";
import { useAppData } from "@/components/shell";
import { saveMorning } from "@/lib/actions";
import { matchPlan } from "@/lib/derive";
import type { MorningCheckin } from "@/lib/types";

const SLEEP: { v: MorningCheckin["sleep"]; l: string }[] = [
  { v: "under6", l: "Under 6 hours" },
  { v: "6to8", l: "6–8 hours" },
  { v: "over8", l: "Over 8 hours" },
];
const RISK: { v: MorningCheckin["risk"]; l: string }[] = [
  { v: "low", l: "Low" },
  { v: "medium", l: "Medium" },
  { v: "high", l: "High" },
];

export default function Morning() {
  const router = useRouter();
  const { raw, d, now } = useAppData();
  const prev = d.morningToday;
  const [mood, setMood] = useState<number | null>(prev?.mood ?? null);
  const [sleep, setSleep] = useState<MorningCheckin["sleep"] | null>(prev?.sleep ?? null);
  const [risk, setRisk] = useState<MorningCheckin["risk"] | null>(prev?.risk ?? null);
  const live = raw.plans.filter((p) => !p.archived);
  const suggested = matchPlan(live, now, risk ? [risk] : []);
  const [planId, setPlanId] = useState<number | null>(prev?.planId ?? null);
  const chosen = live.find((p) => p.id === planId) ?? suggested;
  const [done, setDone] = useState(false);

  const save = async () => {
    if (!mood || !sleep || !risk) return;
    await saveMorning({ mood, sleep, risk, planId: chosen?.id ?? null });
    setDone(true);
  };

  return (
    <Screen>
      <BackLink href="/today" />
      <CheckinScene kind="morning" />
      <h1 className="mt-5 text-[1.75rem]">Morning check-in</h1>
      {done ? (
        <DoneFill text="Checked in. Have a steady day." onDone={() => router.replace("/today")} />
      ) : (
        <>
          <section className="mt-6">
            <h2 className="mb-3 text-lg">How&apos;s your mood?</h2>
            <MoodPicker value={mood} onChange={setMood} />
          </section>
          <section className="mt-6">
            <h2 className="mb-3 text-lg">How long did you sleep?</h2>
            <Tiles label="Sleep" options={SLEEP.map((s) => s.v)} value={sleep} onChange={setSleep} render={(v) => SLEEP.find((s) => s.v === v)!.l} columns={3} />
          </section>
          <section className="mt-6">
            <h2 className="mb-3 text-lg">Risk today</h2>
            <Tiles label="Risk today" options={RISK.map((r) => r.v)} value={risk} onChange={setRisk} render={(v) => RISK.find((r) => r.v === v)!.l} columns={3} />
          </section>
          {chosen && (
            <section className="mt-6">
              <Card tint="tide">
                <Eyebrow>Today&apos;s plan</Eyebrow>
                <p className="text-[1.0625rem]">
                  <strong>If</strong> {chosen.ifText}, <strong>then</strong> {chosen.thenText}
                </p>
                {live.length > 1 && (
                  <Button
                    small
                    tone="quiet"
                    className="mt-1"
                    onClick={() => {
                      const i = live.findIndex((p) => p.id === chosen.id);
                      setPlanId(live[(i + 1) % live.length].id ?? null);
                    }}
                  >
                    Swap for another plan
                  </Button>
                )}
              </Card>
            </section>
          )}
          <Button full className="mt-8" disabled={!mood || !sleep || !risk} onClick={save}>
            {chosen ? "Confirm plan and check in" : "Check in"}
          </Button>
        </>
      )}
    </Screen>
  );
}
