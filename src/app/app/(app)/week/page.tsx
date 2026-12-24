"use client";
/**
 * Plan the week out loud. A look back at last week's commitment (did it hold, what got in the
 * way), then this week's: one commitment in your own words and a number of evening check-ins,
 * said out loud and, if you like, sent to someone. Then the check-in cue: what the evening
 * check-in is tied to, with a calendar reminder.
 */
import { useState } from "react";
import { BackLink, Button, Card, PageTitle, Screen, Segmented, TagPicker, TextInput } from "@/components/ui";
import { CalendarReminder } from "@/components/calendar-reminder";
import { useAppData } from "@/components/shell";
import { updateMeta } from "@/lib/db";
import { formatDay } from "@/lib/appday";
import { feedback } from "@/lib/feel";
import { planFor, sayLine, toReview, weekFacts, weekStart, type WeekPlan } from "@/lib/week-plan";

const IDEAS = [
  "Keeping my phone out of the bedroom at night",
  "Doing a lesson every day",
  "Opening the Urge button before deciding anything",
  "Planning something good for my riskiest evening",
  "Being in bed by midnight",
];
const BLOCKERS = ["Busy or tired", "Forgot", "A hard day or low mood", "After a slip I stopped", "It felt like too much", "Felt fine, didn't seem needed"];
const CUES = ["When I plug my phone in at night", "When I brush my teeth at night", "When I get into bed", "Straight after dinner"];

export default function Week() {
  const { raw, d } = useAppData();
  const plans = raw.meta.weekPlans ?? [];
  const review = toReview(plans, d.today);
  const current = planFor(plans, d.today);
  const cue = raw.meta.checkinCue?.cue ?? null;

  return (
    <Screen className="pt-6 pb-40">
      <BackLink href="/app/me">Me</BackLink>
      <PageTitle sub="One commitment for the week, said out loud, and a look back when it ends. Goals you state and check on hold better than goals you keep in your head.">Your week</PageTitle>
      {review && <LookBack plan={review} />}
      {!review && (current ? <ThisWeek plan={current} /> : <Commit />)}
      {!review && <Cue cue={cue} defaultTime={raw.settings.eveningTime} />}
      {!review && plans.some((p) => p.review) && (
        <section className="mt-10" data-week-history>
          <h2 className="mb-3 font-semibold">Past weeks</h2>
          <ul className="space-y-2">
            {[...plans]
              .filter((p) => p.review)
              .reverse()
              .slice(0, 8)
              .map((p) => {
                const f = weekFacts(d.evenings, p.week, d.today);
                return (
                  <li key={p.week}>
                    <Card as="div">
                      <p className="text-[0.9375rem] text-muted">
                        Week of {formatDay(p.week)} · {p.review!.kept === "yes" ? "kept" : p.review!.kept === "partly" ? "partly kept" : "not this time"} · {f.evenings}/{p.evenings} evenings
                      </p>
                      <p className="mt-1">{p.commit}</p>
                    </Card>
                  </li>
                );
              })}
          </ul>
        </section>
      )}
    </Screen>
  );
}

