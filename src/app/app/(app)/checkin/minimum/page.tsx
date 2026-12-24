"use client";
/**
 * Minimum day: the one-minute evening check-in for a bad or busy day. Slip or not, mood, the
 * strongest urge, and one thing for tomorrow. It counts as showing up, so a hard day doesn't
 * become a missed day, which is how drifting away usually starts.
 */
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button, ButtonLink, MoodPicker, NumberPad, Screen, TextInput, Tiles } from "@/components/ui";
import { CheckinScene } from "@/components/art";
import { CheckinClosed, CheckinResult } from "@/components/checkin-parts";
import { useAppData } from "@/components/shell";
import { saveEvening } from "@/lib/actions";
import { isOpen } from "@/lib/checkin-window";
import { matchPlan } from "@/lib/derive";
import { bucket, urgesOn } from "@/lib/urge-log";

export default function Minimum() {
  const router = useRouter();
  const { raw, d, now } = useAppData();
  const [day] = useState<string | null>(() => (isOpen("evening", now) ? d.today : (d.backfillDays[0] ?? null)));
  const plan = matchPlan(raw.plans, now);
  const [slip, setSlip] = useState<"No" | "Yes" | null>(null);
  const [uses, setUses] = useState<"1" | "2" | "3 or more" | null>(null);
  const [mood, setMood] = useState<number | null>(null);
  const [urge, setUrge] = useState<number | null>(() => (day ? urgesOn(raw.meta.urgeLogs ?? [], raw.reviews, day).strongest : null));
  const [tomorrow, setTomorrow] = useState(plan ? `If ${plan.ifText}, then ${plan.thenText}` : "");
  const [gained, setGained] = useState<number | null>(null);
  // Routes keep their state across navigations; don't show yesterday's result on a later visit.
  useEffect(() => () => setGained(null), []);

  if (!day) return <CheckinClosed kind="evening" now={now} doneNow={false} />;
  if (gained !== null)
    return (
      <CheckinResult
        kind="evening"
        headline="Minimum day done. You showed up."
        gained={gained}
        lines={[tomorrow.trim() ? `Tomorrow: ${tomorrow.trim()}` : "Tomorrow is a new day of practice.", "On a hard day, this is enough. It keeps the day logged and the thread unbroken."]}
        tally=""
        extra={
          slip === "Yes" ? (
            <ButtonLink href="/app/slip" tone="secondary" full className="mt-4">
              Set a plan for tonight, so one slip stays one
            </ButtonLink>
          ) : undefined
        }
        onDone={() => router.replace("/app/me")}
      />
    );

  const ready = slip && (slip === "No" || uses) && mood !== null && urge !== null;
  return (
    <Screen className="pt-6 pb-24">
      <CheckinScene kind="evening" />
      <div data-minimum>
        <h1 className="font-display mt-4 text-[1.75rem] leading-tight">The one-minute check-in</h1>
        <p className="mt-1 text-muted">For a hard or busy day. It counts as your evening check-in.</p>

        <p className="mt-6 mb-2 font-semibold">Did you slip today?</p>
        <Tiles label="Slip" options={["No", "Yes"] as const} value={slip} onChange={setSlip} columns={2} />
        {slip === "Yes" && (
          <>
            <p className="mt-4 mb-2 font-semibold">How many times?</p>
            <Tiles label="Times" options={["1", "2", "3 or more"] as const} value={uses} onChange={setUses} columns={3} />
          </>
        )}

        <p className="mt-6 mb-2 font-semibold">Your mood today</p>
        <MoodPicker value={mood} onChange={setMood} />

        <p className="mt-6 mb-2 font-semibold">Strongest urge today (0 = none)</p>
        <NumberPad label="Strongest urge" value={urge} onChange={setUrge} from={0} to={10} />

        <div className="mt-6">
          <TextInput label="One thing for tomorrow" value={tomorrow} onChange={setTomorrow} maxLength={200} placeholder="Phone on the charger in the hall by 11" />
        </div>

        <Button
          full
          className="mt-6"
          disabled={!ready}
          onClick={async () => {
            const n = await saveEvening({
              day,
              lapse: slip === "Yes",
              uses: slip === "Yes" ? (uses === "3 or more" ? 3 : Number(uses)) : 0,
              urges: urge === 0 ? "0" : bucket(Math.max(1, urgesOn(raw.meta.urgeLogs ?? [], raw.reviews, day).count)),
              strongest: urge === 0 ? null : urge,
              mood: mood!,
              triggers: [],
              halt: [],
              win: "",
              minimum: true,
              tomorrow: tomorrow.trim() || undefined,
            });
            setGained(n);
          }}
        >
          Save
        </Button>
        <p className="mt-4 text-center text-[0.9375rem] text-muted">
          Have a few more minutes?{" "}
          <a href="#" className="font-semibold text-tide-ink underline underline-offset-4" onClick={(e) => (e.preventDefault(), router.replace("/app/checkin/evening"))}>
            Do the full check-in
          </a>
        </p>
      </div>
    </Screen>
  );
}
