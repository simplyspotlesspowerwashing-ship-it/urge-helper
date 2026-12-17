"use client";
/**
 * Slip protocol: steady → what happened (typed, in their own words, with optional quick tags) →
 * what was missing (or "I chose to do it": the thought that tipped it and what they hoped to get)
 * → a plan for that exact moment → back on track. No red, no zero counters, no "start over".
 * This is the look back, best the next day. Right after a slip, /slipped (a guided reset) comes first.
 */
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { HALT, RISK_MAP, SLIP_CHOSE, SLIP_MISSING } from "@content/lists";
import { Button, ButtonLink, Card, Progress, Screen, TagPicker, TextArea, TextInput, Tiles } from "@/components/ui";
import { useAppData } from "@/components/shell";
import { saveSlip, savePlan, updatePlan } from "@/lib/actions";
import { diffDays, type DayKey } from "@/lib/appday";
import { matchPlan, timeBucket } from "@/lib/derive";
import { feedback } from "@/lib/feel";
import { suggestPlan } from "@/lib/slip";
import { useQueryParam } from "@/lib/hooks";
import { store } from "@/lib/session-store";

const STEPS = ["steady", "happened", "missing", "plan", "done"] as const;
type Step = (typeof STEPS)[number];

const BEFORE = ["Scrolling", "In bed with my phone", "After an argument", "Couldn't sleep", "Bored with nothing planned", "Saw something that set it off", "Drinking", "Something else"];