function LookBack({ plan }: { plan: WeekPlan }) {
  const { d } = useAppData();
  const f = weekFacts(d.evenings, plan.week, d.today);
  const [kept, setKept] = useState<"yes" | "partly" | "no" | null>(null);
  const [blockers, setBlockers] = useState<string[]>([]);
  return (
    <section className="mt-6" data-week-review>
      <h2 className="font-display text-[1.375rem]">First, last week</h2>
      <Card className="mt-3" as="div">
        <p className="text-[0.9375rem] text-muted">You said:</p>
        <p className="mt-1 text-[1.0625rem]">“{sayLine(plan)}”</p>
        <p className="mt-3" data-week-facts>
          Evening check-ins: <b>{f.evenings}</b> of {plan.evenings} aimed for. {f.evenings ? `${f.clear} ${f.clear === 1 ? "evening" : "evenings"} without a slip.` : ""}
        </p>
      </Card>
      <Segmented
        label="Did the commitment hold?"
        options={[
          { value: "yes", label: "Yes" },
          { value: "partly", label: "Partly" },
          { value: "no", label: "Not this time" },
        ]}
        value={kept}
        onChange={setKept}
      />
      {kept && kept !== "yes" && <TagPicker label="What got in the way?" options={BLOCKERS} value={blockers} onChange={setBlockers} />}
      {kept && kept !== "yes" && blockers.includes("After a slip I stopped") && (
        <p className="mt-2 text-[0.9375rem]">That&apos;s a common way a week slides: one slip, then stepping away. This week, the plan for the day after a slip matters more than the plan for avoiding one.</p>
      )}
      <Button
        full
        className="mt-4"
        disabled={!kept}
        onClick={async () => {
          await updateMeta("weekPlans", (ps) => (ps ?? []).map((p) => (p.week === plan.week ? { ...p, review: { kept: kept!, blockers, at: new Date().toISOString() } } : p)));
          feedback("done");
        }}
      >
        Save, then plan this week
      </Button>
    </section>
  );
}

function Commit() {
  const { d } = useAppData();
  const [commit, setCommit] = useState("");
  const [evenings, setEvenings] = useState<5 | 6 | 7>(6);
  const [stage, setStage] = useState<"write" | "say">("write");
  const line = sayLine({ commit, evenings });
  const save = async () => {
    const p: WeekPlan = { week: weekStart(d.today), commit: commit.trim(), evenings, at: new Date().toISOString() };
    await updateMeta("weekPlans", (ps) => [...(ps ?? []).filter((x) => x.week !== p.week), p]);
    feedback("done");
  };
  if (stage === "say")
    return (
      <section className="mt-6" data-week-say>
        <h2 className="font-display text-[1.375rem]">Now say it out loud</h2>
        <p className="mt-1 text-muted">Read it aloud, in a normal voice. Hearing yourself say it is part of the commitment.</p>
        <Card tint="dawn" className="mt-4" as="div">
          <p className="font-display text-[1.375rem] leading-snug">“{line}”</p>
        </Card>
        <Button full className="mt-5" onClick={save}>
          I said it out loud
        </Button>
        <Button tone="quiet" full className="mt-2" onClick={() => setStage("write")}>
          Change it
        </Button>
      </section>
    );
  return (
    <section className="mt-6" data-week-commit>
      <h2 className="font-display text-[1.375rem]">This week, the week of {formatDay(weekStart(d.today))}</h2>
      <p className="mt-3 text-[0.875rem] font-semibold text-muted">Pick one, or write your own</p>
      <div className="-mx-5 mt-2 flex snap-x gap-2 overflow-x-auto scroll-px-5 px-5 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" role="radiogroup" aria-label="Ideas">
        {IDEAS.map((x) => (
          <button
            key={x}
            type="button"
            role="radio"
            aria-checked={commit === x}
            onClick={() => setCommit(x)}
            className={`min-h-11 shrink-0 snap-start rounded-full border-2 px-4 text-[0.9375rem] font-semibold whitespace-nowrap ${commit === x ? "border-tide bg-tide text-on-tide" : "border-line bg-surface text-text"}`}
          >
            {x}
          </button>
        ))}
      </div>
      <div className="mt-4">
        <TextInput label="This week I'm committing to…" value={commit} onChange={setCommit} maxLength={140} placeholder="Leaving my phone in the kitchen after 11" />
      </div>
      <Segmented
        label="Evening check-ins this week"
        options={[
          { value: 5, label: "5 evenings" },
          { value: 6, label: "6 evenings" },
          { value: 7, label: "Every evening" },
        ]}
        value={evenings}
        onChange={setEvenings}
      />
      <Button full className="mt-4" disabled={commit.trim().length < 4} onClick={() => setStage("say")}>
        Continue
      </Button>
    </section>
  );
}

