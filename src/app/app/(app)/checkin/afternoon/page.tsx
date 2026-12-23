"use client";
/**
 * Afternoon check-in (noon to 6 PM), under a minute: how strong the pull is right now, and whether
 * this morning's plan still stands for tonight. A strong pull points straight to the urge tool.
 */
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button, ButtonLink, Card, Eyebrow, Screen, TextInput, Tiles } from "@/components/ui";
import { CheckinScene } from "@/components/art";
import { CheckinClosed, CheckinResult } from "@/components/checkin-parts";
import { QuizFlow, type QuizStep } from "@/components/quiz";
import { useAppData } from "@/components/shell";
import { saveAfternoon } from "@/lib/actions";
import { isOpen } from "@/lib/checkin-window";
import { todaysPlan, weekTally } from "@/lib/checkin-insights";
import type { AfternoonCheckin } from "@/lib/types";

const PULL: { v: AfternoonCheckin["pull"]; l: string }[] = [
  { v: "calm", l: "Calm. Barely there" },
  { v: "some", l: "Some pull, I can handle it" },
  { v: "strong", l: "Strong right now" },
];

const SAY: Record<AfternoonCheckin["pull"], string> = {
  calm: "A calm afternoon. Keep tonight's plan close; evenings are when it usually counts.",
  some: "Noticing a pull early is the skill. It rises and falls; you don't have to act on it.",
  strong: "A strong pull is worth acting on now, before it builds. The urge tool takes a few minutes.",
};

export default function Afternoon() {
  const router = useRouter();
  const { raw, d, now } = useAppData();
  const prev = d.afternoonToday;
  const plan = todaysPlan(d.morningToday, null);
  const [pull, setPull] = useState<AfternoonCheckin["pull"] | null>(prev?.pull ?? null);
  const [change, setChange] = useState(prev?.plan === "changed");
  const [thenText, setThenText] = useState(prev?.thenText ?? plan?.thenText ?? "");
  const [done, setDone] = useState(false);
  const [gained, setGained] = useState(0);

  if (!isOpen("afternoon", now) && !done) return <CheckinClosed kind="afternoon" now={now} doneNow={false} />;

  const save = async (p: AfternoonCheckin["pull"], changed: boolean) => {
    const keepThen = changed && thenText.trim() && thenText.trim() !== plan?.thenText;
    setGained(await saveAfternoon({ pull: p, plan: !plan ? "none" : keepThen ? "changed" : "keep", thenText: keepThen ? thenText.trim() : undefined }));
    setDone(true);
  };

  if (done && pull) {
    const t = weekTally([...raw.checkins, { kind: "afternoon", day: d.today }], d.today);
    const tonight = todaysPlan(d.morningToday, change && thenText.trim() ? { kind: "afternoon", day: d.today, at: "", pull, plan: "changed", thenText } : null);
    return (
      <CheckinResult
        kind="afternoon"
        headline="Checked in."
        gained={gained}
        lines={[SAY[pull], ...(tonight ? [`Tonight: if ${tonight.ifText}, then ${tonight.thenText}.`] : [])]}
        extra={
          pull === "strong" ? (
            <ButtonLink href="/app/urge" full className="mt-4">
              Open the urge tool
            </ButtonLink>
          ) : undefined
        }
        tally={`Afternoon check-ins: ${t.afternoon} of the last 7 days.`}
        onDone={() => router.replace("/app/me")}
      />
    );
  }

  const steps: QuizStep[] = [
    {
      key: "pull",
      title: "How strong is the pull right now?",
      body: (next) => (
        <Tiles
          label="The pull right now"
          options={PULL.map((p) => p.v)}
          value={pull}
          render={(v) => PULL.find((p) => p.v === v)!.l}
          onChange={(v) => {
            setPull(v);
            if (plan) next();
            else void save(v, false);
          }}
        />
      ),
    },
    ...(plan
      ? [
          {
            key: "plan",
            title: "Is tonight's plan still the right one?",
            body: () => (
              <>
                <Card tint="tide">
                  <Eyebrow>This morning you planned</Eyebrow>
                  <p className="text-[1.0625rem]">
                    <strong>If</strong> {plan.ifText}, <strong>then</strong> {plan.thenText}
                  </p>
                </Card>
                {change ? (
                  <>
                    <div className="mt-4">
                      <TextInput label="Then, instead" value={thenText} onChange={setThenText} maxLength={140} />
                    </div>
                    <Button full className="mt-4" disabled={!thenText.trim() || !pull} onClick={() => save(pull!, true)}>
                      Save
                    </Button>
                  </>
                ) : (
                  <div className="mt-5 flex flex-col gap-3">
                    <Button full disabled={!pull} onClick={() => save(pull!, false)}>
                      Yes, keep it
                    </Button>
                    <Button full tone="secondary" onClick={() => setChange(true)}>
                      Change what I&apos;ll do
                    </Button>
                  </div>
                )}
              </>
            ),
          },
        ]
      : []),
  ];

  return (
    <Screen>
      <QuizFlow art={<CheckinScene kind="afternoon" />} steps={steps} />
    </Screen>
  );
}
