"use client";
/**
 * Morning check-in, "Plan the day" (4 AM to noon): mood and sleep, then the day's riskiest moment,
 * an if-then for it in their own words, and a forecast the evening comes back to.
 */
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button, MoodPicker, NumberPad, Screen, TextInput, Tiles } from "@/components/ui";
import { CheckinScene } from "@/components/art";
import { CheckinClosed, CheckinResult } from "@/components/checkin-parts";
import { QuizFlow } from "@/components/quiz";
import { useAppData } from "@/components/shell";
import { saveMorning } from "@/lib/actions";
import { matchPlan } from "@/lib/derive";
import { isOpen } from "@/lib/checkin-window";
import { riskOf, weekTally } from "@/lib/checkin-insights";
import type { MorningCheckin } from "@/lib/types";

const SLEEP: { v: MorningCheckin["sleep"]; l: string }[] = [
  { v: "under6", l: "Less than 6 hours" },
  { v: "6to8", l: "6 to 8 hours" },
  { v: "over8", l: "More than 8 hours" },
];

const MOMENTS = ["Tonight, in bed with my phone", "After work, home alone", "Late at night, when I can't sleep", "A stretch with nothing planned", "After a stressful moment"];

/** "Tonight, in bed with my phone" becomes the if-clause "it's tonight, in bed with my phone". */
function ifFrom(moment: string): string {
  const m = moment.trim().replace(/[.!]+$/, "");
  if (!m) return "";
  return `it's ${m.charAt(0).toLowerCase()}${m.slice(1)}`;
}

export default function Morning() {
  const router = useRouter();
  const { raw, d, now } = useAppData();
  const prev = d.morningToday;
  const live = raw.plans.filter((p) => !p.archived);
  const [mood, setMood] = useState<number | null>(prev?.mood ?? null);
  const [sleep, setSleep] = useState<MorningCheckin["sleep"] | null>(prev?.sleep ?? null);
  const [moment, setMoment] = useState(prev?.riskMoment ?? "");
  const [quiet, setQuiet] = useState(prev ? !prev.riskMoment : false);
  const [planId, setPlanId] = useState<number | null>(prev?.planId ?? null);
  const suggested = live.find((p) => p.id === planId) ?? matchPlan(live, now, []);
  const [ifText, setIfText] = useState(prev?.ifText ?? "");
  const [thenText, setThenText] = useState(prev?.thenText ?? "");
  const [forecast, setForecast] = useState<number | null>(prev?.forecast ?? null);
  const [done, setDone] = useState(false);
  const [gained, setGained] = useState(0);

  if (!isOpen("morning", now) && !done) return <CheckinClosed kind="morning" now={now} doneNow={false} />;

  const fillPlan = (m: string) => {
    // Their saved plan's "then" is a good start; the "if" comes from the moment they just named.
    if (!ifText.trim()) setIfText(ifFrom(m) || suggested?.ifText || "");
    if (!thenText.trim() && suggested) {
      setThenText(suggested.thenText);
      setPlanId(suggested.id ?? null);
    }
  };

  const save = async () => {
    if (!mood || !sleep || forecast === null) return;
    const planned = !quiet && ifText.trim() && thenText.trim();
    setGained(
      await saveMorning({
        mood,
        sleep,
        risk: riskOf(forecast),
        planId: planned ? planId : null,
        riskMoment: quiet ? "" : moment.trim(),
        ifText: planned ? ifText.trim() : "",
        thenText: planned ? thenText.trim() : "",
        forecast,
      }),
    );
    setDone(true);
  };

  if (done) {
    const t = weekTally([...raw.checkins, { kind: "morning", day: d.today }], d.today);
    const planned = !quiet && ifText.trim() && thenText.trim();
    return (
      <CheckinResult
        kind="morning"
        headline={planned ? "Your day is planned." : "Checked in. Have a steady day."}
        gained={gained}
        lines={[
          ...(planned ? [`If ${ifText.trim()}, then ${thenText.trim()}.`, "It shows in the urge tool today, and tonight's check-in asks how it went."] : []),
          `You put the risk of a slip at ${forecast}/10. Tonight you'll see how that compares.`,
        ]}
        tally={`Mornings planned: ${t.morning} of the last 7 days.`}
        onDone={() => router.replace("/app/me")}
      />
    );
  }

  const canPlan = ifText.trim() && thenText.trim();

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
            key: "moment",
            title: "When is the riskiest moment today likely to be?",
            sub: "The time, the place, what you'll be doing. Knowing it ahead is half the plan.",
            body: (next) => (
              <>
                <TextInput label="The riskiest moment" value={moment} onChange={setMoment} placeholder="For example: tonight, in bed with my phone" maxLength={120} />
                <div className="mt-3 flex flex-wrap gap-2">
                  {MOMENTS.map((m) => (
                    <Button key={m} small tone="secondary" onClick={() => setMoment(m)}>
                      {m}
                    </Button>
                  ))}
                </div>
                <Button
                  full
                  className="mt-5"
                  disabled={!moment.trim()}
                  onClick={() => {
                    setQuiet(false);
                    fillPlan(moment);
                    next();
                  }}
                >
                  Continue
                </Button>
                <Button
                  full
                  tone="quiet"
                  className="mt-2"
                  onClick={() => {
                    setQuiet(true);
                    next();
                  }}
                >
                  Nothing stands out today
                </Button>
              </>
            ),
          },
          ...(quiet
            ? []
            : [
                {
                  key: "plan",
                  title: "Your plan for that moment",
                  sub: "Write it so you could follow it half-asleep: one clear action.",
                  body: (next: () => void) => (
                    <>
                      <TextInput label="If" value={ifText} onChange={setIfText} placeholder="it's late and I'm in bed with my phone" maxLength={140} />
                      <div className="mt-3">
                        <TextInput label="Then" value={thenText} onChange={setThenText} placeholder="I put the phone on the charger in the hall" maxLength={140} />
                      </div>
                      {live.length > 0 && (
                        <Button
                          small
                          tone="quiet"
                          className="mt-2"
                          onClick={() => {
                            const i = live.findIndex((p) => p.id === planId);
                            const p = live[(i + 1) % live.length];
                            setPlanId(p.id ?? null);
                            setThenText(p.thenText);
                          }}
                        >
                          Use one of my saved plans
                        </Button>
                      )}
                      <Button full className="mt-5" disabled={!canPlan} onClick={next}>
                        Continue
                      </Button>
                    </>
                  ),
                },
              ]),
          {
            key: "forecast",
            title: "How likely is a slip today?",
            sub: "0 is no chance, 10 is very likely. Tonight you'll compare it with how the day went.",
            body: () => (
              <>
                <NumberPad label="Chance of a slip" from={0} to={10} value={forecast} onChange={setForecast} />
                <Button full className="mt-6" disabled={!mood || !sleep || forecast === null} onClick={save}>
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
