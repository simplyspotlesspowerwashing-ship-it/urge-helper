"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { BackLink, Button, MoodPicker, Screen, Slider, TextInput, Tiles } from "@/components/ui";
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
    if (mood === 1) router.replace("/help?from=checkin");
    else setDone(true);
  };

  return (
    <Screen>
      <BackLink href="/today" />
      <h1 className="text-[1.75rem]">Weekly check-in</h1>
      <p className="text-muted">About the last 7 days.</p>
      {done ? (
        <DoneFill text="Logged. See you next week." onDone={() => router.replace("/today")} />
      ) : (
        <>
          <section className="mt-6">
            <h2 className="mb-3 text-lg">Slips this week</h2>
            <Tiles label="Slips" options={[0, 1, 2, 3, 4]} value={lapses} onChange={setLapses} render={(n) => (n === 4 ? "4+" : String(n))} columns={3} />
          </section>
          <section className="mt-6">
            <Slider label="Strongest urge this week" value={strongest} onChange={setStrongest} lowLabel="1 mild" highLabel="10 overwhelming" />
          </section>
          <section className="mt-2">
            <h2 className="mb-3 text-lg">Stress level</h2>
            <Tiles label="Stress" options={[1, 2, 3, 4, 5]} value={stress} onChange={setStress} render={(n) => ["1 Low", "2", "3", "4", "5 High"][n - 1]} columns={3} />
          </section>
          <section className="mt-6">
            <h2 className="mb-3 text-lg">Sleep, most nights</h2>
            <Tiles
              label="Sleep"
              options={["under6", "6to8", "over8"] as const}
              value={sleep}
              onChange={setSleep}
              render={(v) => ({ under6: "Under 6 h", "6to8": "6–8 h", over8: "Over 8 h" })[v]}
              columns={3}
            />
          </section>
          <section className="mt-6">
            <h2 className="mb-3 text-lg">How has your mood been?</h2>
            <MoodPicker value={mood} onChange={setMood} />
          </section>
          <section className="mt-6">
            <TextInput label="One win (optional)" value={win} onChange={setWin} maxLength={140} />
          </section>
          <Button full className="mt-6" disabled={!valid} onClick={save}>
            Save
          </Button>
        </>
      )}
    </Screen>
  );
}
