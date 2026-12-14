"use client";
import { useClientValue } from "@/lib/hooks";
import { useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { PPCS6_ITEMS, PPCS6_PERIOD, PPCS6_SCALE, scorePPCS6 } from "@content/ppcs6";
import { ATTEMPTS, DURATION, ESCALATIONS, FREQUENCY, INTAKE_VALUES, LONGEST_STREAK, RISK_GROUP_LABELS, RISK_MAP, type EscalationId, type RiskGroup } from "@content/lists";
import { Button, ButtonLink, Card, Eyebrow, Progress, Screen, Segmented, TagPicker, TextInput, Tiles } from "@/components/ui";
import { applyDisplay, getInstallPrompt, isStandalone, onInstallPromptChange, onboardingExit } from "@/components/shell";
import { finishOnboarding } from "@/lib/actions";
import { accountsAvailable, getAccount } from "@/lib/account";
import { generatePlan, TRACK_INFO } from "@/lib/plan";
import { TIME_CHOICES } from "@content/program";
import { patchSettings } from "@/lib/db";
import type { Goal, Intake, RiskMap, Track } from "@/lib/types";
import { useAppData } from "@/components/shell";

interface Draft {
  ppcs: (number | null)[];
  frequency: string | null;
  duration: string | null;
  attempts: string | null;
  longestStreak: string | null;
  valuesConflict: number | null;
  lossOfControl: number | null;
  goal: Goal;
  limit: string;
  risk: RiskMap;
  reasons: string[];
  valueCard: string | null;
  dailyMinutes: 5 | 10 | 20;
  track: Track | null;
  escalation: EscalationId;
  discreet: boolean;
}

const EMPTY: Draft = {
  ppcs: [null, null, null, null, null, null],
  frequency: null,
  duration: null,
  attempts: null,
  longestStreak: null,
  valuesConflict: null,
  lossOfControl: null,
  goal: "quit",
  limit: "",
  risk: { times: [], places: [], moods: [], devices: [], situations: [] },
  reasons: ["", "", ""],
  valueCard: null,
  dailyMinutes: 10,
  track: null,
  escalation: "outside",
  discreet: true,
};

/** Steps: 8 screens; some screens ask one question at a time. */
type Step =
  | { screen: 1 }
  | { screen: 2; q: number }
  | { screen: 3; q: number }
  | { screen: 4; q: number }
  | { screen: 5 }
  | { screen: 6 }
  | { screen: 7 }
  | { screen: 8 }
  | { screen: 9; part: "discreet" | "install" | "counts" };

const STEPS: Step[] = [
  { screen: 1 },
  ...[0, 1, 2, 3, 4, 5].map((q) => ({ screen: 2 as const, q })),
  ...[0, 1, 2, 3].map((q) => ({ screen: 3 as const, q })),
  ...[0, 1].map((q) => ({ screen: 4 as const, q })),
  { screen: 5 },
  { screen: 6 },
  { screen: 7 },
  { screen: 8 },
  { screen: 9, part: "discreet" },
  { screen: 9, part: "install" },
  { screen: 9, part: "counts" },
];

const WHY: Record<number, string> = {
  1: "",
  2: "These six questions are a validated measure used in research in 26 languages. We use your answers to set the length of your course and to show you, later, how much has changed. Your answers stay on this device.",
  3: "Your history helps set the pace. People with a longer pattern or several past attempts usually do better with more practice time.",
  4: "Some people mostly feel the habit goes against their values. Others mostly feel they can't control it. Many feel both. The course leans into the lessons that fit you.",
  5: "Research supports both goals, and you can change yours later in Settings.",
  6: "Your risky times and places decide which lessons come first and when reminders arrive.",
  7: "Your own words work better than anything we could write. They come back when an urge shows up.",
  8: "This is your plan in plain words. You can change the pace or daily time now or later.",
};

const STORAGE_KEY = "uh-onboarding";
/** Set when the first question sent someone to the Urge tool; this tab only. */
const URGE_FIRST_KEY = "uh-urge-first";

export default function Onboarding() {
  const router = useRouter();
  useAppData(); // waits for on-device data before the first screen
  // The draft survives a reload or an accidental back-swipe (this tab only). This screen only
  // renders in the browser, after the on-device data has loaded.
  const [saved] = useState<{ i: number; d: Draft } | null>(() => {
    try {
      const raw = typeof window === "undefined" ? null : sessionStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as { i: number; d: Draft }) : null;
    } catch {
      return null;
    }
  });
  const [i, setI] = useState(() => (saved ? Math.max(0, Math.min(saved.i, STEPS.length - 1)) : 0));
  // The landing page's first question (?goal=quit|cutback) fills in the goal.
  const [d, setD] = useState<Draft>(() => {
    if (saved) return { ...EMPTY, ...saved.d };
    const g = typeof window === "undefined" ? null : new URLSearchParams(location.search).get("goal");
    return g === "quit" || g === "cutback" ? { ...EMPTY, goal: g } : EMPTY;
  });
  const [saving, setSaving] = useState(false);
  // First question, before anything else: someone mid-urge gets help now, the questions later.
  // Skipped once they've been sent to the Urge tool from here, or when resuming a draft.
  // Read on every render (not once): the router can keep this screen alive while the Urge tool is open.
  const urgeFirst = useClientValue(() => sessionStorage.getItem(URGE_FIRST_KEY) === "1", false);
  const [gateDone, setGateDone] = useState(false);
  const gate = !saved && !urgeFirst && !gateDone;
  useEffect(() => {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ i, d }));
  }, [i, d]);

  const step = STEPS[i];
  const screenNo = Math.min(step.screen, 8);
  const next = () => setI((x) => Math.min(x + 1, STEPS.length - 1));
  const back = () => setI((x) => Math.max(0, x - 1));
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setD((p) => ({ ...p, [k]: v }));

  const intake = (): Intake => {
    const ppcs = d.ppcs.map((x) => x ?? 1);
    return {
      completedAt: new Date().toISOString(),
      ppcs,
      ppcsScore: scorePPCS6(ppcs),
      frequency: d.frequency ?? "",
      duration: d.duration ?? "",
      attempts: d.attempts ?? "None",
      longestStreak: d.longestStreak ?? "",
      valuesConflict: d.valuesConflict ?? 3,
      lossOfControl: d.lossOfControl ?? 3,
      goal: d.goal,
      limit: d.goal === "cutback" ? d.limit.trim() : undefined,
      risk: d.risk,
      reasons: d.reasons.map((r) => r.trim()).filter(Boolean),
      valueCard: d.valueCard ?? "",
    };
  };

  const finish = async (analytics: boolean) => {
    if (saving) return;
    setSaving(true);
    onboardingExit.pending = true;
    const it = intake();
    const plan = generatePlan(it, new Date(), d.dailyMinutes);
    await finishOnboarding(it, { dailyMinutes: d.dailyMinutes, track: d.track ?? plan.track, escalation: d.escalation, discreet: d.discreet });
    await patchSettings({ analytics });
    sessionStorage.removeItem(STORAGE_KEY);
    sessionStorage.removeItem(URGE_FIRST_KEY);
    // Right after the plan: offer an account (optional), unless support comes first or they're signed in already.
    router.replace(plan.severeDistress ? "/help?from=intake" : accountsAvailable() && !getAccount() ? "/account?from=plan" : "/course?welcome=1");
    setTimeout(() => (onboardingExit.pending = false), 2000);
  };

  if (gate) {
    return (
      <Screen className="flex min-h-dvh flex-col justify-center pb-16">
        <h1 className="font-display text-[2rem] leading-tight">Are you having an urge right now?</h1>
        <p className="mt-3 text-[1.125rem] text-muted">If you are, we&rsquo;ll start there. The setup questions can wait.</p>
        <div className="mt-8 grid gap-3">
          <Button
            tone="ember"
            full
            onClick={() => {
              sessionStorage.setItem(URGE_FIRST_KEY, "1");
              router.push("/urge");
            }}
          >
            Yes, right now
          </Button>
          <Button tone="secondary" full onClick={() => setGateDone(true)}>
            No, I&rsquo;m okay
          </Button>
        </div>
      </Screen>
    );
  }

  return (
    <Screen className="pb-16">
      <div className="mb-6 flex items-center gap-3">
        {i > 0 && (
          <button type="button" onClick={back} className="-ml-2 min-h-12 min-w-12 rounded-full font-semibold text-tide-ink" aria-label="Back">
            ‹ Back
          </button>
        )}
        <div className="flex-1">
          <Progress value={screenNo / 8} label={`Screen ${screenNo} of 8`} />
        </div>
        <span className="text-[0.875rem] text-muted tabular-nums">{screenNo}/8</span>
      </div>

      {step.screen === 1 && (
        <Frame title="Welcome" why={null}>
          {urgeFirst && (
            <p className="mt-4 text-[1.1875rem] font-semibold">
              Whenever you&rsquo;re ready: a few questions set up your plan, so next time the Urge tool can bring back your own reasons and your plan.
            </p>
          )}
          <p className="mt-4 text-[1.1875rem]">
            A short daily course that helps you quit or cut back, using methods studied for cravings, a few minutes at a time.
          </p>
          <Card tint="tide" className="mt-6">
            <p className="font-semibold">Everything you enter is stored on this device and stays private.</p>
          </Card>
          <p className="mt-4 text-muted">The next screens take about 8 minutes. You can go back any time.</p>
          <Next onClick={next}>Start</Next>
          {accountsAvailable() && (
            <ButtonLink href="/account" full tone="quiet" className="mt-2">
              I already have an account
            </ButtonLink>
          )}
        </Frame>
      )}

      {step.screen === 2 && (
        <Frame eyebrow={`Question ${step.q + 1} of 6`} title={PPCS6_ITEMS[step.q]} why={WHY[2]} sub={PPCS6_PERIOD}>
          <Tiles
            label={PPCS6_ITEMS[step.q]}
            options={PPCS6_SCALE.map((_, n) => n + 1)}
            value={d.ppcs[step.q]}
            render={(n) => PPCS6_SCALE[n - 1]}
            onChange={(v) => {
              const p = [...d.ppcs];
              p[step.q] = v;
              set("ppcs", p);
              setTimeout(next, 180);
            }}
          />
        </Frame>
      )}

      {step.screen === 3 && (
        <Frame
          eyebrow="Your pattern"
          title={["How often did you watch porn in the last month?", "How long has this pattern lasted?", "How many times have you tried to quit or cut back?", "What's the longest you've gone without it?"][step.q]}
          why={WHY[3]}
        >
          {(() => {
            const cfg = [
              { k: "frequency" as const, opts: FREQUENCY },
              { k: "duration" as const, opts: DURATION },
              { k: "attempts" as const, opts: ATTEMPTS },
              { k: "longestStreak" as const, opts: LONGEST_STREAK },
            ][step.q];
            return (
              <Tiles
                label="Choose one"
                options={cfg.opts}
                render={(v) => (cfg.k === "attempts" ? ({ None: "Never", "1–2": "1 or 2 times", "3+": "3 or more times" } as Record<string, string>)[v] ?? v : v)}
                value={d[cfg.k]}
                onChange={(v) => {
                  set(cfg.k, v);
                  setTimeout(next, 180);
                }}
              />
            );
          })()}
        </Frame>
      )}

      {step.screen === 4 && (
        <Frame
          eyebrow={`Values check, ${step.q + 1} of 2`}
          title={step.q === 0 ? "“Using porn goes against my values or beliefs.”" : "“I feel unable to control how much I use.”"}
          sub="How true is this for you?"
          why={WHY[4]}
        >
          <Tiles
            label="Agreement"
            options={[1, 2, 3, 4, 5]}
            value={step.q === 0 ? d.valuesConflict : d.lossOfControl}
            render={(n) => ["1  Not at all", "2  A little", "3  Somewhat", "4  Mostly", "5  Completely"][n - 1]}
            onChange={(v) => {
              set(step.q === 0 ? "valuesConflict" : "lossOfControl", v);
              setTimeout(next, 180);
            }}
          />
        </Frame>
      )}

      {step.screen === 5 && (
        <Frame title="Your goal" why={WHY[5]}>
          <Tiles
            label="Goal"
            options={["quit", "cutback"] as const}
            value={d.goal}
            render={(g) => (g === "quit" ? "Quit entirely" : "Cut back to a limit I set")}
            onChange={(g) => set("goal", g)}
          />
          {d.goal === "cutback" && (
            <div className="mt-4">
              <TextInput label="Your limit, in your words" value={d.limit} onChange={(v) => set("limit", v)} placeholder="For example: no more than once a week" maxLength={120} />
            </div>
          )}
          <p className="mt-4 text-muted">Both goals are respected here.</p>
          <Next onClick={next} disabled={d.goal === "cutback" && !d.limit.trim()}>
            Continue
          </Next>
        </Frame>
      )}

      {step.screen === 6 && (
        <Frame title="Your risk map" sub="Tap all that apply. Skip any that don't." why={WHY[6]}>
          {(Object.keys(RISK_MAP) as RiskGroup[]).map((g) => (
            <TagPicker key={g} label={RISK_GROUP_LABELS[g]} options={RISK_MAP[g]} value={d.risk[g]} onChange={(v) => set("risk", { ...d.risk, [g]: v })} />
          ))}
          <Next onClick={next}>Continue</Next>
        </Frame>
      )}

      {step.screen === 7 && (
        <Frame title="Your why" sub="Up to three reasons, in your own words." why={WHY[7]}>
          {d.reasons.map((r, idx) => (
            <TextInput
              key={idx}
              label={`Reason ${idx + 1}${idx > 0 ? " (optional)" : ""}`}
              value={r}
              maxLength={140}
              placeholder={["For example: I want to sleep before midnight", "For example: I want to be present with my partner", "For example: I want my evenings back"][idx]}
              onChange={(v) => {
                const next = [...d.reasons];
                next[idx] = v;
                set("reasons", next);
              }}
            />
          ))}
          <p className="mt-2 mb-3 font-semibold">One value that matters most</p>
          <Tiles label="Value" options={INTAKE_VALUES} value={d.valueCard} onChange={(v) => set("valueCard", v)} columns={2} />
          <Next onClick={next} disabled={!d.reasons[0].trim() || !d.valueCard}>
            See my plan
          </Next>
        </Frame>
      )}

      {step.screen === 8 && <PlanScreen d={d} set={set} intake={intake} onNext={next} />}

      {step.screen === 9 && step.part === "discreet" && (
        <Frame title="Keep it discreet?" sub="Do this before saving to your home screen, because the name is set when you save it.">
          <Tiles
            label="Name on your home screen"
            options={["discreet", "named"] as const}
            value={d.discreet ? "discreet" : "named"}
            render={(v) => (v === "discreet" ? "Discreet: shows as “Helper” with a leaf icon" : "Shows as “Urge Helper”")}
            onChange={(v) => {
              set("discreet", v === "discreet");
              void patchSettings({ discreet: v === "discreet" }).then((s) => applyDisplay(s));
            }}
          />
          <p className="mt-4 text-muted">Notifications never mention what this is for either way.</p>
          <Next onClick={next}>Continue</Next>
        </Frame>
      )}

      {step.screen === 9 && step.part === "install" && <InstallStep discreet={d.discreet} onNext={next} />}

      {step.screen === 9 && step.part === "counts" && (
        <Frame title="One last question" sub="Can we count anonymous events, like “a session was finished”, to see which parts help?">
          <ul className="mb-6 list-disc space-y-1 pl-5 text-muted">
            <li>No ID, no name, nothing you write, no exact times.</li>
            <li>Only a fixed list of events, listed in Settings.</li>
            <li>Change your mind any time in Settings.</li>
          </ul>
          <div className="grid grid-cols-2 gap-3">
            <Button tone="secondary" onClick={() => finish(true)} disabled={saving}>
              Yes, count
            </Button>
            <Button tone="secondary" onClick={() => finish(false)} disabled={saving}>
              No, thanks
            </Button>
          </div>
        </Frame>
      )}
    </Screen>
  );
}

