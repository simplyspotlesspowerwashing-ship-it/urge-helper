"use client";
/**
 * The Urge tool, free for everyone: rate → move or memory grid → reasons or goal image → plan →
 * rate again, then a win, one more chosen step, or a compassionate message. No
 * login, no PIN, no setup.
 */
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { Button, ButtonLink, Card, NumberPad, Screen, Sheet } from "@/components/ui";
import { Delay, IfThen, ReachOut, ValuesCard } from "@/components/skill-runner";
import { GuidedMove, PatternGame, Picture, TRIGGERS } from "@/components/urge-steps";
import { Ring } from "@/components/wave";
import { WaveCrash } from "@/components/wave-crash";
import { PhotoBackdrop } from "@/components/photo-backdrop";
import { useAppData } from "@/components/shell";
import { saveReview, tagReview } from "@/lib/actions";
import { matchPlan } from "@/lib/derive";
import { feedback } from "@/lib/feel";
import { useClientValue, useQueryParam } from "@/lib/hooks";
import type { UrgeReview } from "@/lib/types";

type Step = "rate1" | "fork" | "move" | "game" | "why" | "picture" | "plan" | "rate2" | "win" | "escalate" | "extra" | "rate3" | "hard";
type Extra = "move" | "game" | "future" | "place" | "wait" | "reach";

/** A drop of 3 or more points, or ending at 3 or below. */
function dropped(before: number | null, after: number | null): boolean {
  if (after == null) return false;
  if (after <= 3) return true;
  return before != null && before - after >= 3;
}

/**
 * The free, in-the-moment tool. Order follows the evidence (SPEC.md "Urge tool: evidence"):
 * rate it, then the strongest acute step that fits where you are (movement if you can get up,
 * a visual memory game if you can't), then your reasons or a short goal image, your plan if you
 * have one, and rate again. Still strong: pick one more step. About 3 to 4 minutes.
 */
