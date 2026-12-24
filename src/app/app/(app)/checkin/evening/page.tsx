"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { getModule } from "@content/course";
import type { ModuleNumber } from "@content/types";
import { HALT, RISK_MAP } from "@content/lists";
import { APPLY_INPUT, APPLY_NOTE_LABEL } from "@content/apply";
import { Button, Card, Eyebrow, MoodPicker, NumberPad, Screen, TagPicker, TextArea, TextInput, Tiles, Toggle } from "@/components/ui";
import { QuizFlow, type QuizStep } from "@/components/quiz";
import { CheckinScene } from "@/components/art";
import { CheckinClosed, CheckinResult } from "@/components/checkin-parts";
import { useAppData } from "@/components/shell";
import { completeUnit, saveEvening } from "@/lib/actions";
import { syncPartner } from "@/lib/partner-client";
import { formatDay } from "@/lib/appday";
import { SKILLS } from "@/lib/skills";
import { useQueryParam } from "@/lib/hooks";
import { isOpen } from "@/lib/checkin-window";
import { bucket, urgesOn } from "@/lib/urge-log";
import { betterThanExpected, forecastLine, patterns, todaysPlan, weekTally } from "@/lib/checkin-insights";
import type { EveningCheckin } from "@/lib/types";

type Chain = NonNullable<EveningCheckin["chain"]>;
const EMPTY_CHAIN: Chain = { situation: "", thought: "", feeling: "", action: "", after: "" };
const FEELINGS = ["Bored", "Stressed", "Lonely", "Tired", "Anxious", "Down", "Restless", "Angry"];
const HELPERS = ["Phone out of reach", "Being around people", "Getting outside", "Exercise", "Staying busy", "Going to bed on time"];
const PLAN_RESULT: { v: NonNullable<EveningCheckin["planResult"]>; l: string }[] = [
  { v: "worked", l: "I used it and it worked" },
  { v: "partly", l: "Partly" },
  { v: "no", l: "It didn't work this time" },
  { v: "none", l: "The moment didn't come" },
];

