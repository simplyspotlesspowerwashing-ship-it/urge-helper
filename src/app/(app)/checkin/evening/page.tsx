"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { getModule } from "@content/course";
import type { ModuleNumber } from "@content/types";
import { HALT, RISK_MAP } from "@content/lists";
import { APPLY_INPUT, APPLY_NOTE_LABEL } from "@content/apply";
import { BackLink, Button, Card, Eyebrow, Screen, Slider, TagPicker, TextInput, Tiles, Toggle } from "@/components/ui";
import { CheckinScene } from "@/components/art";
import { DoneFill } from "@/components/done-fill";
import { useAppData } from "@/components/shell";
import { completeUnit, saveEvening } from "@/lib/actions";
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

  const save = async () => {
    if (!valid) return;
    await saveEvening({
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
    if (lapse) router.replace(`/slip?from=evening&day=${day}`);
    else setDone(true);
  };

  return (
    <Screen>
      <BackLink href="/today" />
      <CheckinScene kind="evening" />
      <h1 className="mt-5 text-[1.75rem]">{isToday ? "Evening check-in" : `Filling in ${formatDay(day)}`}</h1>
      {done ? (
        <DoneFill text={win.trim() ? "Logged, win included." : "Logged. Rest well."} onDone={() => router.replace("/today")} />
      ) : (
        <>
          <section className="mt-6">
            <h2 className="mb-3 text-lg">{isToday ? "Any lapse today?" : "Any lapse that day?"}</h2>
            <Tiles label="Lapse" options={["no", "yes"] as const} value={lapse === null ? null : lapse ? "yes" : "no"} onChange={(v) => setLapse(v === "yes")} render={(v) => (v === "no" ? "No" : "Yes")} columns={2} />
            {lapse && <p className="mt-2 text-[0.9375rem] text-muted">After this, a 2-minute look at what happened. Your total clean days stay as they are.</p>}
          </section>
          <section className="mt-6">
            <h2 className="mb-3 text-lg">Urges</h2>
            <Tiles label="Urges" options={["0", "1-2", "3+"] as const} value={urges} onChange={setUrges} render={(v) => (v === "1-2" ? "1–2" : v)} columns={3} />
          </section>
          {urges && urges !== "0" && (
            <section className="mt-6">
              <Slider label="Strongest urge" value={strongest} onChange={setStrongest} min={1} max={10} lowLabel="1 mild" highLabel="10 overwhelming" />
            </section>
          )}
          {urges && urges !== "0" && (
            <section className="mt-2">
              <TagPicker label="Triggers" options={[...fallback, "Other"]} value={triggers} onChange={setTriggers} />
              {raw.meta.haltOn && <TagPicker label="HALT check" options={HALT} value={halt} onChange={setHalt} />}
            </section>
          )}
          <section className="mt-4">
            <TextInput label="One win (optional)" value={win} onChange={setWin} placeholder="Anything that went right" maxLength={140} />
          </section>

          {applyUnit && (
            <Card tint="dawn" className="mt-4">
              <Eyebrow>Apply day</Eyebrow>
              <p className="mb-2">{capital(getModule(applyUnit.module as ModuleNumber).applyDay)}</p>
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
            </Card>
          )}

          <Button full className="mt-8" disabled={!valid} onClick={save}>
            {lapse ? "Save and continue" : "Save"}
          </Button>
        </>
      )}
    </Screen>
  );
}

function capital(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
