"use client";
/**
 * Urge review: open → move → rate → top skill → why → plan → rate again, then a win, an
 * escalation with a second skill, or a compassionate message. Works offline, no login, no PIN.
 */
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { ESCALATIONS } from "@content/lists";
import { Button, ButtonLink, Card, NumberPad, Screen, Sheet } from "@/components/ui";
import { Delay, IfThen, Move, ReachOut, SkillRunner, ValuesCard } from "@/components/skill-runner";
import { Ring } from "@/components/wave";
import { WaveCrash } from "@/components/wave-crash";
import { useAppData } from "@/components/shell";
import { saveReview } from "@/lib/actions";
import { matchPlan } from "@/lib/derive";
import { pickReviewSkills, skill as skillDef } from "@/lib/skills";
import { feedback } from "@/lib/feel";
import { useClientValue, useQueryParam } from "@/lib/hooks";
import type { UrgeReview } from "@/lib/types";

type Step = "open" | "move" | "rate1" | "skill" | "why" | "plan" | "rate2" | "win" | "escalate" | "skill2" | "rate3" | "hard";

/** A drop of 3 or more points, or ending at 3 or below. */
function dropped(before: number | null, after: number | null): boolean {
  if (after == null) return false;
  if (after <= 3) return true;
  return before != null && before - after >= 3;
}

