"use client";
/** Monthly booster (maintenance): one short lesson-sized moment and one small exercise. */
import { useEffect, useMemo, useState } from "react";
import { BOOSTERS } from "@content/course";
import { RISK_GROUP_LABELS, RISK_MAP, type RiskGroup } from "@content/lists";
import { BackLink, Button, ButtonLink, Card, Eyebrow, ListBuilder, Screen, TagPicker, TextArea, TextInput } from "@/components/ui";
import { Exercise } from "@/components/exercises";
import { UrgeSurfing } from "@/components/skill-runner";
import { useAppData } from "@/components/shell";
import { logPractice, savePlan } from "@/lib/actions";
import { diffDays } from "@/lib/appday";
import { setMeta, updateMeta } from "@/lib/db";
import { feedback } from "@/lib/feel";
import { boosterIndex } from "@/lib/maintenance";

export default function Booster() {
  const { raw, d } = useAppData();
  const [month, setMonth] = useState<number | null>(null);
  const [done, setDone] = useState(false);
  useEffect(() => {
    const m = Number(new URLSearchParams(window.location.search).get("m"));
    setMonth(Number.isInteger(m) && m >= 1 && m <= 120 ? m : 1);
  }, []);
  if (month == null) return null;
  const idx = boosterIndex(month);
  const b = BOOSTERS[idx - 1];
  const finish = async (note?: string) => {
    if (note?.trim()) await updateMeta("boosterNotes", (n) => [...(n ?? []), { month, text: note.trim(), at: new Date().toISOString() }]);
    await updateMeta("maintenance", (m) => ({ offeredDay: m?.offeredDay ?? null, returnModule: m?.returnModule ?? null, lastBoosterMonth: Math.max(m?.lastBoosterMonth ?? 0, month) }));
    feedback("done");
    setDone(true);
  };

  if (done)
    return (
      <Screen className="pt-16 text-center">
        <h1 className="font-display text-[2rem]">Booster done.</h1>
        <p className="mt-2 text-muted">The next one opens next month.</p>
        <ButtonLink href="/today" full className="mt-10">
          Done
        </ButtonLink>
      </Screen>
    );

  return (
    <Screen className="pt-4 pb-16">
      <BackLink href="/today" />
      <Eyebrow>Month {month} booster</Eyebrow>
      <h1 className="font-display text-[1.75rem]">{b.title}</h1>
      <p className="mt-2 text-[1.0625rem]">{b.exercise}.</p>
      {month > 12 && <p className="mt-1 text-sm text-muted">Second time round, with what you&rsquo;ve saved since.</p>}
      <div className="mt-6">
        <BoosterExercise idx={idx} raw={raw} d={d} onDone={finish} />
      </div>
    </Screen>
  );
}

type Ctx = ReturnType<typeof useAppData>;

function Note({ label, onDone, placeholder }: { label: string; onDone: (t: string) => void; placeholder?: string }) {
  const [t, setT] = useState("");
  return (
    <div>
      <TextArea label={label} value={t} onChange={setT} rows={2} placeholder={placeholder} />
      <Button full className="mt-6" disabled={!t.trim()} onClick={() => onDone(t)}>
        Save
      </Button>
    </div>
  );
}

