"use client";
/**
 * Worksheets: four CBT tools that work from the person's own logs and answers. After the published
 * online program for problematic porn use (its diary, "My inputs", and closing review of the
 * hardest moments) and standard CBT practice (activity scheduling and thought records).
 */
import Link from "next/link";
import { useMemo, useState } from "react";
import { REPLACEMENTS } from "@content/lists";
import { BackLink, Button, Card, Eyebrow, NumberPad, PageTitle, Screen, Segmented, Slider, TagPicker, TextArea, TextInput, Tiles } from "@/components/ui";
import { HBars } from "@/components/charts";
import { useAppData } from "@/components/shell";
import { updateMeta } from "@/lib/db";
import { addDays, appDay, formatDay } from "@/lib/appday";
import { savePlan } from "@/lib/actions";
import { feedback } from "@/lib/feel";
import { useQueryParam } from "@/lib/hooks";
import { activityBuckets, expectVsActual, halfLine, knownThoughts, monthStats, toughestDays, toughestShared, TRAPS, type Activity } from "@/lib/worksheets";

type Kind = "activity" | "traps" | "toughest" | "month";
const SHEETS: { id: Kind; title: string; what: string }[] = [
  { id: "activity", title: "Plan something good", what: "Put one thing you'd enjoy, or feel good about, into a day. Rate how you expect it to feel, then how it actually felt." },
  { id: "traps", title: "Thinking traps", what: "Take one thought from a hard moment, name the trap it falls into, weigh it, and write a more balanced version." },
  { id: "toughest", title: "Your toughest moments", what: "Look back at your hardest days, what they had in common, and what you'd do differently at the first step." },
  { id: "month", title: "Monthly review", what: "The last 30 days from your check-ins, first half against second half, then one change for next month." },
];

export default function Worksheets() {
  const w = useQueryParam("w") as Kind | null;
  const sheet = SHEETS.find((s) => s.id === w);
  return (
    <Screen className="pt-6 pb-40">
      <BackLink href={sheet ? "/app/worksheets" : "/app/progress"}>{sheet ? "Worksheets" : "Progress"}</BackLink>
      {!sheet && <Index />}
      {sheet && (
        <div data-worksheet={sheet.id}>
          <PageTitle sub={sheet.what}>{sheet.title}</PageTitle>
          {sheet.id === "activity" && <ActivityPlanner />}
          {sheet.id === "traps" && <Traps />}
          {sheet.id === "toughest" && <Toughest />}
          {sheet.id === "month" && <Month />}
        </div>
      )}
    </Screen>
  );
}