export default function Evening() {
  const router = useRouter();
  const { raw, d, now } = useAppData();
  const q = useQueryParam("day");
  // Open 6 PM to 4 AM for today; last night's stays open until noon (d.backfillDays).
  // Frozen when the page opens, so the form doesn't jump if the day rolls over at 4 a.m.
  const [day] = useState<string | null>(() => {
    if (q && d.backfillDays.includes(q)) return q;
    if (isOpen("evening", now)) return d.today;
    return d.backfillDays[0] ?? null;
  });
  const morning = d.mornings.find((m) => m.day === day) ?? null;
  const plan = todaysPlan(morning, d.afternoons.find((a) => a.day === day) ?? null);
  const isToday = day === d.today;
  const prev = d.evenings.find((e) => e.day === day);

  const [lapse, setLapse] = useState<boolean | null>(prev ? prev.lapse : raw.slips.some((x) => x.day === day) ? true : null);
  // Urges logged during the day fill these in; the check-in can still change them.
  const [logged] = useState(() => (day ? urgesOn(raw.meta.urgeLogs ?? [], raw.reviews, day) : { count: 0, strongest: null }));
  const [urges, setUrges] = useState<EveningCheckin["urges"] | null>(prev?.urges ?? (logged.count ? bucket(logged.count) : null));
  const [strongest, setStrongest] = useState<number | null>(prev?.strongest ?? logged.strongest);
  const [triggers, setTriggers] = useState<string[]>(prev?.triggers ?? []);
  const [halt, setHalt] = useState<string[]>(prev?.halt ?? []);
  const [win, setWin] = useState(prev?.win ?? "");
  const [mood, setMood] = useState<number | null>(prev?.mood ?? null);
  const [uses, setUses] = useState<number | null>(prev?.uses ?? null);
  const [applyDone, setApplyDone] = useState(false);
  const [applyNote, setApplyNote] = useState("");
  const [planResult, setPlanResult] = useState<NonNullable<EveningCheckin["planResult"]> | null>(prev?.planResult ?? null);
  const [chain, setChain] = useState<Chain>(prev?.chain ?? EMPTY_CHAIN);
  const [feelings, setFeelings] = useState<string[]>(prev?.chain?.feeling ? prev.chain.feeling.split(", ") : []);
  const [reframe, setReframe] = useState(prev?.reframe ?? "");
  const [clearReason, setClearReason] = useState(prev?.clearReason ?? "");
  const [helped, setHelped] = useState<string[]>(prev?.helped ?? []);
  const [changeIf, setChangeIf] = useState(prev?.change?.ifText ?? "");
  const [changeThen, setChangeThen] = useState(prev?.change?.thenText ?? "");
  const [savePlanToo, setSavePlanToo] = useState(true);
  const [done, setDone] = useState(false);
  const setLink = (k: keyof Chain) => (v: string) => setChain((c) => ({ ...c, [k]: v }));

  const intake = raw.meta.intake;
  const triggerOptions = [
    ...new Set([...(intake ? [...intake.risk.times, ...intake.risk.places, ...intake.risk.moods, ...intake.risk.devices, ...intake.risk.situations] : []), ...(raw.meta.triggers ?? [])]),
  ];
  const fallback = triggerOptions.length ? triggerOptions : [...RISK_MAP.moods, ...RISK_MAP.places];
  const unit = d.unit;
  const applyUnit = isToday && unit?.kind === "apply" && unit.module && !d.paused && d.course?.unitDays.at(-1) !== d.today ? unit : null;
  const applyKind = applyUnit ? APPLY_INPUT[applyUnit.module as ModuleNumber] : null;

  const valid = lapse !== null && urges !== null && (urges === "0" || strongest !== null);

  const [gained, setGained] = useState(0);
  if (!day) return <CheckinClosed kind="evening" now={now} doneNow={false} />;

  const fullChain: Chain = { ...chain, feeling: [...feelings, ...(chain.feeling && !feelings.length ? [chain.feeling] : [])].join(", ") };
  const wroteChain = Object.values(fullChain).some((v) => v.trim());
  const hasChange = changeIf.trim() && changeThen.trim();

  const save = async () => {
    if (!valid) return;
    const got = await saveEvening({
      day,
      mood: mood ?? undefined,
      uses: lapse ? (uses ?? undefined) : 0,
      planResult: plan ? (planResult ?? undefined) : undefined,
      chain: wroteChain ? fullChain : undefined,
      reframe: reframe.trim() || undefined,
      clearReason: clearReason.trim() || undefined,
      helped: helped.length ? helped : undefined,
      change: hasChange ? { ifText: changeIf.trim(), thenText: changeThen.trim(), saved: savePlanToo } : undefined,
      lapse: lapse!,
      urges: urges!,
      strongest: urges === "0" ? null : strongest,
      triggers,
      halt,
      win: win.trim(),
      applyDone: applyUnit ? applyDone : undefined,
      applyNote: applyUnit ? applyNote : undefined,
    });
    if (applyUnit && applyDone) {
      await completeUnit(applyUnit.id, { rating: null, reflection: applyNote, faith: "" });
    }
    setGained(got);
    if (lapse) void syncPartner({ kind: "slip" });
    if (lapse) router.replace(`/app/slip?from=evening&day=${day}`);
    else setDone(true);
  };

  const when = isToday ? "today" : `on ${formatDay(day)}`;
  const hasUrges = urges !== null && urges !== "0";

  if (done) {
    const evs = [...d.evenings.filter((e) => e.day !== day), { day, lapse: false, urges: urges!, triggers, helped, planResult: planResult ?? undefined }];
    const t = weekTally([...raw.checkins.filter((c) => !(c.kind === "evening" && c.day === day)), { kind: "evening", day }], d.today);
    const better = betterThanExpected(d.mornings, evs, d.today);
    const fl = forecastLine(morning, false);
    const lines = [
      ...(fl ? [fl] : []),
      ...(fl && better >= 2 ? [`That's ${better} days this week that went better than you expected.`] : []),
      ...(reframe.trim() ? [`Worth keeping: “${reframe.trim()}”`] : []),
      ...(hasChange ? [`Tomorrow: if ${changeIf.trim()}, then ${changeThen.trim()}.${savePlanToo ? " Saved to My plan." : ""}`] : []),
      ...patterns(evs).slice(0, 2),
    ];
    return (
      <CheckinResult
        kind="evening"
        headline={win.trim() ? "Logged, win included." : "Logged. Rest well."}
        gained={gained}
        lines={lines}
        tally={`Evenings looked back on: ${t.evening} of the last 7 days.`}
        onDone={() => router.replace("/app/me")}
      />
    );
  }

  const optional = (value: string) => (value.trim() ? "Continue" : "Skip");
  const chainStep = (key: keyof Chain, title: string, sub: string, label: string, placeholder: string): QuizStep => ({
    key: `chain-${key}`,
    title,
    sub,
    body: (next) => (
      <>
        <TextArea label={label} value={chain[key]} onChange={setLink(key)} placeholder={placeholder} rows={3} maxLength={400} />
        <Button full className="mt-4" onClick={next}>
          {optional(chain[key])}
        </Button>
      </>
    ),
  });
  const cleanDay = lapse === false && urges === "0";
  const lookBack = lapse === false && hasUrges;

  const steps: QuizStep[] = [
    ...(plan
      ? [
          {
            key: "plan",
            title: isToday ? "How did this morning's plan go?" : "How did that morning's plan go?",
            body: (next: () => void) => (
              <>
                <Card tint="tide" className="mb-4">
                  <Eyebrow>You planned</Eyebrow>
                  <p className="text-[1.0625rem]">
                    <strong>If</strong> {plan.ifText}, <strong>then</strong> {plan.thenText}
                  </p>
                </Card>
                <Tiles
                  label="How the plan went"
                  options={PLAN_RESULT.map((r) => r.v)}
                  value={planResult}
                  render={(v) => PLAN_RESULT.find((r) => r.v === v)!.l}
                  onChange={(v) => {
                    setPlanResult(v);
                    next();
                  }}
                />
              </>
            ),
          },
        ]
      : []),
    {
      key: "lapse",
      title: isToday ? "Did you slip today?" : `Did you slip on ${formatDay(day)}?`,
      sub: "Either answer is fine. A slip doesn't erase your clean days.",
      body: (next) => (
        <Tiles
          label="Slip"
          options={["no", "yes"] as const}
          value={lapse === null ? null : lapse ? "yes" : "no"}
          render={(v) => (v === "no" ? "No" : "Yes, I slipped")}
          onChange={(v) => {
            setLapse(v === "yes");
            next();
          }}
        />
      ),
    },
    ...(lapse
      ? [
          {
            key: "uses",
            title: isToday ? "How many times today?" : "How many times that day?",
            sub: raw.settings.goal === "cutback" && raw.settings.limit ? `Your limit: ${raw.settings.limit}. The diary shows the two side by side.` : "Honest numbers make the pattern visible. Nobody else sees this.",
            body: (next: () => void) => (
              <Tiles
                label="Times"
                options={[1, 2, 3] as const}
                value={uses}
                render={(v) => (v === 3 ? "3 or more" : String(v))}
                onChange={(v) => {
                  setUses(v);
                  next();
                }}
              />
            ),
          },
        ]
      : []),
    {
      key: "mood",
      title: isToday ? "Overall, how was your mood today?" : "Overall, how was your mood that day?",
      sub: "Your diary puts mood next to urges, so you can see how they move together.",
      body: (next: () => void) => (
        <MoodPicker
          value={mood}
          onChange={(v) => {
            setMood(v);
            next();
          }}
        />
      ),
    },
    {
      key: "urges",
      title: `How many urges did you have ${when}?`,
      sub: logged.count ? `You logged ${logged.count} as ${logged.count === 1 ? "it" : "they"} happened, the strongest a ${logged.strongest}. Change it if you had more.` : undefined,
      body: (next) => (
        <Tiles
          label="Urges"
          options={["0", "1-2", "3+"] as const}
          value={urges}
          render={(v) => ({ "0": "None", "1-2": "1 or 2", "3+": "3 or more" })[v]}
          onChange={(v) => {
            setUrges(v);
            next();
          }}
        />
      ),
    },
    ...(hasUrges
      ? [
          {
            key: "strongest",
            title: "How strong was the strongest one?",
            sub: "1 is barely there, 10 is overwhelming.",
            body: (next: () => void) => (
              <NumberPad
                label="Strongest urge"
                value={strongest}
                onChange={(v) => {
                  setStrongest(v);
                  next();
                }}
              />
            ),
          },
          {
            key: "triggers",
            title: "What set them off?",
            sub: "Pick any that fit, or skip.",
            body: (next: () => void) => (
              <>
                <TagPicker label="Triggers" options={[...fallback, "Other"]} value={triggers} onChange={setTriggers} />
                {raw.meta.haltOn && <TagPicker label="Were you hungry, angry, lonely, tired, bored or stressed?" options={HALT} value={halt} onChange={setHalt} />}
                <Button full className="mt-4" onClick={next}>
                  {triggers.length || halt.length ? "Continue" : "Skip"}
                </Button>
              </>
            ),
          },
        ]
      : []),
    ...(lookBack
      ? [
          chainStep("situation", "Think of the hardest moment. What was happening?", "Where you were, the time, what you were doing. Looking at it step by step shows where to step in next time.", "What was happening", "For example: 11 PM, in bed, scrolling after a long day"),
          chainStep("thought", "What went through your head?", "The exact words, if you can.", "The thought", "For example: just a quick look, I've earned it"),
          {
            key: "chain-feeling",
            title: "What did you feel?",
            sub: "Pick any that fit.",
            body: (next: () => void) => (
              <>
                <TagPicker label="Feelings" options={FEELINGS} value={feelings} onChange={setFeelings} />
                <Button full className="mt-4" onClick={next}>
                  {feelings.length ? "Continue" : "Skip"}
                </Button>
              </>
            ),
          },
          chainStep("action", "What did you do?", "Anything that helped counts, even a little.", "What you did", "For example: got up and put the phone in the kitchen"),
          chainStep("after", "What happened after?", "How strong was it 10 minutes later? How did you feel?", "What happened after", "For example: it faded, I fell asleep"),
          ...(chain.thought.trim()
            ? [
                {
                  key: "reframe",
                  title: "What would you tell a friend who thought that?",
                  sub: `“${chain.thought.trim()}”`,
                  body: (next: () => void) => (
                    <>
                      <TextArea label="What you'd tell them" value={reframe} onChange={setReframe} placeholder="For example: a quick look never stays quick, and you'll feel worse after" rows={3} maxLength={300} />
                      <Button full className="mt-4" onClick={next}>
                        {optional(reframe)}
                      </Button>
                    </>
                  ),
                },
              ]
            : []),
        ]
      : []),
    ...(cleanDay
      ? [
          {
            key: "clear",
            title: isToday ? "No urges today. What kept it clear?" : "No urges that day. What kept it clear?",
            sub: "Knowing what works is how you repeat it.",
            body: (next: () => void) => (
              <>
                <TextArea label="What kept it clear" value={clearReason} onChange={setClearReason} placeholder="For example: busy day, gym after work, phone stayed in the kitchen" rows={3} maxLength={300} />
                <Button full className="mt-4" onClick={next}>
                  {optional(clearReason)}
                </Button>
              </>
            ),
          },
        ]
      : []),
    ...(lapse === false
      ? [
          {
            key: "helped",
            title: isToday ? "What helped today?" : "What helped that day?",
            sub: "Pick any. Over time this shows what works for you.",
            body: (next: () => void) => (
              <>
                <TagPicker label="What helped" options={[...SKILLS.filter((x) => d.unlocked(x.id)).map((x) => x.name), ...HELPERS]} value={helped} onChange={setHelped} />
                <Button full className="mt-4" onClick={next}>
                  {helped.length ? "Continue" : "Skip"}
                </Button>
              </>
            ),
          },
        ]
      : []),
    ...(applyUnit
      ? [
          {
            key: "apply",
            title: "Today's practice task",
            sub: capital(getModule(applyUnit.module as ModuleNumber).applyDay),
            body: (next: () => void) => (
              <>
                {applyKind === "tap" && <Toggle label="I did it" checked={applyDone} onChange={setApplyDone} />}
                {applyKind === "note" && (
                  <TextInput
                    label={APPLY_NOTE_LABEL[applyUnit.module as ModuleNumber] ?? "What happened"}
                    value={applyNote}
                    onChange={(v) => {
                      setApplyNote(v);
                      setApplyDone(!!v.trim());
                    }}
                    maxLength={200}
                  />
                )}
                {applyKind === "skill" && (
                  <Tiles
                    label="Skill you used"
                    options={SKILLS.filter((s) => d.unlocked(s.id)).map((s) => s.name)}
                    value={applyNote || null}
                    onChange={(v) => {
                      setApplyNote(v);
                      setApplyDone(true);
                    }}
                    columns={2}
                  />
                )}
                <Button full className="mt-4" onClick={next}>
                  {applyDone ? "Continue" : "Not today"}
                </Button>
              </>
            ),
          },
        ]
      : []),
    ...(lapse === false
      ? [
          {
            key: "change",
            title: "One change for tomorrow?",
            sub: "An if-then you'd like to try. Leave it blank to skip.",
            body: (next: () => void) => (
              <>
                <TextInput label="If" value={changeIf} onChange={setChangeIf} placeholder={plan?.ifText ?? "it's late and I'm in bed with my phone"} maxLength={140} />
                <div className="mt-3">
                  <TextInput label="Then" value={changeThen} onChange={setChangeThen} placeholder="I put the phone on the charger in the hall" maxLength={140} />
                </div>
                {hasChange && <Toggle label="Save it to My plan" checked={savePlanToo} onChange={setSavePlanToo} />}
                <Button full className="mt-4" onClick={next}>
                  {hasChange ? "Continue" : "Skip"}
                </Button>
              </>
            ),
          },
        ]
      : []),
    {
      key: "win",
      title: isToday ? "What's one thing that went well today?" : "What's one thing that went well that day?",
      sub: "Optional. Small counts.",
      body: () => (
        <>
          <TextInput label="One win" value={win} onChange={setWin} placeholder="For example: went to bed on time" maxLength={140} />
          <Button full className="mt-4" disabled={!valid} onClick={save}>
            {lapse ? "Save and continue" : "Save"}
          </Button>
        </>
      ),
    },
  ];

  return (
    <Screen>
      <QuizFlow art={<CheckinScene kind="evening" />} steps={steps} />
    </Screen>
  );
}

function capital(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
