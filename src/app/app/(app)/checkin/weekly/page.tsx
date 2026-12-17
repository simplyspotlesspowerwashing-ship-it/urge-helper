"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button, MoodPicker, NumberPad, Screen, TextInput, Tiles } from "@/components/ui";
import { QuizFlow, type QuizStep } from "@/components/quiz";
import { DoneFill } from "@/components/done-fill";
import { saveWeekly } from "@/lib/actions";
import type { WeeklyCheckin } from "@/lib/types";

/**
 * Maintenance weekly check-in: lapses, strongest urge, stress, sleep, one win, plus the one
 * mood question used as a distress check (SPEC.md "Safety").
 */
export default function Weekly() {
  const router = useRouter();
  const [lapses, setLapses] = useState<number | null>(null);
  const [strongest, setStrongest] = useState<number | null>(null);
  const [stress, setStress] = useState<number | null>(null);
  const [sleep, setSleep] = useState<WeeklyCheckin["sleep"] | null>(null);
  const [mood, setMood] = useState<number | null>(null);
  const [win, setWin] = useState("");
  const [done, setDone] = useState(false);
  const valid = lapses !== null && stress !== null && sleep !== null && mood !== null;

  const save = async () => {
    if (!valid) return;
    await saveWeekly({ lapses: lapses!, strongest, stress: stress!, sleep: sleep!, mood: mood!, win: win.trim() });
    // Very low mood shows the Help page with crisis resources.
    if (mood === 1) router.replace("/app/help?from=checkin");
    else setDone(true);
  };

  if (done)
    return (
      <Screen>
        <DoneFill text="Logged. See you next week." onDone={() => router.replace("/app/me")} />
      </Screen>
    );

  const steps: QuizStep[] = [
    {
      key: "lapses",
      title: "How many times did you slip in the last 7 days?",
      body: (next) => (
        <Tiles
          label="Slips"
          options={[0, 1, 2, 3, 4]}
          value={lapses}
          render={(n) => ["None", "Once", "Twice", "3 times", "4 or more"][n]}
          onChange={(v) => {
            setLapses(v);
            next();
          }}
        />
      ),
    },
    {
      key: "strongest",
      title: "How strong was your strongest urge this week?",
      sub: "1 is barely there, 10 is overwhelming.",
      body: (next) => (
        <>
          <NumberPad
            label="Strongest urge"
            value={strongest}
            onChange={(v) => {
              setStrongest(v);
              next();
            }}
          />
          <Button
            full
            tone="quiet"
            className="mt-3"
            onClick={() => {
              setStrongest(null);
              next();
            }}
          >
            I had no urges
          </Button>
        </>
      ),
    },
    {
      key: "stress",
      title: "How stressed were you this week?",
      body: (next) => (
        <Tiles
          label="Stress"
          options={[1, 2, 3, 4, 5]}
          value={stress}
          render={(n) => ["Not at all", "A little", "Somewhat", "Very", "Extremely"][n - 1]}
          onChange={(v) => {
            setStress(v);
            next();
          }}
        />
      ),
    },
    {
      key: "sleep",
      title: "How much did you sleep on most nights?",
      body: (next) => (
        <Tiles
          label="Sleep"
          options={["under6", "6to8", "over8"] as const}
          value={sleep}
          render={(v) => ({ under6: "Less than 6 hours", "6to8": "6 to 8 hours", over8: "More than 8 hours" })[v]}
          onChange={(v) => {
            setSleep(v);
            next();
          }}
        />
      ),
    },
    {
      key: "mood",
      title: "How has your mood been this week?",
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
      key: "win",
      title: "What's one thing that went well this week?",
      sub: "Optional. Small counts.",
      body: () => (
        <>
          <TextInput label="One win" value={win} onChange={setWin} maxLength={140} />
          <Button full className="mt-4" disabled={!valid} onClick={save}>
            Save
          </Button>
        </>
      ),
    },
  ];

  return (
    <Screen>
      <QuizFlow steps={steps} />
    </Screen>
  );
}