function Frame({ eyebrow, title, sub, why, children }: { eyebrow?: string; title: string; sub?: string; why?: string | null; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <section className="anim-fade" key={title}>
      {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
      <h1 className="text-[1.75rem]">{title}</h1>
      {sub && <p className="mt-1 text-muted">{sub}</p>}
      {why && (
        <div className="mt-1">
          <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="min-h-12 font-semibold text-tide-ink underline underline-offset-4">
            Why we ask
          </button>
          {open && <p className="mb-2 rounded-[var(--radius-input)] bg-surface p-4 text-[0.9375rem]">{why}</p>}
        </div>
      )}
      <div className="mt-5">{children}</div>
    </section>
  );
}

function Next({ onClick, children, disabled }: { onClick: () => void; children: ReactNode; disabled?: boolean }) {
  return (
    <Button full className="mt-8" onClick={onClick} disabled={disabled}>
      {children}
    </Button>
  );
}

function PlanScreen({
  d,
  set,
  intake,
  onNext,
}: {
  d: Draft;
  set: <K extends keyof Draft>(k: K, v: Draft[K]) => void;
  intake: () => Intake;
  onNext: () => void;
}) {
  const it = intake();
  const plan = generatePlan(it, new Date(), d.dailyMinutes);
  const track = d.track ?? plan.track;
  const info = TRACK_INFO[track];
  return (
    <Frame title="Your plan" why={WHY[8]}>
      <div className="mb-6">
        <p className="font-semibold">How much time can you give most days?</p>
        <p className="mb-3 text-[0.9375rem] text-muted">Every day has the same core. More time adds practice, not more reading. You can change this in Settings.</p>
        <Segmented label="Time most days" value={d.dailyMinutes} onChange={(v) => set("dailyMinutes", v)} options={TIME_CHOICES.map((c) => ({ value: c.value, label: c.label }))} />
        <p className="mt-2 text-[0.9375rem] text-muted" data-time-detail>
          {TIME_CHOICES.find((c) => c.value === d.dailyMinutes)?.detail}
        </p>
      </div>
      <Card tint="tide">
        <p className="font-display text-2xl">
          {info.weeks} weeks, {d.dailyMinutes === 5 ? "about 5" : `up to ${d.dailyMinutes}`} minutes a day
        </p>
        <p className="mt-2">
          {track === "light" && "Your answers point to a lighter pattern, so the course is compact and still covers every skill."}
          {track === "standard" && "Your answers point to a pattern worth working on steadily: one short day at a time, unit by unit."}
          {track === "intensive" &&
            "Your answers point to a pattern that's been hard to shift, so this plan builds in extra practice weeks. Repetition is how skills become automatic."}
        </p>
      </Card>
      <dl className="mt-6 space-y-4">
        <div>
          <dt className="font-semibold">Focus areas</dt>
          <dd className="text-muted">{plan.focusAreas.join(". ")}.</dd>
        </div>
        <div>
          <dt className="font-semibold">Each day</dt>
          <dd className="text-muted">
            A morning check-in (30 seconds), one session of {d.dailyMinutes === 5 ? "three to five minutes" : `up to ${d.dailyMinutes} minutes, with practice you can skip`}, and an evening check-in (30 seconds).
          </dd>
        </div>
        <div>
          <dt className="font-semibold">Reminders</dt>
          <dd className="text-muted">
            Morning at 8:00, evening at 21:30{plan.riskyWindow ? `, and a heads-up at ${plan.riskyWindow.start} before your riskiest time` : ""}. You can change these in Settings.
          </dd>
        </div>
        <div>
          <dt className="font-semibold">Your goal</dt>
          <dd className="text-muted">{it.goal === "quit" ? "Quit entirely" : `Cut back: ${it.limit}`}</dd>
        </div>
      </dl>

      <div className="mt-6">
        <Segmented
          label="Pace"
          value={track}
          onChange={(v) => set("track", v)}
          options={(["light", "standard", "intensive"] as Track[]).map((t) => ({ value: t, label: `${TRACK_INFO[t].name}, ${TRACK_INFO[t].weeks} wk` }))}
        />
      </div>

      <div className="mt-6">
        <p className="font-semibold">If an urge is still strong after your first skill, what should come next?</p>
        <p className="mb-3 text-[0.9375rem] text-muted">You can change this later.</p>
        <Tiles label="Escalation step" options={Object.keys(ESCALATIONS) as EscalationId[]} value={d.escalation} render={(k) => ESCALATIONS[k]} onChange={(v) => set("escalation", v)} />
      </div>

      {plan.severeDistress && (
        <Card tint="mist" className="mt-6">
          <p>Some of your answers suggest things are very hard right now. Before you start, we&apos;ll show you the Help page with people you can talk to.</p>
        </Card>
      )}
      <Next onClick={onNext}>This looks right</Next>
    </Frame>
  );
}

function InstallStep({ discreet, onNext }: { discreet: boolean; onNext: () => void }) {
  const [, force] = useState(0);
  const standalone = useClientValue(isStandalone, false);
  const ios = useClientValue(() => /iphone|ipad|ipod/i.test(navigator.userAgent), false);
  useEffect(() => {
    const off = onInstallPromptChange(() => force((x) => x + 1));
    return () => {
      off();
    };
  }, []);
  const prompt = getInstallPrompt();
  const name = discreet ? "Helper" : "Urge Helper";
  return (
    <section className="anim-fade">
      <h1 className="text-[1.75rem]">Save it to your home screen</h1>
      <p className="mt-2">
        This matters more than it sounds. On iPhone, Safari can erase a website&apos;s data after 7 days without use. Apps saved to the home screen are kept, and they
        can send your reminders.
      </p>
      {standalone ? (
        <Card tint="tide" className="mt-6">
          <p className="font-semibold">Already saved. You&apos;re all set.</p>
        </Card>
      ) : prompt ? (
        <Button
          full
          className="mt-6"
          onClick={async () => {
            await prompt.prompt();
            await prompt.userChoice;
            force((x) => x + 1);
          }}
        >
          Add “{name}” to home screen
        </Button>
      ) : ios ? (
        <Card className="mt-6">
          <ol className="list-decimal space-y-2 pl-5">
            <li>Tap the Share button in Safari&apos;s toolbar.</li>
            <li>Choose &ldquo;Add to Home Screen&rdquo;.</li>
            <li>Keep the name &ldquo;{name}&rdquo; and tap Add.</li>
          </ol>
        </Card>
      ) : (
        <Card className="mt-6">
          <p>Open your browser&apos;s menu and choose &ldquo;Install app&rdquo; or &ldquo;Add to Home screen&rdquo;. Keep the name &ldquo;{name}&rdquo;.</p>
        </Card>
      )}
      <Button full tone={standalone ? "primary" : "secondary"} className="mt-6" onClick={onNext}>
        {standalone ? "Continue" : "I'll do it later"}
      </Button>
    </section>
  );
}
