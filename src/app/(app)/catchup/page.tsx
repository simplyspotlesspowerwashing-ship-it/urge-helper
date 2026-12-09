"use client";
/** Two-minute catch-up after time away or a pause. Never a guilt message; nothing counts as missed. */
import { useRouter } from "next/navigation";
import { useState } from "react";
import { getSession, PLACES } from "@content/course";
import type { ModuleNumber } from "@content/types";
import { Button, Card, Eyebrow, Screen, Tiles } from "@/components/ui";
import { useAppData } from "@/components/shell";
import { finishCatchUp } from "@/lib/actions";
import { unitTitle } from "@/lib/calendar";
import { matchPlan } from "@/lib/derive";

export default function CatchUp() {
  const { raw, d, now } = useAppData();
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [how, setHow] = useState<string | null>(null);
  const plan = matchPlan(raw.plans, now);
  const why = raw.meta.reasons?.[0] ?? raw.meta.values?.ranked?.[0] ?? raw.meta.valueCard;
  const unit = d.unit;
  const done = async () => {
    await finishCatchUp();
    router.replace(how === "hard" ? "/slip" : "/course");
  };
  return (
    <Screen className="pt-10 pb-16">
      {step === 0 && (
        <div>
          <h1 className="font-display text-[1.75rem]">Welcome back.</h1>
          <p className="mt-3 text-[1.0625rem]">The course waited for you. Nothing was marked missed. Two minutes, then you pick up where you left off.</p>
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
