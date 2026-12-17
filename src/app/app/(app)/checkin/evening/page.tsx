"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { getModule } from "@content/course";
import type { ModuleNumber } from "@content/types";
import { HALT, RISK_MAP } from "@content/lists";
import { APPLY_INPUT, APPLY_NOTE_LABEL } from "@content/apply";
import { Button, NumberPad, Screen, TagPicker, TextInput, Tiles, Toggle } from "@/components/ui";
import { QuizFlow, type QuizStep } from "@/components/quiz";
import { CheckinScene } from "@/components/art";
import { DoneFill } from "@/components/done-fill";
import { useAppData } from "@/components/shell";
import { completeUnit, saveEvening } from "@/lib/actions";
import { syncPartner } from "@/lib/partner-client";
import { formatDay } from "@/lib/appday";
import { SKILLS } from "@/lib/skills";
import { useQueryParam } from "@/lib/hooks";
import type { EveningCheckin } from "@/lib/types";

export default function Evening() {
  const router = useRouter();
  const { raw, d } = useAppData();
  const q = useQueryParam("day");
  // Frozen when the page opens, so the form doesn't jump if the day rolls over at 4 a.m.
  const [day] = useState(q && d.backfillDays.includes(q) ? q : d.today);
  const isToday = day === d.today;
  const prev = d.evenings.find((e) => e.day === day);

  const [lapse, setLapse] = useState<boolean | null>(prev ? prev.lapse : raw.slips.some((x) => x.day === day) ? true : null);
  const [urges, setUrges] = useState<EveningCheckin["urges"] | null>(prev?.urges ?? null);
  const [strongest, setStrongest] = useState<number | null>(prev?.strongest ?? null);
  const [triggers, setTriggers] = useState<string[]>(prev?.triggers ?? []);
  const [halt, setHalt] = useState<string[]>(prev?.halt ?? []);
  const [win, setWin] = useState(prev?.win ?? "");
  const [applyDone, setApplyDone] = useState(false);
  const [applyNote, setApplyNote] = useState("");
  const [done, setDone] = useState(false);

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
  const save = async () => {
    if (!valid) return;
    const got = await saveEvening({
      day,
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

  if (done)
    return (
      <Screen>
        <CheckinScene kind="evening" />
        <DoneFill text={`${win.trim() ? "Logged, win included." : "Logged. Rest well."}${gained ? ` +${gained} light.` : ""}`} onDone={() => router.replace("/app/me")} />
      </Screen>
    );

  const steps: QuizStep[] = [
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
    {
      key: "urges",
      title: `How many urges did you have ${when}?`,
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