function Index() {
  const { raw, d } = useAppData();
  const status: Record<Kind, string> = {
    activity: `${(raw.meta.activities ?? []).length} planned so far`,
    traps: `${(raw.meta.thoughtRecords ?? []).length} worked through`,
    toughest: `${toughestDays(d.evenings, d.today).length} hard days in the last 60`,
    month: `${monthStats(d.evenings, d.mornings, d.today).logged} of the last 30 days logged`,
  };
  return (
    <>
      <PageTitle sub="Short CBT exercises built from your own check-ins and answers. Each takes a few minutes.">Worksheets</PageTitle>
      <ul className="mt-4 space-y-3" data-worksheets>
        {SHEETS.map((s) => (
          <li key={s.id}>
            <Link href={`/app/worksheets?w=${s.id}`} className="block">
              <Card className="pressable">
                <h2 className="font-display text-lg">{s.title}</h2>
                <p className="text-[0.9375rem] text-muted">{s.what}</p>
                <p className="mt-2 text-sm font-semibold text-tide-ink">{status[s.id]}</p>
              </Card>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}

/* ---------- Activity planner ---------- */

const WHEN = ["Morning", "Afternoon", "Evening", "Late night"] as const;

function ActivityPlanner() {
  const { raw, d } = useAppData();
  const list = useMemo(() => raw.meta.activities ?? [], [raw.meta.activities]);
  const { ahead, toRate } = activityBuckets(list, d.today);
  const ev = expectVsActual(list);
  const [pick, setPick] = useState<string | null>(null);
  const [own, setOwn] = useState("");
  const [kind, setKind] = useState<Activity["kind"]>("enjoy");
  const [day, setDay] = useState<"today" | "tomorrow">("tomorrow");
  const [when, setWhen] = useState<(typeof WHEN)[number]>("Evening");
  const [expect, setExpect] = useState<number | null>(null);
  const what = own.trim() || pick;
  const upd = (id: string, patch: Partial<Activity>) => updateMeta("activities", (p) => (p ?? []).map((a) => (a.id === id ? { ...a, ...patch } : a)));

  return (
    <>
      {toRate.length > 0 && (
        <section className="mt-6" data-activity-rate>
          <h2 className="mb-3 font-semibold">How did it go?</h2>
          <div className="space-y-3">
            {toRate.map((a) => (
              <RateActivity key={a.id} a={a} onSave={(done, actual) => upd(a.id, { done, actual })} />
            ))}
          </div>
        </section>
      )}

      {ev && (
        <Card tint="dawn" className="mt-6" as="div">
          <p data-activity-learn>
            You did {ev.done} of {ev.planned} things you planned. On the {ev.n} you rated, you expected {ev.expect} out of 10 on average and rated them {ev.actual}.{" "}
            {ev.actual > ev.expect ? "They felt better than you expected. That's the point of planning ahead: how you expect something to feel isn't always a good guide to how it will." : "Keep the ones that scored highest and swap out the rest."}
          </p>
        </Card>
      )}

      {ahead.length > 0 && (
        <section className="mt-6">
          <h2 className="mb-3 font-semibold">Coming up</h2>
          <ul className="space-y-2" data-activity-ahead>
            {ahead.map((a) => (
              <li key={a.id}>
                <Card as="div">
                  <p className="font-semibold">{a.what}</p>
                  <p className="text-[0.9375rem] text-muted">
                    {a.day === d.today ? "Today" : formatDay(a.day)}, {a.when.toLowerCase()} · you expect {a.expect}/10
                  </p>
                </Card>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="mt-8">
        <h2 className="mb-3 font-semibold">Plan one</h2>
        <Segmented label="What kind" options={[{ value: "enjoy", label: "Something I'd enjoy" }, { value: "matters", label: "Something that matters to me" }]} value={kind} onChange={setKind} />
        <div className="mt-3">
          <Tiles label="Pick one" options={REPLACEMENTS} value={pick} onChange={setPick} columns={2} />
        </div>
        <div className="mt-4">
          <TextInput label="Or your own" value={own} onChange={setOwn} placeholder="Call my brother, the climbing wall, cook something new" />
        </div>
        <Segmented label="Which day" options={[{ value: "today", label: "Today" }, { value: "tomorrow", label: "Tomorrow" }]} value={day} onChange={setDay} />
        <Segmented label="When" options={WHEN.map((x) => ({ value: x, label: x }))} value={when} onChange={setWhen} />
        <p className="mt-2 text-[0.9375rem] text-muted">Tip: put it in or just before your riskiest time of day.</p>
        <div className="mt-4">
          <p className="mb-2 font-semibold">How much do you expect to enjoy it? (0 to 10)</p>
          <NumberPad label="How much do you expect to enjoy it? (0 to 10)" value={expect} onChange={setExpect} from={0} to={10} />
        </div>
        <Button
          full
          className="mt-6"
          disabled={!what || expect === null}
          onClick={async () => {
            const a: Activity = { id: `${Date.now()}`, day: day === "today" ? d.today : addDays(d.today, 1), when, what: what!, kind, expect: expect!, at: new Date().toISOString() };
            await updateMeta("activities", (p) => [...(p ?? []), a]);
            feedback("done");
            setPick(null);
            setOwn("");
            setExpect(null);
          }}
        >
          Add to my plan
        </Button>
      </section>
    </>
  );
}

function RateActivity({ a, onSave }: { a: Activity; onSave: (done: boolean, actual?: number) => void }) {
  const [did, setDid] = useState<"yes" | "no" | null>(null);
  const [actual, setActual] = useState<number | null>(null);
  return (
    <Card as="div">
      <p className="font-semibold">
        {a.what} · {formatDay(a.day)}
      </p>
      <p className="mb-3 text-[0.9375rem] text-muted">You expected {a.expect}/10.</p>
      <Segmented label="Did you do it?" options={[{ value: "yes", label: "Yes" }, { value: "no", label: "Not this time" }]} value={did} onChange={setDid} />
      {did === "yes" && <p className="mt-2 mb-2 font-semibold">How did it actually feel? (0 to 10)</p>}
      {did === "yes" && <NumberPad label="How did it actually feel? (0 to 10)" value={actual} onChange={setActual} from={0} to={10} />}
      <Button small className="mt-3" disabled={!did || (did === "yes" && actual === null)} onClick={() => onSave(did === "yes", did === "yes" ? actual! : undefined)}>
        Save
      </Button>
    </Card>
  );
}

/* ---------- Thinking traps ---------- */

function Traps() {
  const { raw, d } = useAppData();
  const known = knownThoughts(d.evenings, raw.meta.permission ?? []);
  const past = [...(raw.meta.thoughtRecords ?? [])].reverse();
  const [step, setStep] = useState(0);
  const [situation, setSituation] = useState("");
  const [thought, setThought] = useState("");
  const [before, setBefore] = useState<number | null>(null);
  const [traps, setTraps] = useState<string[]>([]);
  const [forIt, setForIt] = useState("");
  const [against, setAgainst] = useState("");
  const [answer, setAnswer] = useState("");
  const [after, setAfter] = useState<number | null>(null);
  const [saved, setSaved] = useState<number | null>(null);
  const reset = () => {
    setStep(0);
    setSituation("");
    setThought("");
    setBefore(null);
    setTraps([]);
    setForIt("");
    setAgainst("");
    setAnswer("");
    setAfter(null);
  };
  const names = traps.map((t) => TRAPS.find((x) => x.name === t)?.name ?? t);

  if (saved !== null)
    return (
      <Card tint="tide" className="mt-6" as="div">
        <p role="status" data-traps-result>
          Belief went from {before} to {saved}.{" "}
          {saved < (before ?? 0) ? "The thought has less grip when you look at it straight." : "It still feels true, and that's useful to know. Try it again after the next hard moment."}
        </p>
        <Button
          small
          tone="secondary"
          className="mt-3"
          onClick={() => {
            setSaved(null);
            reset();
          }}
        >
          Do another
        </Button>
      </Card>
    );

  return (
    <>
      <ol className="mt-6 space-y-5">
        <li>
          <Eyebrow>1 · The thought</Eyebrow>
          {known.length > 0 && (
            <div className="mb-3">
              <p className="mb-2 text-[0.9375rem] text-muted">From your check-ins:</p>
              <Tiles label="Thoughts you wrote down" options={known} value={known.includes(thought) ? thought : null} onChange={setThought} />
            </div>
          )}
          <TextInput label="The thought, in its own words" value={thought} onChange={setThought} placeholder="Just once won't matter" />
          <TextInput label="When it showed up" value={situation} onChange={setSituation} placeholder="Midnight, in bed, after a bad day" />
          <Slider label="How much you believed it then (0–100)" value={before} onChange={setBefore} min={0} max={100} />
          {step === 0 && (
            <Button full disabled={!thought.trim() || before === null} onClick={() => setStep(1)}>
              Next
            </Button>
          )}
        </li>
        {step >= 1 && (
          <li>
            <Eyebrow>2 · Which traps does it fall into?</Eyebrow>
            <ul className="mb-3 space-y-1 text-[0.9375rem] text-muted">
              {TRAPS.map((t) => (
                <li key={t.id}>
                  <b className="text-text">{t.name}:</b> “{t.eg}”
                </li>
              ))}
            </ul>
            <TagPicker label="Traps" options={TRAPS.map((t) => t.name)} value={traps} onChange={setTraps} />
            {step === 1 && (
              <Button full className="mt-3" disabled={!traps.length} onClick={() => setStep(2)}>
                Next
              </Button>
            )}
          </li>
        )}
        {step >= 2 && (
          <li>
            <Eyebrow>3 · Weigh it</Eyebrow>
            <TextArea label="What makes it feel true?" value={forIt} onChange={setForIt} rows={2} />
            <TextArea label="What doesn't fit? What does it leave out?" value={against} onChange={setAgainst} rows={2} placeholder="Times it wasn't true, what happened after, what you know at noon" />
            {step === 2 && (
              <Button full disabled={!against.trim()} onClick={() => setStep(3)}>
                Next
              </Button>
            )}
          </li>
        )}
        {step >= 3 && (
          <li>
            <Eyebrow>4 · A more balanced thought</Eyebrow>
            <p className="mb-2 text-[0.9375rem] text-muted">Not the opposite, just truer: one that takes in both sides. It can help to write what you&apos;d tell a friend.</p>
            <TextArea label="Balanced thought" value={answer} onChange={setAnswer} rows={2} />
            <Slider label="How much you believe the first thought now (0–100)" value={after} onChange={setAfter} min={0} max={100} />
            <Button
              full
              disabled={!answer.trim() || after === null}
              onClick={async () => {
                await updateMeta("thoughtRecords", (t) => [
                  ...(t ?? []),
                  { at: new Date().toISOString(), situation: situation.trim(), thought: thought.trim(), before: before!, answer: answer.trim(), after: after!, traps: names, evidenceFor: forIt.trim(), evidenceAgainst: against.trim() },
                ]);
                feedback("done");
                setSaved(after);
              }}
            >
              Save
            </Button>
          </li>
        )}
      </ol>

      {past.length > 0 && (
        <section className="mt-10" data-traps-past>
          <h2 className="mb-3 font-semibold">Worked through before</h2>
          <ul className="space-y-2">
            {past.slice(0, 10).map((r) => (
              <li key={r.at}>
                <Card as="div">
                  <p className="text-[0.9375rem] text-muted">
                    {formatDay(appDay(new Date(r.at)))}
                    {r.traps?.length ? ` · ${r.traps.join(", ")}` : ""} · belief {r.before} → {r.after}
                  </p>
                  <p className="mt-1">
                    <s className="text-muted">“{r.thought}”</s>
                  </p>
                  <p className="mt-1">“{r.answer}”</p>
                </Card>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

/* ---------- Toughest moments ---------- */

function Toughest() {
  const { raw, d } = useAppData();
  const days = toughestDays(d.evenings, d.today);
  const shared = toughestShared(days);
  const notes = raw.meta.toughestNotes ?? {};
  if (!days.length)
    return (
      <Card className="mt-6" as="div">
        <p>No hard days logged in the last 60: no slips and no urges of 6 or more. This fills in from your evening check-ins.</p>
      </Card>
    );
  return (
    <>
      {shared.length > 0 && (
        <div className="mt-6" data-toughest-shared>
          <HBars title="What your hardest days had in common" summary="Triggers that came up on 2 or more of them." items={shared} unit="days" color="var(--c-ember)" />
        </div>
      )}
      <ul className="mt-6 space-y-3" data-toughest>
        {days.map((e) => (
          <li key={e.day}>
            <ToughDay e={e} note={notes[e.day]?.text ?? ""} />
          </li>
        ))}
      </ul>
    </>
  );
}

function ToughDay({ e, note }: { e: ReturnType<typeof toughestDays>[number]; note: string }) {
  const [text, setText] = useState(note);
  const [saved, setSaved] = useState(!!note);
  const c = e.chain;
  return (
    <Card as="div">
      <p className="text-[0.9375rem] font-semibold text-muted">
        {formatDay(e.day)} · {e.lapse ? "a slip" : `urge ${e.strongest}/10`}
        {e.triggers?.length ? ` · ${e.triggers.join(", ")}` : ""}
      </p>
      {c?.situation && (
        <dl className="mt-2 space-y-1 text-[0.9375rem]">
          <Row k="What was happening" v={c.situation} />
          <Row k="The thought" v={c.thought} />
          <Row k="What you did" v={c.action} />
          <Row k="After" v={c.after} />
        </dl>
      )}
      {e.helped?.length ? <p className="mt-2 text-[0.9375rem]">What helped: {e.helped.join(", ")}</p> : null}
      <div className="mt-3">
        <TextArea
          label="Knowing what you know now, what would you do at the first step?"
          value={text}
          onChange={(v) => {
            setText(v);
            setSaved(false);
          }}
          rows={2}
        />
        <Button
          small
          tone="secondary"
          disabled={!text.trim() || saved}
          onClick={async () => {
            await updateMeta("toughestNotes", (n) => ({ ...(n ?? {}), [e.day]: { text: text.trim(), at: new Date().toISOString() } }));
            setSaved(true);
          }}
        >
          {saved ? "Saved" : "Save"}
        </Button>
      </div>
    </Card>
  );
}

function Row({ k, v }: { k: string; v?: string }) {
  if (!v?.trim()) return null;
  return (
    <div>
      <dt className="inline font-semibold">{k}: </dt>
      <dd className="inline">{v}</dd>
    </div>
  );
}

/* ---------- Monthly review ---------- */

function Month() {
  const { raw, d } = useAppData();
  const m = monthStats(d.evenings, d.mornings, d.today);
  const line = halfLine(m.first, m.second);
  const last = (raw.meta.monthReviews ?? []).at(-1);
  const [well, setWell] = useState("");
  const [change, setChange] = useState("");
  const [ifText, setIf] = useState("");
  const [thenText, setThen] = useState("");
  const [done, setDone] = useState(false);

  if (m.logged < 7)
    return (
      <Card className="mt-6" as="div">
        <p data-month-early>
          {m.logged} of the last 30 days logged so far. The review needs at least 7 evening check-ins so it reflects your month, not a couple of days.
        </p>
      </Card>
    );

  return (
    <>
      <Card className="mt-6" as="div">
        <div data-month-stats>
          <p>
            <b>{m.logged}</b> of 30 days logged · <b>{m.clear}</b> without a slip · <b>{m.slips}</b> {m.slips === 1 ? "slip" : "slips"}
          </p>
          {m.plansTried > 0 && (
            <p className="mt-1">
              Morning plans held fully on <b>{m.plansHeld}</b> of {m.plansTried} days you tried one.
            </p>
          )}
          {line && <p className="mt-2">{line}</p>}
        </div>
      </Card>
      {m.first.avgUrge !== null && m.second.avgUrge !== null && (
        <div className="mt-4">
          <HBars
            title="Average urge strength"
            summary="Logged days only, 0 to 10."
            items={[
              { label: `Days 1–15 (${m.first.logged})`, n: m.first.avgUrge },
              { label: `Days 16–30 (${m.second.logged})`, n: m.second.avgUrge },
            ]}
            unit="average"
            color="var(--c-mist)"
          />
        </div>
      )}
      {m.triggers.length > 0 && (
        <div className="mt-4">
          <HBars title="Top triggers this month" summary="Days each came up." items={m.triggers} unit="days" />
        </div>
      )}
      {m.helped.length > 0 && (
        <div className="mt-4">
          <HBars title="What helped most" summary="Days you said each one helped." items={m.helped} unit="days" color="var(--c-tide)" />
        </div>
      )}

      {last && (
        <Card tint="mist" className="mt-6" as="div">
          <p className="text-[0.9375rem] font-semibold">Last review, {formatDay(appDay(new Date(last.at)))}</p>
          <p className="mt-1">You wanted to change: “{last.change}”</p>
        </Card>
      )}

      {done ? (
        <Card tint="tide" className="mt-6" as="div">
          <p role="status" data-month-saved>
            Review saved{ifText.trim() && thenText.trim() ? ", and the plan is in your plans" : ""}. Come back in a month and compare.
          </p>
        </Card>
      ) : (
        <section className="mt-8">
          <h2 className="mb-3 font-semibold">Your review</h2>
          <TextArea label="What went better than you expected this month?" value={well} onChange={setWell} rows={2} />
          <TextArea label="What's the one thing to change next month?" value={change} onChange={setChange} rows={2} />
          <p className="mb-2 font-semibold">Turn it into a plan (optional)</p>
          <TextInput label="If" value={ifText} onChange={setIf} placeholder="it's Friday night and I'm home alone" />
          <TextInput label="Then" value={thenText} onChange={setThen} placeholder="I go to the climbing wall" />
          <Button
            full
            className="mt-4"
            disabled={!well.trim() || !change.trim()}
            onClick={async () => {
              const plan = ifText.trim() && thenText.trim() ? { ifText: ifText.trim(), thenText: thenText.trim() } : undefined;
              if (plan) await savePlan({ ...plan, source: "user", tags: [] });
              await updateMeta("monthReviews", (r) => [...(r ?? []), { at: new Date().toISOString(), well: well.trim(), change: change.trim(), plan }]);
              feedback("done");
              setDone(true);
            }}
          >
            Save review
          </Button>
        </section>
      )}
    </>
  );
}