export default function Urge() {
  const router = useRouter();
  const { raw, d } = useAppData();
  const practice = useQueryParam("practice") === "1";
  // Opened by a coin tap: offer the morning check-in as the other way in, if it isn't done.
  const fromCoin = useQueryParam("src") === "coin";
  // Opened past the PIN: the user's own words stay hidden.
  const locked = useClientValue(() => sessionStorage.getItem("uh-unlocked") !== "1", true) && !!raw.settings.pin;
  const now = useMemo(() => new Date(), []);
  const plan = useMemo(() => matchPlan(raw.plans, now), []); // eslint-disable-line react-hooks/exhaustive-deps
  const hasWhy = !!(raw.meta.reasons?.length || raw.meta.values?.ranked?.length || raw.meta.valueCard);
  const priorWins = useMemo(() => raw.reviews.filter((r) => !r.practice && (r.outcome === "win" || r.outcome === "escalated")).length, []); // eslint-disable-line react-hooks/exhaustive-deps
  // Where to go after: the app, or back to setup if they came here from its first question.
  const fromSetup = useClientValue(() => sessionStorage.getItem("uh-urge-first") === "1", false);
  const home = raw.meta.intake ? "/course" : fromSetup ? "/onboarding" : "/";

  const [step, setStep] = useState<Step>("rate1");
  const [path, setPath] = useState<"move" | "game" | null>(null);
  const [extra, setExtra] = useState<Extra | null>(null);
  const [r1, setR1] = useState<number | null>(null);
  const [r2, setR2] = useState<number | null>(null);
  const [r3, setR3] = useState<number | null>(null);
  const [trigger, setTrigger] = useState<string | null>(null);
  const [leaving, setLeaving] = useState(false);
  const savedId = useRef<number | null>(null);
  const ctx = { meta: raw.meta, big: true, locked };

  // Focus the main line on every step so screen readers announce it.
  const headRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    headRef.current?.focus();
  }, [step]);

  const review = (outcome: UrgeReview["outcome"], extraFields: Partial<UrgeReview> = {}, tap: UrgeReview["exitTap"] = null) => ({
    practice,
    rating1: r1,
    rating2: extraFields.rating2 ?? r2,
    rating3: extraFields.rating3 ?? r3,
    skill: path === "move" ? ("move" as const) : null,
    skill2: extra === "wait" ? ("delay" as const) : extra === "reach" ? ("reachOut" as const) : extra === "place" ? ("changeScene" as const) : extra === "move" ? ("move" as const) : null,
    outcome,
    exitTap: tap,
    path: path ?? undefined,
    extra: extra ?? undefined,
  });
  const save = async (outcome: UrgeReview["outcome"], extraFields: Partial<UrgeReview> = {}) => {
    if (savedId.current != null) return;
    savedId.current = -1;
    savedId.current = await saveReview(review(outcome, extraFields));
  };

  const afterRate2 = async (v: number) => {
    setR2(v);
    if (dropped(r1, v)) {
      await save("win", { rating2: v });
      feedback("done");
      setStep("win");
    } else setStep("escalate");
  };
  const afterRate3 = async (v: number) => {
    setR3(v);
    if (dropped(r1, v)) {
      await save("escalated", { rating3: v });
      feedback("done");
      setStep("win");
    } else {
      await save("help", { rating3: v });
      setStep("hard");
    }
  };
  const afterMain = () => setStep(hasWhy || locked ? "why" : "picture");
  const afterWhy = () => setStep(plan ? "plan" : "rate2");

  const leave = async (tap: UrgeReview["exitTap"]) => {
    if (savedId.current == null && step !== "rate1" && step !== "fork") {
      savedId.current = -1;
      await saveReview(review("left", {}, tap));
    }
    router.push(home);
  };

  const pickTrigger = async (t: string) => {
    setTrigger(t);
    if (savedId.current != null && savedId.current > 0) await tagReview(savedId.current, t);
  };

  const otherPath = path === "move" ? "game" : "move";
  const escalations: { id: Extra; label: string; sub: string }[] = [
    { id: otherPath, label: otherPath === "move" ? "Get up and move" : "The memory grid", sub: otherPath === "move" ? "Two minutes, somewhere else" : "Two minutes, eyes on the grid" },
    { id: "place", label: "Change where you are", sub: "Outside, or where people are. Cold water on your face." },
    { id: "future", label: "Picture 10 years ahead", sub: "A good day in your future, in detail" },
    { id: "wait", label: "Wait 10 minutes", sub: "Decide after the timer, not now" },
    ...(raw.meta.contact?.name ? [{ id: "reach" as const, label: `Text ${raw.meta.contact.name}`, sub: "You don't have to explain" }] : []),
  ];
  // The step they chose at setup ("if it stays strong") goes first.
  const preferred: Extra = { outside: "place", shower: "place", partner: "reach", wait: "wait" }[raw.settings.escalation] as Extra;
  escalations.sort((a, b) => Number(b.id === preferred) - Number(a.id === preferred));

  return (
    <Screen className="relative isolate flex min-h-dvh flex-col pt-4 pb-10">
      <WaveCrash />
      {/* Photos for the calm moments: picturing the future (a new one every 10 s) and the win. */}
      {(step === "picture" || (step === "extra" && extra === "future")) && <PhotoBackdrop every={10} />}
      {step === "win" && <PhotoBackdrop />}
      <div className="flex items-center justify-between">
        <span className="text-sm text-muted">{practice ? "Practice run" : ""}</span>
        {step === "win" || step === "hard" ? (
          <span />
        ) : (
          <button className="min-h-12 px-2 text-muted underline-offset-4 hover:underline" onClick={() => (step === "rate1" ? router.push(home) : setLeaving(true))}>
            Leave
          </button>
        )}
      </div>

      <div ref={headRef} tabIndex={-1} className="mt-6 flex flex-1 flex-col outline-none" aria-live="polite">
        {step === "rate1" && (
          <div className="flex flex-1 flex-col justify-center">
            <p className="mb-2 text-center text-muted">You opened this instead of giving in. Good.</p>
            <RateStep
              label="How strong is the urge right now?"
              value={r1}
              onPick={(v) => {
                setR1(v);
                setStep("fork");
              }}
            />
            {!practice && (
              <Link href="/slip" className="mt-8 block min-h-12 text-center text-muted underline underline-offset-4">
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

        {step === "fork" && (
          <div className="flex flex-1 flex-col justify-center">
            <p className="font-display text-center text-[2rem] leading-tight">Can you get up and move right now?</p>
            <p className="mt-3 text-center text-muted">Moving is the fastest way to take the edge off.</p>
            <div className="mt-8 grid gap-3">
              <Button
                full
                autoFocus
                onClick={() => {
                  setPath("move");
                  setStep("move");
                }}
              >
                Yes, I can move
              </Button>
              <Button
                tone="secondary"
                full
                onClick={() => {
                  setPath("game");
                  setStep("game");
                }}
              >
                Not right now
              </Button>
            </div>
          </div>
        )}

        {step === "move" && (
          <>
            <p className="font-display mb-6 text-center text-[1.5rem] leading-snug">Stand up. Leave the room, phone in your pocket.</p>
            <GuidedMove onDone={afterMain} />
          </>
        )}

        {step === "game" && <PatternGame onDone={afterMain} />}

        {step === "why" && <ValuesCard ctx={ctx} onDone={afterWhy} />}
        {step === "picture" && <Picture onDone={afterWhy} />}
        {step === "plan" && <IfThen ctx={ctx} plan={plan} onDone={() => setStep("rate2")} />}

        {step === "rate2" && <RateStep label="How strong is it now?" value={r2} onPick={afterRate2} />}

        {step === "escalate" && (
          <div>
            <p className="font-display text-center text-[1.75rem] leading-snug">Still strong. That happens. Pick one more.</p>
            <div className="mt-6 grid gap-3">
              {escalations.map((e) => (
                <button
                  key={e.id}
                  type="button"
                  onClick={() => {
                    feedback("tap");
                    setExtra(e.id);
                    setStep("extra");
                  }}
                  className="pressable rounded-[var(--radius-card)] border-2 border-line bg-surface px-5 py-4 text-left [--edge:var(--c-line)]"
                >
                  <span className="font-display block text-[1.25rem]">{e.label}</span>
                  <span className="mt-0.5 block text-muted">{e.sub}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {step === "extra" && extra === "move" && <GuidedMove onDone={() => setStep("rate3")} />}
        {step === "extra" && extra === "game" && <PatternGame onDone={() => setStep("rate3")} />}
        {step === "extra" && extra === "future" && <Picture seconds={60} onDone={() => setStep("rate3")} />}
        {step === "extra" && extra === "wait" && <Delay ctx={ctx} onDone={() => setStep("rate3")} minutes={10} />}
        {step === "extra" && extra === "reach" && <ReachOut ctx={ctx} onDone={() => setStep("rate3")} />}
        {step === "extra" && extra === "place" && (
          <TimedStep text="Go outside, or to a room with other people. Splash cold water on your face on the way." seconds={300} onDone={() => setStep("rate3")} />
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
            <p className="font-display mt-6 text-[2rem] leading-tight">You rode it out.</p>
            <p className="mt-2 text-muted">
              {practice
                ? "Practice runs aren't counted."
                : `That's ${priorWins + 1} ${priorWins === 0 ? "urge" : "urges"} ridden out on this device. ${r1 != null && (r3 ?? r2) != null ? `It went from ${r1} to ${r3 ?? r2}.` : ""}`}
            </p>
            {!practice && (
              <div className="mt-8">
                <p className="font-semibold">What set it off? (optional)</p>
                <div className="mt-3 flex flex-wrap justify-center gap-2" role="radiogroup" aria-label="What set it off">
                  {TRIGGERS.map((t) => (
                    <button
                      key={t}
                      type="button"
                      role="radio"
                      aria-checked={trigger === t}
                      onClick={() => pickTrigger(t)}
                      className={`min-h-11 rounded-full border-2 px-4 font-semibold ${trigger === t ? "border-tide bg-tide text-on-tide" : "border-line bg-surface"}`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {raw.meta.intake ? (
              <ButtonLink href="/course" full className="mt-10">
                Done
              </ButtonLink>
            ) : (
              <>
                <ButtonLink href="/onboarding" full className="mt-10">
                  Build a plan for next time
                </ButtonLink>
                <ButtonLink href="/" tone="quiet" full className="mt-2">
                  Done
                </ButtonLink>
              </>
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
                  <ReachOut ctx={{ ...ctx, big: false }} onDone={() => router.push(home)} />
                </Card>
              )}
              <Button tone="secondary" full onClick={() => {
                  setR3(null);
                  setStep("escalate");
                }}>
                Try one more step
              </Button>
              <ButtonLink href="/help?from=urge" tone="secondary" full>
                Help and support
              </ButtonLink>
              <ButtonLink href={home} tone="quiet" full>
                Back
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