export default function Urge() {
  const router = useRouter();
  const { raw, d, now } = useAppData();
  const practice = useQueryParam("practice") === "1";
  // Opened by a coin tap: offer the morning check-in as the other way in, if it isn't done.
  const fromCoin = useQueryParam("src") === "coin";
  // Opened past the PIN: the user's own words stay hidden.
  const locked = useClientValue(() => sessionStorage.getItem("uh-unlocked") !== "1", true) && !!raw.settings.pin;

  const reviewCount = raw.reviews.filter((r) => !r.practice).length;
  // Fixed for the whole review, even if the ranking changes underneath.
  const [first, second] = useMemo(() => pickReviewSkills(d.ranked, reviewCount), []); // eslint-disable-line react-hooks/exhaustive-deps
  const plan = useMemo(() => matchPlan(raw.plans, now), []); // eslint-disable-line react-hooks/exhaustive-deps
  const hasWhy = !!(raw.meta.reasons?.length || raw.meta.values?.ranked?.length || raw.meta.valueCard);

  const [step, setStep] = useState<Step>("open");
  const [r1, setR1] = useState<number | null>(null);
  const [r2, setR2] = useState<number | null>(null);
  const [r3, setR3] = useState<number | null>(null);
  const [leaving, setLeaving] = useState(false);
  const saved = useRef(false);
  const ctx = { meta: raw.meta, big: true, locked };
  const moveLength = raw.settings.moveLength;
  const escalation = raw.settings.escalation;

  // Focus the main line on every step so screen readers announce it.
  const headRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    headRef.current?.focus();
  }, [step]);

  const afterRate2 = async (v: number) => {
    setR2(v);
    if (dropped(r1, v)) {
      await saveWith("win", { rating2: v });
      feedback("done");
      setStep("win");
    } else setStep("escalate");
  };
  const afterRate3 = async (v: number) => {
    setR3(v);
    if (dropped(r1, v)) {
      await saveWith("escalated", { rating3: v });
      feedback("done");
      setStep("win");
    } else {
      await saveWith("help", { rating3: v });
      setStep("hard");
    }
  };
  /** Save with values not yet in state (setState is async). */
  const saveWith = async (outcome: UrgeReview["outcome"], extra: Partial<UrgeReview>) => {
    if (saved.current) return;
    saved.current = true;
    const rating2 = extra.rating2 ?? r2;
    const rating3 = extra.rating3 ?? r3;
    await saveReview({
      practice,
      rating1: r1,
      rating2,
      rating3,
      skill: first,
      skill2: rating3 != null ? second : null,
      outcome,
      exitTap: null,
    });
  };

  const leave = async (tap: UrgeReview["exitTap"]) => {
    const skillDone = step !== "open" && step !== "move" && step !== "rate1" && step !== "skill";
    if (!saved.current && step !== "open") {
      saved.current = true;
      await saveReview({
        practice,
        rating1: r1,
        rating2: r2,
        rating3: r3,
        skill: skillDone ? first : null,
        skill2: r3 != null ? second : null,
        outcome: "left",
        exitTap: tap,
      });
    }
    router.push("/course");
  };

  const startMove = () => setStep(moveLength === 0 ? "rate1" : "move");

  return (
    <Screen className="flex min-h-dvh flex-col pt-4 pb-10">
      <WaveCrash />
      <div className="flex items-center justify-between">
        <span className="text-sm text-muted">{practice ? "Practice run" : ""}</span>
        {step === "win" || step === "hard" ? (
          <span />
        ) : (
          <button className="min-h-12 px-2 text-muted underline-offset-4 hover:underline" onClick={() => (step === "open" ? router.push("/course") : setLeaving(true))}>
            Leave
          </button>
        )}
      </div>

      <div ref={headRef} tabIndex={-1} className="mt-6 flex flex-1 flex-col outline-none" aria-live="polite">
        {step === "open" && (
          <div className="flex flex-1 flex-col justify-center">
            <p className="font-display text-center text-[2rem] leading-tight">You&rsquo;ve got this. Let&rsquo;s ride it out.</p>
            <Button full className="mt-10" onClick={startMove} autoFocus>
              Start
            </Button>
            {!practice && raw.meta.intake && (
              <Link href="/slip" className="mt-6 block min-h-12 text-center text-muted underline underline-offset-4">
                I already slipped
              </Link>
            )}
            {fromCoin && raw.meta.intake && !d.morningToday && (
              <Link href="/checkin/morning" className="block min-h-12 text-center text-muted underline underline-offset-4">
                Check in instead
              </Link>
            )}
          </div>
        )}

        {step === "move" && <Move ctx={ctx} seconds={moveLength || 20} onDone={() => setStep("rate1")} />}

        {step === "move" && (
          <Button tone="quiet" className="mt-4 self-center" onClick={() => setStep("rate1")}>
            Skip
          </Button>
        )}

        {step === "rate1" && (
          <RateStep
            label="How strong is the urge right now?"
            value={r1}
            onPick={(v) => {
              setR1(v);
              setStep("skill");
            }}
          />
        )}

        {step === "skill" && (
          <div>
            <p className="mb-4 text-center text-sm text-muted">{skillDef(first).name}</p>
            <SkillRunner id={first} ctx={ctx} plan={plan} onDone={() => setStep(hasWhy || locked ? "why" : plan ? "plan" : "rate2")} />
          </div>
        )}

        {step === "why" && <ValuesCard ctx={ctx} onDone={() => setStep(plan || locked ? "plan" : "rate2")} />}

        {step === "plan" && <IfThen ctx={ctx} plan={plan} onDone={() => setStep("rate2")} />}

        {step === "rate2" && <RateStep label="How strong is it now?" value={r2} onPick={afterRate2} />}

        {step === "escalate" && (
          <div>
            <p className="font-display text-center text-[1.75rem] leading-snug">Still strong. That happens. One more step.</p>
            <div className="mt-6">
              <Escalation id={escalation} ctx={ctx} onDone={() => setStep(second ? "skill2" : "rate3")} />
            </div>
          </div>
        )}

        {step === "skill2" && second && (
          <div>
            <p className="mb-4 text-center text-sm text-muted">{skillDef(second).name}</p>
            <SkillRunner id={second} ctx={ctx} plan={plan} onDone={() => setStep("rate3")} />
          </div>
        )}

        {step === "rate3" && <RateStep label="And now?" value={r3} onPick={afterRate3} />}

        {step === "win" && (
          <div className="flex flex-1 flex-col justify-center text-center">
            <div className="mx-auto">
              <Ring seconds={0.9} size={120}>
                <svg width="48" height="48" viewBox="0 0 24 24" aria-hidden>
                  <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </Ring>
            </div>
            <p className="font-display mt-6 text-[2rem]">That&rsquo;s a win. Logged.</p>
            {practice ? (
              <p className="mt-2 text-muted">Practice runs don&rsquo;t count toward skill scores.</p>
            ) : (
              <p className="mt-2 text-muted">
                {skillDef(r3 != null && second ? second : first).name} worked this time. It moves up your list.
              </p>
            )}
            {raw.meta.intake ? (
              <ButtonLink href="/course" full className="mt-10">
                Done
              </ButtonLink>
            ) : (
              <ButtonLink href="/onboarding" full className="mt-10">
                Set up my plan
              </ButtonLink>
            )}
          </div>
        )}

        {step === "hard" && (
          <div className="flex flex-1 flex-col justify-center">
            <p className="font-display text-[1.75rem] leading-snug">This one is hard. You stayed with it, and that counts.</p>
            <p className="mt-4 text-[1.125rem]">Strong urges still pass, even when it doesn&rsquo;t feel like it. You don&rsquo;t have to do this alone.</p>
            <div className="mt-6 space-y-3">
              {raw.meta.contact?.name && (
                <Card>
                  <ReachOut ctx={{ ...ctx, big: false }} onDone={() => router.push("/course")} />
                </Card>
              )}
              <ButtonLink href="/help?from=urge" tone="secondary" full>
                Help and support
              </ButtonLink>
              <ButtonLink href="/course" tone="quiet" full>
                Back to today
              </ButtonLink>
            </div>
          </div>
        )}
      </div>

      <Sheet open={leaving} onClose={() => setLeaving(false)} title="Before you go">
        <p className="text-muted">One optional tap helps the app learn.</p>
        <div className="mt-4 grid gap-3">
          <Button tone="secondary" full onClick={() => leave("passed")}>
            It passed
          </Button>
          <Button tone="secondary" full onClick={() => leave("notnow")}>
            Not now
          </Button>
          <Button tone="secondary" full onClick={() => leave("didnthelp")}>
            It didn&rsquo;t help
          </Button>
          <Button tone="quiet" full onClick={() => leave(null)}>
            Just leave
          </Button>
        </div>
      </Sheet>
    </Screen>
  );
}

