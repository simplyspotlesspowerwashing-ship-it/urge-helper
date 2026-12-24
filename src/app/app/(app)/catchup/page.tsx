"use client";
/** Two-minute catch-up after time away or a pause. Never a guilt message; nothing counts as missed. */
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { getSession, PLACES } from "@content/course";
import type { ModuleNumber } from "@content/types";
import { Button, Card, Eyebrow, Screen, TagPicker, TextInput, Tiles } from "@/components/ui";
import { useAppData } from "@/components/shell";
import { finishCatchUp, savePlan } from "@/lib/actions";
import { updateMeta } from "@/lib/db";
import { unitTitle } from "@/lib/calendar";
import { matchPlan } from "@/lib/derive";

const AFTER_SLIP = "A slip, then I stayed away";
const BLOCKERS = ["Busy or tired", "Forgot", "A hard day or low mood", AFTER_SLIP, "It felt like too much", "Felt fine, didn't seem needed"];

export default function CatchUp() {
  const { raw, d, now } = useAppData();
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [how, setHow] = useState<string | null>(null);
  const [blockers, setBlockers] = useState<string[]>([]);
  const [ifText, setIf] = useState(raw.meta.checkinCue?.cue ? raw.meta.checkinCue.cue.replace(/^when\s+/i, "") : "it's evening and I haven't checked in");
  const [thenText, setThen] = useState("I open the app and do the 2-minute check-in");
  // Routes keep their state across navigations; a later catch-up starts from the first question.
  useEffect(
    () => () => {
      setStep(0);
      setHow(null);
      setBlockers([]);
    },
    [],
  );
  const plan = matchPlan(raw.plans, now);
  const why = raw.meta.reasons?.[0] ?? raw.meta.values?.ranked?.[0] ?? raw.meta.valueCard;
  const unit = d.unit;
  const done = async () => {
    if (ifText.trim() && thenText.trim()) await savePlan({ ifText: ifText.trim(), thenText: thenText.trim(), source: "user", tags: [] });
    await updateMeta("reentries", (r) => [...(r ?? []), { at: new Date().toISOString(), how: how ?? "", blockers }]);
    await finishCatchUp();
    router.replace(how === "hard" ? "/app/slip" : "/app/course");
  };
  return (
    <Screen className="pt-10 pb-16">
      {step === 0 && (
        <div>
          <h1 className="font-display text-[1.75rem]">Welcome back.</h1>
          <p className="mt-3 text-[1.0625rem]">Nothing was marked as missed. You pick up right where you left off.</p>
          <p className="mt-6 mb-2 font-semibold">How have things been?</p>
          <Tiles
            label="How have things been"
            options={["good", "mixed", "hard"] as const}
            value={how as "good" | null}
            onChange={setHow}
            render={(v) => ({ good: "Mostly fine", mixed: "Up and down", hard: "I slipped, and want to look at it" })[v]}
          />
          <Button full className="mt-8" disabled={!how} onClick={() => setStep(1)}>
            Continue
          </Button>
        </div>
      )}
      {step === 1 && (
        <div data-catchup-blockers>
          <h1 className="font-display text-[1.75rem]">What got in the way?</h1>
          <p className="mt-2 text-muted">Pick any that fit. This is information, not a verdict.</p>
          <div className="mt-4">
            <TagPicker label="What got in the way" options={BLOCKERS} value={blockers} onChange={setBlockers} />
          </div>
          {(how === "hard" || blockers.includes(AFTER_SLIP)) && (
            <Card tint="dawn" className="mt-4" as="div">
              <p>
                Stepping away after a slip is a common way one slip turns into a run. Coming back now, before the next one, is the best
                chance to stop it.
              </p>
            </Card>
          )}
          <Button full className="mt-8" onClick={() => setStep(2)}>
            Continue
          </Button>
        </div>
      )}
      {step === 2 && (
        <div data-catchup-restart>
          <h1 className="font-display text-[1.75rem]">One plan for restarting</h1>
          <p className="mt-2 text-muted">Small enough to do on a bad day. It goes into your plans.</p>
          <div className="mt-4">
            <TextInput label="If" value={ifText} onChange={setIf} maxLength={140} />
            <TextInput label="Then" value={thenText} onChange={setThen} maxLength={140} />
          </div>
          <Button full className="mt-6" disabled={!ifText.trim() || !thenText.trim()} onClick={() => setStep(3)}>
            Save the plan
          </Button>
        </div>
      )}
      {step === 3 && (
        <div>
          <Eyebrow>Your why</Eyebrow>
          <p className="font-display text-[1.5rem]">{why ?? "Think of the reason you started."}</p>
          {plan && (
            <Card className="mt-6">
              <p className="text-sm text-muted">Your plan for this time of day</p>
              <p className="mt-1">
                If {plan.ifText}, then {plan.thenText}
              </p>
            </Card>
          )}
          {unit && (
            <p className="mt-6 text-muted">
              Next: {unitTitle(unit, (m, n) => getSession(m, n).title)}
              {unit.module ? `, at ${PLACES[unit.module as ModuleNumber].place}` : ""}.
            </p>
          )}
          <Button full className="mt-8" onClick={done}>
            {how === "hard" ? "Look at what happened" : "Back to today"}
          </Button>
        </div>
      )}
    </Screen>
  );
}