function ThisWeek({ plan }: { plan: WeekPlan }) {
  const { d } = useAppData();
  const f = weekFacts(d.evenings, plan.week, d.today);
  const [shared, setShared] = useState<string | null>(null);
  const canShare = typeof navigator !== "undefined" && "share" in navigator;
  return (
    <section className="mt-6" data-week-current>
      <Card tint="dawn" as="div">
        <p className="text-[0.875rem] font-semibold">Week of {formatDay(plan.week)}</p>
        <p className="font-display mt-1 text-[1.25rem] leading-snug">“{sayLine(plan)}”</p>
        <p className="mt-3" data-week-progress>
          {f.evenings} of {plan.evenings} evening check-ins so far, {f.days} {f.days === 1 ? "day" : "days"} in.
        </p>
      </Card>
      <p className="mt-4 text-[0.9375rem] text-muted">
        Telling one person makes it more likely to hold. Only the sentence above is sent, in your own words, from your phone.
      </p>
      <Button
        tone="secondary"
        full
        className="mt-2"
        onClick={async () => {
          const text = `${sayLine(plan)} Ask me on Sunday how it went.`;
          try {
            if (canShare) {
              await navigator.share({ text });
              setShared("Sent.");
            } else {
              await navigator.clipboard.writeText(text);
              setShared("Copied. Paste it into a message to someone you trust.");
            }
          } catch {
            /* closed the share sheet */
          }
        }}
      >
        Send it to someone
      </Button>
      {shared && (
        <p className="mt-2 text-[0.9375rem]" role="status">
          {shared}
        </p>
      )}
    </section>
  );
}

function Cue({ cue, defaultTime }: { cue: string | null; defaultTime: string }) {
  const [editing, setEditing] = useState(!cue);
  const [pick, setPick] = useState<string>(cue ?? "");
  if (!editing && cue)
    return (
      <section className="mt-10" data-cue>
        <h2 className="font-semibold">Your check-in cue</h2>
        <p className="mt-1">{cue}, I do my evening check-in.</p>
        <Button small tone="quiet" className="mt-1" onClick={() => setEditing(true)}>
          Change it
        </Button>
      </section>
    );
  return (
    <section className="mt-10" data-cue>
      <h2 className="font-display text-[1.25rem]">Tie the check-in to something you already do</h2>
      <p className="mt-1 text-[0.9375rem] text-muted">A missed check-in is the usual start of drifting away. An if-then plan for the check-in itself makes it close to automatic.</p>
      <div className="mt-3 flex flex-col gap-2" role="radiogroup" aria-label="Cue">
        {CUES.map((c) => (
          <button
            key={c}
            type="button"
            role="radio"
            aria-checked={pick === c}
            onClick={() => setPick(c)}
            className={`min-h-12 rounded-[var(--radius-card)] border-2 px-4 text-left font-semibold ${pick === c ? "border-tide bg-tide text-on-tide" : "border-line bg-surface text-text"}`}
          >
            {c}
          </button>
        ))}
      </div>
      <div className="mt-3">
        <TextInput label="Or your own" value={CUES.includes(pick) ? "" : pick} onChange={setPick} placeholder="When I switch off the TV" maxLength={80} />
      </div>
      <p className="mt-1">…then I do my evening check-in.</p>
      <Button
        full
        className="mt-4"
        disabled={pick.trim().length < 4}
        onClick={async () => {
          const c = pick.trim().replace(/[,.]+$/, "");
          await updateMeta("checkinCue", () => ({ cue: c.charAt(0).toUpperCase() + c.slice(1), at: new Date().toISOString() }));
          feedback("done");
          setEditing(false);
        }}
      >
        Save my cue
      </Button>
      <div className="mt-6">
        <CalendarReminder defaultTime={defaultTime} />
      </div>
    </section>
  );
}