function RateStep({ label, value, onPick }: { label: string; value: number | null; onPick: (v: number) => void }) {
  return (
    <div className="flex flex-1 flex-col justify-center">
      <p className="font-display mb-6 text-center text-[1.75rem] leading-snug">{label}</p>
      <NumberPad label={label} value={value} onChange={onPick} />
      <p className="mt-3 flex justify-between text-sm text-muted">
        <span>1 barely there</span>
        <span>10 overwhelming</span>
      </p>
    </div>
  );
}

function Escalation({ id, ctx, onDone }: { id: keyof typeof ESCALATIONS; ctx: { meta: ReturnType<typeof useAppData>["raw"]["meta"]; big: boolean; locked: boolean }; onDone: () => void }) {
  if (id === "partner") return <ReachOut ctx={ctx} onDone={onDone} />;
  if (id === "wait") return <Delay ctx={ctx} onDone={onDone} minutes={10} />;
  return <TimedStep text={id === "outside" ? "Go outside for 10 minutes. Keys, shoes, door." : "A cold shower. Go now, phone stays outside the bathroom."} seconds={id === "outside" ? 600 : 180} onDone={onDone} />;
}

function TimedStep({ text, seconds, onDone }: { text: string; seconds: number; onDone: () => void }) {
  const [started, setStarted] = useState(false);
  return (
    <div className="flex flex-col items-center">
      <p className="text-center text-[1.25rem]">{text}</p>
      {started ? (
        <>
          <div className="mt-6">
            <Ring seconds={seconds} onDone={onDone} size={160} />
          </div>
          <Button full className="mt-6" onClick={onDone}>
            I&rsquo;m back
          </Button>
        </>
      ) : (
        <Button full className="mt-6" onClick={() => setStarted(true)}>
          Go
        </Button>
      )}
    </div>
  );
}
