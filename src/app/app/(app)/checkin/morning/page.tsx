"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button, Card, Eyebrow, MoodPicker, Screen, Tiles } from "@/components/ui";
import { CheckinScene } from "@/components/art";
import { DoneFill } from "@/components/done-fill";
import { QuizFlow } from "@/components/quiz";
import { useAppData } from "@/components/shell";
import { saveMorning } from "@/lib/actions";
import { matchPlan } from "@/lib/derive";
import type { MorningCheckin } from "@/lib/types";

const SLEEP: { v: MorningCheckin["sleep"]; l: string }[] = [
  { v: "under6", l: "Less than 6 hours" },
  { v: "6to8", l: "6 to 8 hours" },
  { v: "over8", l: "More than 8 hours" },
];
const RISK: { v: MorningCheckin["risk"]; l: string }[] = [
  { v: "low", l: "Calm. Nothing risky coming up" },
  { v: "medium", l: "A few risky moments" },
  { v: "high", l: "Risky. I'll need my plan" },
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
  const [gained, setGained] = useState(0);

  const save = async () => {
    if (!mood || !sleep || !risk) return;
    setGained(await saveMorning({ mood, sleep, risk, planId: chosen?.id ?? null }));
    setDone(true);
  };

  if (done)
    return (
      <Screen>
        <CheckinScene kind="morning" />
        <DoneFill text={`Checked in. Have a steady day.${gained ? ` +${gained} light.` : ""}`} onDone={() => router.replace("/app/me")} />
      </Screen>
    );

  return (
    <Screen>
      <QuizFlow
        art={<CheckinScene kind="morning" />}
        steps={[
          {
            key: "mood",
            title: "How are you feeling this morning?",
            body: (next) => (
              <MoodPicker
                value={mood}
                onChange={(v) => {
                  setMood(v);
                  next();
                }}
              />
            ),
          },
          {
            key: "sleep",
            title: "How much did you sleep last night?",
            body: (next) => (
              <Tiles
                label="Sleep"
                options={SLEEP.map((s) => s.v)}
                value={sleep}
                render={(v) => SLEEP.find((s) => s.v === v)!.l}
                onChange={(v) => {
                  setSleep(v);
                  next();
                }}
              />
            ),
          },
          {
            key: "risk",
            title: "How risky does today look?",
            sub: "Think about where you'll be, who you'll be with, and how you feel.",
            body: (next) => (
              <Tiles
                label="Risk today"
                options={RISK.map((r) => r.v)}
                value={risk}
                render={(v) => RISK.find((r) => r.v === v)!.l}
                onChange={(v) => {
                  setRisk(v);
                  next();
                }}
              />
            ),
          },
          {
            key: "plan",
            title: chosen ? "Your plan for today" : "All set",
            sub: chosen ? "If the risky moment comes, this is what you'll do." : "You can add if-then plans in My plan.",
            body: () => (
              <>
                {chosen && (
                  <Card tint="tide">
                    <Eyebrow>If, then</Eyebrow>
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
                )}
                <Button full className="mt-6" disabled={!mood || !sleep || !risk} onClick={save}>
                  Check in
                </Button>
              </>
            ),
          },
        ]}
      />
    </Screen>
  );
}