export default function Slip() {
  const router = useRouter();
  const { raw, d, now } = useAppData();
  const dayParam = useQueryParam("day");
  const from = useQueryParam("from");
  const forDay: DayKey | undefined =
    dayParam && /^\d{4}-\d{2}-\d{2}$/.test(dayParam) && diffDays(dayParam, d.today) >= 0 && diffDays(dayParam, d.today) <= 3 ? dayParam : undefined;

  const [step, setStep] = useState<Step>("steady");
  const [time, setTime] = useState<string>(timeBucket(now));
  const [place, setPlace] = useState("");
  const [mood, setMood] = useState("");
  const [halt, setHalt] = useState<string[]>([]);
  const [device, setDevice] = useState("");
  const [before, setBefore] = useState("");
  const [missing, setMissing] = useState("");
  const [story, setStory] = useState("");
  const [missingNote, setMissingNote] = useState("");
  const [thought, setThought] = useState("");
  const [wanted, setWanted] = useState("");
  const chose = missing === SLIP_CHOSE;
  const existing = useMemo(() => matchPlan(raw.plans, now, [place, mood, device].filter(Boolean)), [raw.plans, now, place, mood, device]);
  const [ifText, setIf] = useState("");
  const [thenText, setThen] = useState("");
  const [revise, setRevise] = useState(false);
  const [saving, setSaving] = useState(false);

  const places = [...new Set([...RISK_MAP.places, ...(raw.meta.intake?.risk.places ?? []), "Somewhere else"])];
  const moods = [...new Set([...RISK_MAP.moods, ...(raw.meta.intake?.risk.moods ?? [])])];

  const toPlan = () => {
    // "The plan didn't work" revises the plan that was supposed to cover this; otherwise a new one.
    if (missing === "The plan didn't work" && existing) {
      setRevise(true);
      setIf(existing.ifText);
      setThen(existing.thenText);
    } else {
      const s = suggestPlan({ time, place, mood, device, before, missing, thought });
      setRevise(false);
      setIf(s.ifText);
      setThen(s.thenText);
    }
    setStep("plan");
  };

  const finish = async (withPlan: boolean) => {
    if (saving) return;
    setSaving(true);
    let planId: number | null = null;
    if (withPlan && ifText.trim() && thenText.trim()) {
      const tags = [time, place, mood, device].filter(Boolean);
      if (revise && existing?.id) {
        await updatePlan(existing.id, { ifText: ifText.trim(), thenText: thenText.trim(), tags: [...new Set([...existing.tags, ...tags])] });
        planId = existing.id;
      } else {
        planId = await savePlan({ ifText: ifText.trim(), thenText: thenText.trim(), source: "slip", tags });
      }
    }
    const typed = (v: string) => (v.trim() ? v.trim() : undefined);
    await saveSlip(
      { time, place, mood, halt, device, before, missing: missing || "Something else", planId, story: typed(story), missingNote: typed(missingNote), thought: chose ? typed(thought) : undefined, wanted: chose ? typed(wanted) : undefined },
      new Date(),
      forDay,
    );
    store.setSlipAt(null);
    feedback("done");
    setSaving(false);
    setStep("done");
  };

  const idx = STEPS.indexOf(step);
  const slipsThisWeek = raw.slips.filter((s) => diffDays(s.day, d.today) < 7).length;

  return (
    <Screen className="pt-6 pb-28">
      {step !== "done" && <Progress value={idx / (STEPS.length - 1)} label={`Step ${idx + 1} of ${STEPS.length - 1}`} />}

      {step === "steady" && (
        <div className="mt-10">
          <p className="font-display text-[1.75rem] leading-snug">You came back. That&rsquo;s the part that matters.</p>
          <p className="mt-4 text-[1.0625rem]">A slip is part of most recoveries, and it doesn&rsquo;t erase your progress. Let&rsquo;s look at what happened so next time goes differently.</p>
          {!from && (
            <Card tint="dawn" className="mt-6">
              <p className="font-semibold">Did it just happen?</p>
              <p className="mt-1">Looking back can wait until tomorrow. Right now, the next hour matters more.</p>
              <ButtonLink href="/app/slipped" full className="mt-4">
                Reset the next hour first
              </ButtonLink>
            </Card>
          )}
          {d.totalClean > 0 && (
            <Card className="mt-8 text-center">
              <p className="font-display text-5xl">{d.totalClean}</p>
              <p className="mt-1 text-muted">total clean days. Still yours.</p>
            </Card>
          )}
          <Button full className="mt-8" onClick={() => setStep("happened")}>
            Continue
          </Button>
        </div>
      )}

      {step === "happened" && (
        <div className="mt-8 space-y-6">
          <h1 className="font-display text-[1.5rem]">What happened</h1>
          <TextArea
            label="Tell it start to finish, in your own words"
            value={story}
            onChange={setStory}
            rows={7}
            maxLength={4000}
            placeholder="Where you were, what you were doing, how you felt, what you told yourself, and the moment it tipped."
          />
          <p className="font-semibold">Quick tags, for your plan</p>
          <section>
            <p className="mb-2 font-semibold">When</p>
            <Tiles label="When" options={RISK_MAP.times} value={time} onChange={setTime} columns={2} />
          </section>
          <section>
            <p className="mb-2 font-semibold">Where</p>
            <Tiles label="Where" options={places} value={place} onChange={setPlace} columns={2} />
          </section>
          <section>
            <p className="mb-2 font-semibold">Mood</p>
            <Tiles label="Mood" options={moods} value={mood} onChange={setMood} columns={2} />
          </section>
          <TagPicker label="Were you hungry, angry, lonely, tired, bored or stressed?" options={HALT} value={halt} onChange={setHalt} />
          <section>
            <p className="mb-2 font-semibold">Device</p>
            <Tiles label="Device" options={RISK_MAP.devices} value={device} onChange={setDevice} columns={3} />
          </section>
          <section>
            <p className="mb-2 font-semibold">Right before</p>
            <Tiles label="Right before" options={BEFORE} value={before} onChange={setBefore} />
          </section>
          <Button full disabled={!story.trim()} onClick={() => setStep("missing")}>
            Continue
          </Button>
        </div>
      )}

      {step === "missing" && (
        <div className="mt-8">
          <h1 className="font-display text-[1.5rem]">What was missing</h1>
          <p className="mt-1 mb-4 text-muted">Pick the one that&rsquo;s most true.</p>
          <Tiles label="What was missing" options={SLIP_MISSING} value={missing} onChange={setMissing} />
          {chose ? (
            <div className="mt-6" data-chose>
              <Card tint="dawn">
                <p className="font-semibold">That&rsquo;s the honest answer, and the most useful one.</p>
                <p className="mt-2">
                  A slip is rarely an accident. There&rsquo;s a moment when the urge makes its case (&ldquo;just this once,&rdquo; &ldquo;I deserve it,&rdquo; &ldquo;I&rsquo;m bored&rdquo;) and you agree. That moment is what to plan for. Not more willpower: a rule for the moment you catch yourself deciding.
                </p>
              </Card>
              <div className="mt-5">
                <TextArea label="What did you tell yourself right before you decided?" value={thought} onChange={setThought} rows={3} placeholder="Just this once. I deserve it. I'll start fresh tomorrow." />
                <TextArea label="What were you hoping it would give you?" value={wanted} onChange={setWanted} rows={3} placeholder="Relief from boredom, a reward, to stop thinking about it." />
              </div>
              {wanted.trim() && <p className="text-[1.0625rem]">Did it give you that, and for how long? Next time, that answer is worth remembering before you decide.</p>}
            </div>
          ) : (
            <div className="mt-6">
              <TextArea label="In your own words (optional)" value={missingNote} onChange={setMissingNote} rows={3} />
            </div>
          )}
          <Button full className="mt-8" disabled={!missing} onClick={toPlan}>
            Continue
          </Button>
        </div>
      )}

      {step === "plan" && (
        <div className="mt-8">
          <h1 className="font-display text-[1.5rem]">{revise ? "Revise the plan" : "A plan for this exact situation"}</h1>
          <p className="mt-1 mb-6 text-muted">{chose ? "This one is for the moment of deciding. Edit it until it sounds like you." : "Edit it until it sounds like you. Specific beats clever."}</p>
          <TextInput label="If" value={ifText} onChange={setIf} />
          <div className="mt-4">
            <TextInput label="Then" value={thenText} onChange={setThen} />
          </div>
          <Button full className="mt-8" disabled={saving || !ifText.trim() || !thenText.trim()} onClick={() => finish(true)}>
            Save plan
          </Button>
          <Button tone="quiet" full className="mt-2" disabled={saving} onClick={() => finish(false)}>
            Skip the plan
          </Button>
        </div>
      )}

      {step === "done" && (
        <div className="mt-10">
          <p className="font-display text-[1.75rem] leading-snug">Back on track.</p>
          <ul className="mt-6 space-y-3 text-[1.0625rem]">
            <li>Your practice streak continues: you showed up today.</li>
            {d.totalClean > 0 && <li>Total clean days: {d.totalClean}, unchanged.</li>}
            <li>Your next session may become a short review of what this showed.</li>
            {chose && <li>Next time you feel yourself deciding, open the Urge tool and tap &ldquo;I&rsquo;m about to give in.&rdquo; It pushes the decision back 10 minutes.</li>}
          </ul>
          {slipsThisWeek >= 3 && (
            <Card className="mt-6">
              <p>Several slips in one week is a sign to add more support, not to try harder alone. A therapist who works with compulsive sexual behavior can help alongside the app.</p>
              <ButtonLink href="/app/help?from=slips" tone="secondary" full small className="mt-4">
                See help options
              </ButtonLink>
            </Card>
          )}
          <Button full className="mt-8" onClick={() => router.replace("/app/course")}>
            Done
          </Button>
        </div>
      )}
    </Screen>
  );
}