function BoosterExercise({ idx, raw, d, onDone }: { idx: number; raw: Ctx["raw"]; d: Ctx["d"]; onDone: (note?: string) => void }) {
  const [reasons, setReasons] = useState(raw.meta.reasons ?? []);
  const [risk, setRisk] = useState(raw.meta.intake?.risk);
  const [answer, setAnswer] = useState("Play it forward: ");
  const [letter, setLetter] = useState("");
  const sleep = useMemo(() => {
    const evByDay = new Map(d.evenings.map((e) => [e.day, e]));
    const pick = (f: (s: string) => boolean) => {
      const v = d.mornings.filter((m) => f(m.sleep)).map((m) => evByDay.get(m.day)?.strongest).filter((x): x is number => x != null);
      return v.length ? Math.round((v.reduce((a, b) => a + b, 0) / v.length) * 10) / 10 : null;
    };
    return { short: pick((s) => s === "under6"), enough: pick((s) => s !== "under6") };
  }, [d.evenings, d.mornings]);

  switch (idx) {
    case 1:
      return (
        <div>
          {raw.meta.values?.ranked && <p className="font-display text-xl text-dawn-ink">{raw.meta.values.ranked.join(" · ")}</p>}
          <div className="mt-4">
            <ListBuilder label="Your reasons. Update one." items={reasons} onChange={setReasons} max={5} />
          </div>
          <Button
            full
            className="mt-6"
            onClick={async () => {
              await setMeta("reasons", reasons);
              onDone();
            }}
          >
            Save
          </Button>
        </div>
      );
    case 2:
      return (
        <UrgeSurfing
          ctx={{ meta: raw.meta }}
          guided
          minSeconds={180}
          onDone={async () => {
            await logPractice("urgeSurfing");
            onDone();
          }}
        />
      );
    case 3:
      return risk ? (
        <div>
          {(Object.keys(RISK_MAP) as RiskGroup[]).map((g) => (
            <TagPicker key={g} label={RISK_GROUP_LABELS[g]} options={[...new Set([...RISK_MAP[g], ...risk[g]])]} value={risk[g]} onChange={(v) => setRisk({ ...risk, [g]: v })} />
          ))}
          <Button
            full
            className="mt-6"
            onClick={async () => {
              await updateMeta("intake", (i) => ({ ...i!, risk }));
              onDone();
            }}
          >
            Save
          </Button>
        </div>
      ) : (
        <Note label="What has changed?" onDone={onDone} />
      );
    case 4:
      return (
        <div>
          <Card>
            {sleep.short != null && sleep.enough != null ? (
              <p>
                Strongest urge, on average: <strong>{sleep.short}</strong> after under 6 hours of sleep, <strong>{sleep.enough}</strong> after 6 or more.
              </p>
            ) : (
              <p className="text-muted">Not enough morning and evening check-ins yet to compare. The rule still helps.</p>
            )}
          </Card>
          <SleepRule onDone={onDone} />
        </div>
      );
    case 6: {
      const scores = [...raw.scores].sort((a, b) => a.at.localeCompare(b.at));
      const first = scores.find((s) => s.kind !== "intake") ?? scores[0];
      const last = scores.at(-1);
      const grad = d.course?.graduatedDay;
      const lapsesIn = (from: number, to: number) =>
        grad ? new Set(d.evenings.filter((e) => e.lapse && diffDays(grad, e.day) >= from && diffDays(grad, e.day) < to).map((e) => e.day)).size : 0;
      return (
        <div>
          <Card>
            <p>Score: {first ? first.score : "–"} then, {last ? last.score : "–"} now.</p>
            <p className="mt-1">Lapse days: {lapsesIn(0, 30)} in month 1, {lapsesIn(150, 180)} in the last month.</p>
          </Card>
          <ButtonLink href="/plan" tone="secondary" full className="mt-4">
            Update my plan
          </ButtonLink>
          <Button full className="mt-3" onClick={() => onDone()}>
            Done
          </Button>
        </div>
      );
    }
    case 7:
      return (
        <div>
          <TextInput label={'"I\'m fixed, I don\'t need this anymore."'} value={answer} onChange={setAnswer} />
          <Button
            full
            className="mt-6"
            disabled={!answer.replace(/^Play it forward:\s*/, "").trim()}
            onClick={async () => {
              await updateMeta("permission", (p) => [...(p ?? []).filter((x) => !x.thought.startsWith("I'm fixed")), { thought: "I'm fixed, I don't need this anymore.", answer: answer.trim() }]);
              onDone();
            }}
          >
            Save
          </Button>
        </div>
      );
    case 5:
      return <Note label="One real-life social thing this month" onDone={onDone} />;
    case 8:
      return <Note label="Is there anyone you want to tell more to? (private)" onDone={onDone} />;
    case 9:
      return <Note label="One new activity for your week" onDone={onDone} />;
    case 10:
      return <Exercise kind="deviceChecklist" raw={raw} onDone={() => onDone()} />;
    case 11:
      return (
        <div>
          {raw.meta.values?.ranked && <p className="mb-4 text-muted">Last time: {raw.meta.values.ranked.join(", ")}.</p>}
          <Exercise kind="valuesSort" raw={raw} onDone={() => onDone()} />
        </div>
      );
    case 12:
      return (
        <div>
          {raw.meta.letter ? (
            <Card tint="dawn">
              <p className="whitespace-pre-line">{raw.meta.letter.text}</p>
            </Card>
          ) : (
            <p className="text-muted">No letter saved from the course.</p>
          )}
          <div className="mt-6">
            <TextArea label="The next letter, to yourself one year from now" value={letter} onChange={setLetter} rows={4} />
          </div>
          <Button
            full
            className="mt-6"
            disabled={!letter.trim()}
            onClick={async () => {
              if (raw.meta.letter) await updateMeta("lettersPast", (p) => [...(p ?? []), { text: raw.meta.letter!.text, at: raw.meta.letter!.at }]);
              await setMeta("letter", { text: letter.trim(), at: new Date().toISOString() });
              onDone();
            }}
          >
            Seal it
          </Button>
        </div>
      );
    default:
      return <Note label="One line on how this month went" onDone={onDone} />;
  }
}

function SleepRule({ onDone }: { onDone: () => void }) {
  const [rule, setRule] = useState("");
  return (
    <div className="mt-4">
      <TextInput label="One sleep rule" value={rule} onChange={setRule} placeholder="Phone charges outside the bedroom by 22:30" />
      <Button
        full
        className="mt-6"
        disabled={!rule.trim()}
        onClick={async () => {
          await savePlan({ ifText: "it's bedtime", thenText: rule.trim(), source: "user", tags: ["Late night", "Bedroom"] });
          onDone();
        }}
      >
        Save
      </Button>
    </div>
  );
}
