"use client";
/**
 * One interactive component per course exercise (31 kinds). Each saves what the spec's "Saved"
 * line names, then calls onDone. The exercise instructions are shown above by the session runner.
 */
import { BORED_CHOICES } from "@/lib/stay-personal";
import { useMemo, useState, type ReactNode } from "react";
import {
  BALANCE_AREAS,
  BLEW_IT_EXAMPLES,
  COMPASSION_SCRIPT,
  DISTRACTIONS,
  EXIT_NEXT,
  EXIT_PHONE,
  EXIT_PLACE,
  EXTRA_PLAN_SITUATIONS,
  FIRST_PLAN_MOMENTS,
  FIRST_PLAN_MOVES,
  FEED_ACTIONS,
  FUTURE_RISKS,
  HALT,
  JOBS,
  MOVEMENTS,
  PERMISSION_THOUGHTS,
  REPLACEMENTS,
  RISK_MAP,
  ROOM_RULES,
  VALUE_CARDS,
  WARNING_SIGNS,
} from "@content/lists";
import { DEVICE_GUIDES, DEVICE_STEPS } from "@content/device-setup";
import type { ExerciseKind } from "@content/types";
import type { ProgramDay } from "@content/program";
import { Button, Card, ListBuilder, Segmented, Slider, TagPicker, TextArea, TextInput, Tiles, TimeField, Toggle } from "./ui";
import { Delay, Move, ThoughtCheck } from "./skill-runner";
import { Ring } from "./wave";
import { patchSettings, setMeta, updateMeta } from "@/lib/db";
import { logPractice, savePlan } from "@/lib/actions";
import { SKILLS } from "@/lib/skills";
import type { Raw } from "@/lib/derive";
import { rpSections } from "@/lib/rp";
import type { Chain } from "@/lib/types";

export interface ExProps {
  raw: Raw;
  onDone: () => void;
  /** Practice days and targeted reviews repeat an exercise: start from a blank entry. */
  repeat?: boolean;
  /** The program day, for the generic formats (reflect, pick, ruler). */
  day?: ProgramDay;
}

const now = () => new Date().toISOString();
const uniq = <T,>(a: T[]) => [...new Set(a)];

function Save({ disabled, onClick, children = "Save and continue" }: { disabled?: boolean; onClick: () => void | Promise<void>; children?: ReactNode }) {
  const [busy, setBusy] = useState(false);
  return (
    <Button
      full
      className="mt-8"
      disabled={disabled || busy}
      onClick={async () => {
        setBusy(true);
        try {
          await onClick();
        } finally {
          setBusy(false);
        }
      }}
    >
      {children}
    </Button>
  );
}

function Q({ children }: { children: ReactNode }) {
  return <p className="mt-6 mb-2 font-semibold">{children}</p>;
}

/** Tap items in order to rank them. */
export function RankPicker({ options, value, onChange, count, label }: { options: string[]; value: string[]; onChange: (v: string[]) => void; count: number; label: string }) {
  return (
    <div role="group" aria-label={label}>
      <p className="mb-2 text-[0.9375rem] text-muted">
        Tap in order, most important first. {value.length}/{Math.min(count, options.length)}
      </p>
      <ul className="space-y-2">
        {options.map((o) => {
          const i = value.indexOf(o);
          const on = i >= 0;
          return (
            <li key={o}>
              <button
                type="button"
                aria-pressed={on}
                onClick={() => onChange(on ? value.filter((x) => x !== o) : value.length < count ? [...value, o] : value)}
                className={`flex min-h-14 w-full items-center gap-3 rounded-[var(--radius-card)] border-2 px-4 text-left font-semibold ${
                  on ? "border-tide bg-tide-soft" : "border-line bg-surface"
                }`}
              >
                <span className={`font-display flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${on ? "bg-tide text-on-tide" : "border-2 border-line"}`} aria-hidden>
                  {on ? i + 1 : ""}
                </span>
                <span>{o}</span>
                {on && <span className="sr-only">ranked {i + 1}</span>}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/* ---------------- Module 1 ---------------- */

function Jobs({ raw, onDone }: ExProps) {
  const [all, setAll] = useState<string[]>(raw.meta.jobs?.all ?? []);
  const [top, setTop] = useState<string[]>(raw.meta.jobs?.top ?? []);
  const saved = raw.meta.boredPicks ?? [];
  const [bored, setBored] = useState<string[]>(saved.filter((x) => BORED_CHOICES.includes(x)));
  const [own, setOwn] = useState<string[]>(saved.filter((x) => !BORED_CHOICES.includes(x)));
  const [stage, setStage] = useState<"pick" | "rank" | "bored">("pick");
  if (stage === "pick")
    return (
      <div>
        <TagPicker label="Every job it does for you" options={JOBS} value={all} onChange={setAll} />
        <Save disabled={!all.length} onClick={() => (all.length <= 3 ? (setTop(all), setStage("rank")) : setStage("rank"))}>
          Continue
        </Save>
      </div>
    );
  if (stage === "rank")
    return (
      <div>
        <RankPicker label="Top 3 jobs" options={all} value={top.filter((t) => all.includes(t))} onChange={setTop} count={3} />
        <Save disabled={top.length < Math.min(3, all.length)} onClick={() => setStage("bored")}>
          Continue
        </Save>
      </div>
    );
  // Boredom is one of the jobs most tied to problem use; a ready list replaces it. Shown on "I'm bored" after a session.
  return (
    <div>
      <p className="mb-4 text-muted">When boredom is the job, what will you do instead? These come up first when you tap &ldquo;I&rsquo;m bored&rdquo; after an urge. You can change them on your Plan page.</p>
      <TagPicker label="Pick a few" options={BORED_CHOICES} value={bored} onChange={setBored} />
      <ListBuilder label="Your own (optional)" items={own} onChange={setOwn} placeholder="Something you'd actually do" />
      <Save
        disabled={bored.length + own.length < 2}
        onClick={async () => {
          await setMeta("jobs", { all, top });
          await setMeta("boredPicks", [...bored, ...own]);
          onDone();
        }}
      />
      {bored.length + own.length < 2 && <p className="mt-2 text-[0.9375rem] text-muted">Pick at least 2.</p>}
    </div>
  );
}

const GRID_BOXES = [
  { key: "keepGood", label: "Good things about keeping the habit" },
  { key: "keepBad", label: "Bad things about keeping it" },
  { key: "changeGood", label: "Good things about changing" },
  { key: "changeHard", label: "Hard things about changing" },
] as const;

function Grid({ raw, onDone, repeat }: ExProps) {
  const [g, setG] = useState(raw.meta.grid ?? { keepGood: [], keepBad: [], changeGood: [], changeHard: [] });
  const ok = GRID_BOXES.every((b) => g[b.key].length > 0);
  return (
    <div className="space-y-6">
      {repeat && <p className="text-muted">Your grid from Unit 1. Add anything that has changed since.</p>}
      {GRID_BOXES.map((b) => (
        <ListBuilder key={b.key} label={b.label} items={g[b.key]} onChange={(v) => setG({ ...g, [b.key]: v })} placeholder="Add one" />
      ))}
      {!ok && <p className="text-[0.9375rem] text-muted">One or more items in each box.</p>}
      <Save
        disabled={!ok}
        onClick={async () => {
          await setMeta("grid", g);
          onDone();
        }}
      />
    </div>
  );
}

function ValuesSort({ raw, onDone }: ExProps) {
  const [picked, setPicked] = useState<string[]>(raw.meta.values?.picked ?? []);
  const [ranked, setRanked] = useState<string[]>(raw.meta.values?.ranked ?? []);
  const [stage, setStage] = useState<"pick" | "rank">("pick");
  if (stage === "pick")
    return (
      <div>
        <TagPicker label="Pick 5 values" options={VALUE_CARDS} value={picked} onChange={setPicked} max={5} />
        <Save disabled={picked.length !== 5} onClick={() => setStage("rank")}>
          Continue
        </Save>
      </div>
    );
  return (
    <div>
      <RankPicker label="Rank your top 3" options={picked} value={ranked.filter((r) => picked.includes(r))} onChange={setRanked} count={3} />
      <Save
        disabled={ranked.length < 3}
        onClick={async () => {
          await setMeta("values", { picked, ranked });
          await updateMeta("valuesHistory", (h) => [...(h ?? []), { at: now(), ranked }]);
          onDone();
        }}
      />
    </div>
  );
}

function GapSentence({ raw, onDone }: ExProps) {
  const prev = raw.meta.gap?.match(/^I want to be someone who (.*), and this habit gets in the way by (.*)\.$/);
  const [a, setA] = useState(prev?.[1] ?? "");
  const [b, setB] = useState(prev?.[2] ?? "");
  const sentence = `I want to be someone who ${a.trim() || "___"}, and this habit gets in the way by ${b.trim() || "___"}.`;
  return (
    <div>
      <TextInput label="I want to be someone who…" value={a} onChange={setA} maxLength={160} />
      <div className="mt-4">
        <TextInput label="…and this habit gets in the way by…" value={b} onChange={setB} maxLength={160} />
      </div>
      <Card className="mt-6" tint="dawn">
        <p className="font-display text-lg">{sentence}</p>
      </Card>
      <Save
        disabled={!a.trim() || !b.trim()}
        onClick={async () => {
          await setMeta("gap", `I want to be someone who ${a.trim().replace(/[.,]$/, "")}, and this habit gets in the way by ${b.trim().replace(/[.,]$/, "")}.`);
          onDone();
        }}
      />
    </div>
  );
}

const LETTER_PROMPTS = ["A year from now, I'm glad I…", "What's different in my days is…", "What I want you to remember is…"];

function Letter({ raw, onDone }: ExProps) {
  const [parts, setParts] = useState<string[]>(["", "", ""]);
  const [stage, setStage] = useState<"letter" | "confidence">(raw.meta.letter ? "confidence" : "letter");
  const [score, setScore] = useState<number | null>(null);
  const [whyNotLower, setWhy] = useState("");
  const [upOne, setUp] = useState("");
  if (stage === "letter")
    return (
      <div>
        <p className="text-muted">Three to five sentences. Write to yourself one year from now.</p>
        {LETTER_PROMPTS.map((p, i) => (
          <div key={p} className="mt-4">
            <TextArea label={p} value={parts[i]} rows={2} onChange={(v) => setParts(parts.map((x, j) => (j === i ? v : x)))} />
          </div>
        ))}
        <Save
          disabled={parts.filter((p) => p.trim()).length < 2}
          onClick={async () => {
            const text = parts
              .map((p, i) => (p.trim() ? `${LETTER_PROMPTS[i].replace("…", "")} ${p.trim()}` : ""))
              .filter(Boolean)
              .join(" ");
            await setMeta("letter", { text, at: now() });
            setStage("confidence");
          }}
        >
          Seal the letter
        </Save>
      </div>
    );
  return (
    <div>
      <Slider label="How confident are you that you can make this change? (0–10)" value={score} onChange={setScore} min={0} max={10} lowLabel="0 not at all" highLabel="10 completely" />
      <div className="mt-4">
        <TextInput label="Why not lower?" value={whyNotLower} onChange={setWhy} />
      </div>
      <div className="mt-4">
        <TextInput label="What would move it up one point?" value={upOne} onChange={setUp} />
      </div>
      <Save
        disabled={score === null}
        onClick={async () => {
          await updateMeta("confidence", (c) => [...(c ?? []), { score: score!, whyNotLower: whyNotLower.trim(), upOne: upOne.trim(), at: now() }]);
          onDone();
        }}
      />
    </div>
  );
}

/* ---------------- Module 2 ---------------- */

function Loop({ onDone }: ExProps) {
  const [cue, setCue] = useState("");
  const [routine, setRoutine] = useState("");
  const [reward, setReward] = useState("");
  const cues: string[] = [...RISK_MAP.times, ...RISK_MAP.places, ...RISK_MAP.moods];
  return (
    <div>
      <Q>The cue: time, place, or feeling</Q>
      <Tiles label="Cue" options={cues} value={cues.includes(cue) ? cue : null} onChange={setCue} columns={2} />
      <div className="mt-3">
        <TextInput label="Or describe it" value={cues.includes(cue) ? "" : cue} onChange={setCue} />
      </div>
      <div className="mt-6">
        <TextInput label="The routine: what you did" value={routine} onChange={setRoutine} />
      </div>
      <div className="mt-4">
        <TextInput label="The reward: what you got from it" value={reward} onChange={setReward} />
      </div>
      <Save
        disabled={!cue.trim() || !routine.trim() || !reward.trim()}
        onClick={async () => {
          await updateMeta("loops", (l) => [...(l ?? []), { cue: cue.trim(), routine: routine.trim(), reward: reward.trim(), at: now() }]);
          onDone();
        }}
      />
    </div>
  );
}

/** Triggers from the risk map and recent logs, most frequent first. */
export function suggestedTriggers(raw: Raw): string[] {
  const counts = new Map<string, number>();
  const bump = (t: string, n = 1) => counts.set(t, (counts.get(t) ?? 0) + n);
  const r = raw.meta.intake?.risk;
  if (r) [...r.times, ...r.places, ...r.moods, ...r.devices, ...r.situations].forEach((t) => bump(t));
  for (const c of raw.checkins) if (c.kind === "evening") c.triggers.forEach((t) => bump(t, 2));
  for (const s of raw.slips) [s.place, s.mood, s.time].filter(Boolean).forEach((t) => bump(t, 2));
  return [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([t]) => t);
}

function Triggers({ raw, onDone }: ExProps) {
  const suggested = useMemo(() => suggestedTriggers(raw), [raw]);
  const [list, setList] = useState<string[]>(raw.meta.triggers?.length ? uniq([...raw.meta.triggers, ...suggested]) : suggested);
  const [top, setTop] = useState<string[]>([]);
  const [stage, setStage] = useState<"edit" | "rank">("edit");
  if (stage === "edit")
    return (
      <div>
        <ListBuilder label="Your triggers (remove or add)" items={list} onChange={setList} placeholder="Add a trigger" max={20} />
        <Save disabled={!list.length} onClick={() => setStage("rank")}>
          Continue
        </Save>
      </div>
    );
  return (
    <div>
      <RankPicker label="Top 5 triggers" options={list} value={top} onChange={setTop} count={5} />
      <Save
        disabled={top.length < Math.min(5, list.length)}
        onClick={async () => {
          await setMeta("triggers", uniq([...top, ...list]));
          onDone();
        }}
      />
    </div>
  );
}

const CHAIN_STEPS: { key: keyof Chain["steps"]; label: string }[] = [
  { key: "trigger", label: "What was happening" },
  { key: "thought", label: "What you thought" },
  { key: "feeling", label: "What you felt" },
  { key: "choices", label: "The small choices" },
  { key: "act", label: "What happened" },
  { key: "after", label: "How you felt after" },
];
const emptySteps = (): Chain["steps"] => ({ trigger: "", thought: "", feeling: "", choices: "", act: "", after: "" });

function ChainEx({ onDone }: ExProps) {
  const [i, setI] = useState(0);
  const [steps, setSteps] = useState<Chain["steps"]>(emptySteps());
  const [weak, setWeak] = useState<Chain["weakLink"]>("");
  if (i < CHAIN_STEPS.length) {
    const s = CHAIN_STEPS[i];
    return (
      <div>
        <p className="text-sm text-muted">
          Link {i + 1} of {CHAIN_STEPS.length}
        </p>
        <div className="mt-2">
          <TextArea key={s.key} label={s.label} value={steps[s.key]} rows={2} onChange={(v) => setSteps({ ...steps, [s.key]: v })} />
        </div>
        <div className="mt-6 flex gap-3">
          {i > 0 && (
            <Button tone="secondary" onClick={() => setI(i - 1)}>
              Back
            </Button>
          )}
          <Button className="flex-1" disabled={!steps[s.key].trim()} onClick={() => setI(i + 1)}>
            Next link
          </Button>
        </div>
      </div>
    );
  }
  return (
    <div>
      <p className="mb-3 font-semibold">Mark the earliest link where you could have stepped off.</p>
      <ol className="space-y-2">
        {CHAIN_STEPS.slice(0, 5).map((s) => (
          <li key={s.key}>
            <button
              type="button"
              aria-pressed={weak === s.key}
              onClick={() => setWeak(s.key)}
              className={`w-full rounded-[var(--radius-card)] border-2 p-3 text-left ${weak === s.key ? "border-tide bg-tide-soft" : "border-line bg-surface"}`}
            >
              <span className="block text-sm text-muted">{s.label}</span>
              {steps[s.key]}
            </button>
          </li>
        ))}
      </ol>
      <Save
        disabled={!weak}
        onClick={async () => {
          await updateMeta("chains", (c) => [...(c ?? []), { name: steps.trigger.slice(0, 40), steps, weakLink: weak, at: now() }]);
          onDone();
        }}
      />
    </div>
  );
}

function Halt({ onDone }: ExProps) {
  const [tags, setTags] = useState<string[]>([]);
  return (
    <div>
      <TagPicker label="Right now, are you…" options={HALT} value={tags} onChange={setTags} />
      <p className="text-muted">From today, the evening check-in includes these tags.</p>
      <Save
        onClick={async () => {
          await setMeta("haltOn", true);
          onDone();
        }}
      />
    </div>
  );
}

function TopChains({ raw, onDone }: ExProps) {
  const seeds = useMemo(() => {
    const out: Chain[] = [...(raw.meta.topChains ?? [])];
    for (const c of [...(raw.meta.chains ?? [])].reverse()) if (out.length < 3 && !out.some((o) => o.name === c.name)) out.push({ name: c.name, steps: c.steps, weakLink: c.weakLink });
    for (const l of raw.meta.loops ?? [])
      if (out.length < 3) out.push({ name: l.cue, steps: { ...emptySteps(), trigger: l.cue, act: l.routine, after: l.reward }, weakLink: "trigger" });
    for (const t of raw.meta.triggers ?? []) if (out.length < 3 && !out.some((o) => o.steps.trigger === t)) out.push({ name: t, steps: { ...emptySteps(), trigger: t }, weakLink: "trigger" });
    while (out.length < 3) out.push({ name: "", steps: emptySteps(), weakLink: "" });
    return out.slice(0, 3);
  }, [raw]);
  const [chains, setChains] = useState<Chain[]>(seeds);
  const set = (i: number, c: Chain) => setChains(chains.map((x, j) => (j === i ? c : x)));
  const ok = chains.every((c) => c.name.trim() && c.steps.trigger.trim() && c.weakLink);
  return (
    <div className="space-y-6">
      {chains.map((c, i) => (
        <Card key={i}>
          <TextInput label={`Chain ${i + 1}: a short name`} value={c.name} onChange={(v) => set(i, { ...c, name: v })} maxLength={40} />
          <div className="mt-3">
            <TextInput label="It usually starts with" value={c.steps.trigger} onChange={(v) => set(i, { ...c, steps: { ...c.steps, trigger: v } })} />
          </div>
          <div className="mt-3">
            <TextInput label="Then I usually" value={c.steps.choices} onChange={(v) => set(i, { ...c, steps: { ...c.steps, choices: v } })} />
          </div>
                    <Segmented
            label="Weakest link"
            hideLabel
            options={[
              { value: "trigger" as const, label: "The start" },
              { value: "thought" as const, label: "The thought" },
              { value: "choices" as const, label: "The choices" },
            ]}
            value={c.weakLink === "trigger" || c.weakLink === "thought" || c.weakLink === "choices" ? c.weakLink : null}
            onChange={(v) => set(i, { ...c, weakLink: v })}
          />
        </Card>
      ))}
      <Save
        disabled={!ok}
        onClick={async () => {
          await setMeta("topChains", chains.map((c) => ({ ...c, name: c.name.trim() })));
          onDone();
        }}
      />
    </div>
  );
}

/* ---------------- Module 3 ---------------- */

function DeviceChecklist({ raw, onDone }: ExProps) {
  const [status, setStatus] = useState<Record<string, "done" | "skipped">>(raw.meta.checklist ?? {});
  const [platform, setPlatform] = useState(DEVICE_GUIDES[0].platform);
  const guide = DEVICE_GUIDES.find((g) => g.platform === platform)!;
  const required = DEVICE_STEPS.filter((s) => !s.optional);
  return (
    <div>
      <Segmented label="Your device" options={DEVICE_GUIDES.map((g) => ({ value: g.platform, label: g.platform }))} value={platform} onChange={setPlatform} />
      <Card className="mt-4">
        <p className="font-semibold">Official instructions for {platform}</p>
        <ul className="mt-2 space-y-2">
          {guide.links.map((l) => (
            <li key={l.href}>
              <a href={l.href} target="_blank" rel="noopener noreferrer" className="text-tide-ink underline underline-offset-4">
                {l.label}
              </a>
            </li>
          ))}
        </ul>
      </Card>
      <ul className="mt-6 space-y-3">
        {DEVICE_STEPS.map((s) => (
          <li key={s.id}>
            <Card>
              <p className="font-semibold">
                {s.label}
                {s.optional && <span className="font-normal text-muted"> (optional)</span>}
              </p>
              <div className="mt-3">
                <Segmented
                  label={s.label}
                  hideLabel
                  options={[
                    { value: "done" as const, label: "Done" },
                    { value: "skipped" as const, label: "Skip" },
                  ]}
                  value={status[s.id] ?? null}
                  onChange={(v) => setStatus({ ...status, [s.id]: v })}
                />
              </div>
            </Card>
          </li>
        ))}
      </ul>
      <Save
        disabled={!required.every((s) => status[s.id])}
        onClick={async () => {
          await setMeta("checklist", status);
          onDone();
        }}
      />
    </div>
  );
}

function RoomRules({ raw, onDone }: ExProps) {
  const [rules, setRules] = useState<string[]>(raw.meta.roomRules ?? []);
  const custom = rules.filter((r) => !ROOM_RULES.includes(r));
  return (
    <div>
      <TagPicker label="Pick 2 room rules" options={ROOM_RULES} value={rules.filter((r) => ROOM_RULES.includes(r))} onChange={(v) => setRules([...v, ...custom])} />
      <ListBuilder label="Or write your own" items={custom} onChange={(v) => setRules([...rules.filter((r) => ROOM_RULES.includes(r)), ...v])} max={3} placeholder="A rule for a room" />
      <Save
        disabled={rules.length < 2}
        onClick={async () => {
          await setMeta("roomRules", rules);
          onDone();
        }}
      />
    </div>
  );
}

function TimeRules({ raw, onDone }: ExProps) {
  const s = raw.settings;
  const [curfew, setCurfew] = useState(raw.meta.curfew ?? "22:30");
  const [start, setStart] = useState(s.riskyStart);
  const [end, setEnd] = useState(s.riskyEnd);
  return (
    <div className="space-y-4">
      <TimeField label="Phone curfew" value={curfew} onChange={setCurfew} />
      <p className="pt-2 font-semibold">Your risky window</p>
      <p className="text-[0.9375rem] text-muted">Pre-filled from your answers and logs. A reminder comes at the start of it.</p>
      <div>
        <TimeField label="From" value={start} onChange={setStart} />
        <TimeField label="To" value={end} onChange={setEnd} />
      </div>
      <Save
        disabled={!curfew || !start || !end}
        onClick={async () => {
          await setMeta("curfew", curfew);
          await patchSettings({ riskyStart: start, riskyEnd: end, riskyReminder: true, riskyManual: start !== s.riskyStart || end !== s.riskyEnd || s.riskyManual });
          onDone();
        }}
      />
    </div>
  );
}

function FeedAudit({ raw, onDone }: ExProps) {
  const [apps, setApps] = useState<string[]>(raw.meta.appActions?.map((a) => a.app) ?? []);
  const [actions, setActions] = useState<Record<string, string>>(Object.fromEntries((raw.meta.appActions ?? []).map((a) => [a.app, a.action])));
  return (
    <div>
      <ListBuilder label="Apps that start your chains" items={apps} onChange={setApps} placeholder="App or site name" />
      <ul className="mt-4 space-y-4">
        {apps.map((a) => (
          <li key={a}>
            <Card>
              <p className="mb-3 font-semibold">{a}</p>
              <Tiles label={`Action for ${a}`} options={FEED_ACTIONS} value={actions[a] ?? null} onChange={(v) => setActions({ ...actions, [a]: v })} />
            </Card>
          </li>
        ))}
      </ul>
      <Save
        disabled={!apps.length || apps.some((a) => !actions[a])}
        onClick={async () => {
          await setMeta("appActions", apps.map((a) => ({ app: a, action: actions[a] })));
          onDone();
        }}
      />
    </div>
  );
}

const WEAK_THEN: Record<string, string> = {
  trigger: "I leave the room and put the phone somewhere else",
  thought: "I answer the thought and open the urge button",
  feeling: "I name the feeling and text someone",
  choices: "I stop at the first small choice and do something with my hands",
};

/** If-then plans: pre-filled from top chains' weak links. Practice days add one new plan. */
/** Day 1: one if-then plan for the riskiest moment, saved where the Urge tool shows it. */
function FirstPlan({ onDone }: ExProps) {
  const [moment, setMoment] = useState<string | null>(null);
  const [ownIf, setOwnIf] = useState("");
  const [move, setMove] = useState<string | null>(null);
  const [ownThen, setOwnThen] = useState("");
  const ifText = ownIf.trim() || FIRST_PLAN_MOMENTS.find((m) => m.label === moment)?.ifText || "";
  const thenText = ownThen.trim() || FIRST_PLAN_MOVES.find((m) => m.label === move)?.thenText || "";
  return (
    <div>
      <Q>Your riskiest moment</Q>
      <Tiles label="Your riskiest moment" options={FIRST_PLAN_MOMENTS.map((m) => m.label)} value={moment} onChange={setMoment} columns={2} />
      <div className="mt-3">
        <TextInput label="Or describe it (If…)" value={ownIf} onChange={setOwnIf} placeholder="I'm alone at my desk after 10 PM" />
      </div>
      <Q>Your first move</Q>
      <Tiles label="Your first move" options={FIRST_PLAN_MOVES.map((m) => m.label)} value={move} onChange={setMove} />
      <div className="mt-3">
        <TextInput label="Or write your own (then…)" value={ownThen} onChange={setOwnThen} placeholder="I go make tea in the kitchen" />
      </div>
      {ifText && thenText && (
        <Card tint="tide" className="anim-rise mt-2">
          <p className="text-sm text-muted">Your plan</p>
          <p className="font-display mt-1 text-[1.25rem] leading-snug" data-first-plan>
            If {ifText}, then {thenText}.
          </p>
        </Card>
      )}
      <Save
        disabled={!ifText || !thenText}
        onClick={async () => {
          const tag = ownIf.trim() ? undefined : FIRST_PLAN_MOMENTS.find((m) => m.label === moment)?.tag;
          await savePlan({ ifText, thenText, source: "course", tags: tag ? [tag] : [] });
          onDone();
        }}
      >
        Save my plan
      </Save>
    </div>
  );
}

function IfThenPlans({ raw, onDone, repeat }: ExProps) {
  const seeds = useMemo(() => {
    const chains = raw.meta.topChains ?? [];
    const rows = chains.map((c) => ({
      ifText: c.weakLink ? (c.steps[c.weakLink] || c.steps.trigger || c.name) : c.steps.trigger || c.name,
      thenText: WEAK_THEN[c.weakLink] ?? WEAK_THEN.trigger,
    }));
    while (rows.length < 3) rows.push({ ifText: "", thenText: "" });
    return repeat ? [{ ifText: "", thenText: "" }] : rows.slice(0, 3);
  }, [raw, repeat]);
  const [rows, setRows] = useState(seeds);
  const [extra, setExtra] = useState<string[]>([]);
  const [extraThen, setExtraThen] = useState<Record<string, string>>({});
  const set = (i: number, k: "ifText" | "thenText", v: string) => setRows(rows.map((r, j) => (j === i ? { ...r, [k]: v } : r)));
  const ok = rows.every((r) => r.ifText.trim() && r.thenText.trim());
  return (
    <div>
      {repeat && <p className="mb-4 text-muted">A new plan for a situation from your recent days.</p>}
      <div className="space-y-4">
        {rows.map((r, i) => (
          <Card key={i}>
            <TextInput label={`If (plan ${i + 1})`} value={r.ifText} onChange={(v) => set(i, "ifText", v)} />
            <div className="mt-3">
              <TextInput label="Then" value={r.thenText} onChange={(v) => set(i, "thenText", v)} />
            </div>
          </Card>
        ))}
      </div>
      {!repeat && (
        <>
          <TagPicker label="Plans for other situations (optional)" options={EXTRA_PLAN_SITUATIONS} value={extra} onChange={setExtra} />
          {extra.map((x) => (
            <div key={x} className="mt-3">
              <TextInput label={`If ${x.toLowerCase()}, then…`} value={extraThen[x] ?? ""} onChange={(v) => setExtraThen({ ...extraThen, [x]: v })} />
            </div>
          ))}
        </>
      )}
      <Save
        disabled={!ok}
        onClick={async () => {
          for (const r of rows) await savePlan({ ifText: r.ifText.trim(), thenText: r.thenText.trim(), source: "course", tags: [] });
          for (const x of extra)
            if (extraThen[x]?.trim()) await savePlan({ ifText: x === "Being home alone" ? "I'm home alone" : x === "Travel" ? "I'm traveling" : "it's the weekend", thenText: extraThen[x].trim(), source: "extra", tags: [x] });
          onDone();
        }}
      />
    </div>
  );
}

/* ---------------- Module 4 ---------------- */

/** One part of an exit plan: tap a preset or write your own. */
function ExitPart({ q, options, pick, setPick, own, setOwn, placeholder }: { q: string; options: { label: string }[]; pick: string | null; setPick: (v: string | null) => void; own: string; setOwn: (v: string) => void; placeholder: string }) {
  return (
    <>
      <Q>{q}</Q>
      <Tiles label={q} options={options.map((o) => o.label)} value={pick} onChange={setPick} columns={2} />
      <div className="mt-3">
        <TextInput label="Or write your own" value={own} onChange={setOwn} placeholder={placeholder} />
      </div>
    </>
  );
}

/**
 * Module 4, lesson 1: change the situation. Set where the phone goes, where you go, and what you
 * do for the next hour, for your riskiest time, then walk it once. Saved as an if-then plan.
 */
function ExitPlan({ onDone }: ExProps) {
  const [moment, setMoment] = useState<string | null>(null);
  const [ownIf, setOwnIf] = useState("");
  const [phone, setPhone] = useState<string | null>(null);
  const [ownPhone, setOwnPhone] = useState("");
  const [place, setPlace] = useState<string | null>(null);
  const [ownPlace, setOwnPlace] = useState("");
  const [next, setNext] = useState<string | null>(null);
  const [ownNext, setOwnNext] = useState("");
  const [saved, setSaved] = useState(false);
  const pickText = (own: string, list: { label: string; text: string }[], v: string | null) => own.trim() || list.find((x) => x.label === v)?.text || "";
  const ifText = ownIf.trim() || FIRST_PLAN_MOMENTS.find((m) => m.label === moment)?.ifText || "";
  const parts = [pickText(ownPhone, EXIT_PHONE, phone), pickText(ownPlace, EXIT_PLACE, place), pickText(ownNext, EXIT_NEXT, next)];
  const ok = !!ifText && parts.every(Boolean);
  const thenText = `${parts[0]}, ${parts[1]}, and ${parts[2]}`;
  if (saved)
    return (
      <div>
        <Card tint="tide">
          <p className="text-sm text-muted">Your exit plan</p>
          <p className="font-display mt-1 text-[1.25rem] leading-snug" data-exit-plan>
            If {ifText}, then {thenText}.
          </p>
        </Card>
        <p className="mt-6 text-[1.125rem]">Now walk it once. Put the phone where it goes, and go stand where you&rsquo;d go. Come back when you have.</p>
        <Save
          onClick={async () => {
            await logPractice("changeScene", "session");
            onDone();
          }}
        >
          I walked it
        </Save>
        <Button tone="quiet" full className="mt-2" onClick={onDone}>
          I&rsquo;ll walk it later
        </Button>
      </div>
    );
  return (
    <div>
      <Q>Your riskiest time</Q>
      <Tiles label="Your riskiest time" options={FIRST_PLAN_MOMENTS.map((m) => m.label)} value={moment} onChange={setMoment} columns={2} />
      <div className="mt-3">
        <TextInput label="Or describe it (If…)" value={ownIf} onChange={setOwnIf} placeholder="I'm alone at my desk after 10 PM" />
      </div>
      <ExitPart q="Where the phone goes" options={EXIT_PHONE} pick={phone} setPick={setPhone} own={ownPhone} setOwn={setOwnPhone} placeholder="the phone goes in the car" />
      <ExitPart q="Where you go" options={EXIT_PLACE} pick={place} setPick={setPlace} own={ownPlace} setOwn={setOwnPlace} placeholder="I go to the living room" />
      <ExitPart q="What you do for the next hour" options={EXIT_NEXT} pick={next} setPick={setNext} own={ownNext} setOwn={setOwnNext} placeholder="I call my brother" />
      {ok && (
        <Card tint="tide" className="anim-rise mt-6">
          <p className="text-sm text-muted">Your exit plan</p>
          <p className="font-display mt-1 text-[1.25rem] leading-snug">
            If {ifText}, then {thenText}.
          </p>
        </Card>
      )}
      <Save
        disabled={!ok}
        onClick={async () => {
          const tag = ownIf.trim() ? undefined : FIRST_PLAN_MOMENTS.find((m) => m.label === moment)?.tag;
          await savePlan({ ifText, thenText, source: "course", tags: tag ? [tag] : [] });
          setSaved(true);
        }}
      >
        Save my exit plan
      </Save>
    </div>
  );
}

function Distraction({ raw, onDone }: ExProps) {
  const [list, setList] = useState<string[]>(raw.meta.distractions ?? []);
  const [stage, setStage] = useState<"list" | "timer">("list");
  const custom = list.filter((x) => !DISTRACTIONS.includes(x));
  if (stage === "list")
    return (
      <div>
        <TagPicker label="Absorbing, screen-free, available at your risky times" options={DISTRACTIONS} value={list.filter((x) => DISTRACTIONS.includes(x))} onChange={(v) => setList([...v, ...custom])} />
        <ListBuilder label="Add your own" items={custom} onChange={(v) => setList([...list.filter((x) => DISTRACTIONS.includes(x)), ...v])} max={5} />
        <p className="mt-2 text-sm text-muted">{list.length}/5</p>
        <Save
          disabled={list.length < 5}
          onClick={async () => {
            await setMeta("distractions", list.slice(0, 8));
            setStage("timer");
          }}
        >
          Save list
        </Save>
      </div>
    );
  return (
    <div>
      <p className="mb-4">Now try the 10-minute timer once.</p>
      <Delay
        ctx={{ meta: { ...raw.meta, distractions: list } }}
        onDone={async () => {
          await logPractice("delay", "session");
          onDone();
        }}
      />
      <Button tone="quiet" full className="mt-2" onClick={onDone}>
        Try it later
      </Button>
    </div>
  );
}

function MoveEx({ onDone }: ExProps) {
  const [before, setBefore] = useState<number | null>(null);
  const [after, setAfter] = useState<number | null>(null);
  const [stage, setStage] = useState<"before" | "move" | "after">("before");
  const [move, setMove] = useState<string | null>(null);
  if (stage === "before")
    return (
      <div>
        <Slider label="Your energy right now" value={before} onChange={setBefore} lowLabel="1 flat" highLabel="10 full" />
        <Q>Pick a movement</Q>
        <Tiles label="Movement" options={MOVEMENTS} value={move} onChange={setMove} columns={3} />
        <Save disabled={before === null || !move} onClick={() => setStage("move")}>
          Start 2 minutes
        </Save>
      </div>
    );
  if (stage === "move")
    return (
      <div className="flex flex-col items-center">
        <p className="font-display text-2xl">{move}</p>
        <div className="mt-6">
          <Ring seconds={120} onDone={() => setStage("after")} />
        </div>
        <Button tone="quiet" className="mt-4" onClick={() => setStage("after")}>
          Finished early
        </Button>
      </div>
    );
  return (
    <div>
      <Slider label="Your energy now" value={after} onChange={setAfter} lowLabel="1 flat" highLabel="10 full" />
      {after !== null && before !== null && <p className="mt-4 text-center text-muted">{after > before ? `Up ${after - before}.` : after === before ? "About the same." : `Down ${before - after}.`}</p>}
      <Save
        disabled={after === null}
        onClick={async () => {
          await updateMeta("energy", (e) => [...(e ?? []), { before: before!, after: after!, at: now() }]);
          await logPractice("move", "session");
          onDone();
        }}
      />
    </div>
  );
}

function ReachOutEx({ raw, onDone }: ExProps) {
  const c = raw.meta.contact;
  const [name, setName] = useState(c?.name ?? "");
  const [phone, setPhone] = useState(c?.phone ?? "");
  const [template, setTemplate] = useState(c?.template ?? "Rough night. Can you talk for 5 minutes?");
  const [partner, setPartner] = useState(!!raw.settings.partner);
  return (
    <div className="space-y-4">
      <TextInput label="Who would you reach out to?" value={name} onChange={setName} maxLength={60} />
      <TextInput label="Their number (optional, stays on this device)" value={phone} onChange={setPhone} type="tel" inputMode="tel" maxLength={30} />
      <TextArea label="Your ready-to-send message" value={template} onChange={setTemplate} rows={2} maxLength={280} />
      <Toggle label="Make them my accountability partner" hint="They'd get a weekly note and a heads-up if you go quiet, never details. You'll finish setting it up on My plan." checked={partner} onChange={setPartner} />
      <Save
        disabled={!name.trim() || !template.trim()}
        onClick={async () => {
          await setMeta("contact", { name: name.trim(), phone: phone.replace(/[^\d+]/g, ""), template: template.trim() });
          if (partner && !raw.settings.partner) await patchSettings({ partner: { name: name.trim(), shareLapses: false } });
          if (!partner && raw.settings.partner) await patchSettings({ partner: null });
          onDone();
        }}
      />
    </div>
  );
}

function PracticeDay({ raw, onDone }: ExProps) {
  const [stage, setStage] = useState<"skill" | "picture" | "order">("skill");
  const plans = raw.plans.filter((p) => !p.archived).slice(0, 2);
  const [pi, setPi] = useState(0);
  const reviewable = SKILLS.filter((s) => s.reviewable);
  const [order, setOrder] = useState<string[]>([]);
  if (stage === "skill")
    return (
      <div>
        <p className="mb-4 text-muted">A practice run of the first move: a minute of movement. Nothing is logged as an urge.</p>
        <Move ctx={{ meta: raw.meta }} seconds={60} onDone={() => setStage(plans.length ? "picture" : "order")} />
      </div>
    );
  if (stage === "picture") {
    const p = plans[pi];
    return (
      <div className="flex flex-col items-center">
        <p className="text-center text-muted">Picture the situation, then exactly what you do.</p>
        <Card className="mt-4 w-full">
          <p>
            <strong>If</strong> {p.ifText}, <strong>then</strong> {p.thenText}
          </p>
        </Card>
        <div className="mt-6">
          <Ring key={pi} seconds={30} onDone={() => (pi + 1 < plans.length ? setPi(pi + 1) : setStage("order"))} size={140} />
        </div>
      </div>
    );
  }
  return (
    <div>
      <p className="mb-4">Pick the order the review tool tries skills in. Automatic mode adjusts it from real outcomes later.</p>
      <RankPicker label="Starting skill order" options={reviewable.map((s) => s.name)} value={order} onChange={setOrder} count={3} />
      <Save
        disabled={order.length < 1}
        onClick={async () => {
          const ids = order.map((n) => reviewable.find((s) => s.name === n)!.id);
          await setMeta("startingSkillOrder", ids);
          await logPractice("move", "session");
          onDone();
        }}
      />
    </div>
  );
}

/* ---------------- Module 5 ---------------- */

function Permission({ raw, onDone }: ExProps) {
  const prev = raw.meta.permission ?? [];
  const [picked, setPicked] = useState<string[]>(prev.map((p) => p.thought));
  const [answers, setAnswers] = useState<Record<string, string>>(Object.fromEntries(prev.map((p) => [p.thought, p.answer])));
  const custom = picked.filter((p) => !PERMISSION_THOUGHTS.includes(p));
  const ok = picked.length > 0 && picked.every((p) => (answers[p] ?? "").replace(/^Play it forward:\s*/, "").trim());
  return (
    <div>
      <TagPicker label="Thoughts you recognize" options={PERMISSION_THOUGHTS} value={picked.filter((p) => PERMISSION_THOUGHTS.includes(p))} onChange={(v) => setPicked([...v, ...custom])} />
      <ListBuilder label="Add your own" items={custom} onChange={(v) => setPicked([...picked.filter((p) => PERMISSION_THOUGHTS.includes(p)), ...v])} max={4} />
      <div className="mt-4 space-y-4">
        {picked.map((p) => (
          <TextInput key={p} label={`“${p}”`} value={answers[p] ?? "Play it forward: "} onChange={(v) => setAnswers({ ...answers, [p]: v })} />
        ))}
      </div>
      <Save
        disabled={!ok}
        onClick={async () => {
          await setMeta("permission", picked.map((p) => ({ thought: p, answer: (answers[p] ?? "").trim() })));
          onDone();
        }}
      />
    </div>
  );
}

function BlewIt({ raw, onDone }: ExProps) {
  const [v, setV] = useState(raw.meta.blewIt ?? "");
  return (
    <div>
      <TextInput label="Your answer to “I already blew it.”" value={v} onChange={setV} />
      <p className="mt-3 text-sm text-muted">For example:</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {BLEW_IT_EXAMPLES.map((e) => (
          <button key={e} type="button" className="min-h-12 rounded-full border-2 border-line bg-surface px-4 text-[0.9375rem]" onClick={() => setV(e)}>
            {e}
          </button>
        ))}
      </div>
      <Save
        disabled={!v.trim()}
        onClick={async () => {
          await setMeta("blewIt", v.trim());
          onDone();
        }}
      />
    </div>
  );
}

function Compassion({ raw, onDone }: ExProps) {
  const [lines, setLines] = useState<string[]>(raw.meta.compassion?.length === 3 ? raw.meta.compassion : COMPASSION_SCRIPT);
  const [stage, setStage] = useState<"practice" | "edit">("practice");
  if (stage === "practice")
    return (
      <div>
        <p className="mb-4 text-muted">Say each line once, out loud or in your head.</p>
        <ol className="space-y-4">
          {lines.map((l, i) => (
            <li key={i} className="font-display text-xl">
              {l}
            </li>
          ))}
        </ol>
        <Save onClick={() => setStage("edit")}>Done, now make it sound like me</Save>
      </div>
    );
  return (
    <div className="space-y-4">
      {lines.map((l, i) => (
        <TextInput key={i} label={`Line ${i + 1}`} value={l} onChange={(v) => setLines(lines.map((x, j) => (j === i ? v : x)))} />
      ))}
      <Save
        disabled={lines.some((l) => !l.trim())}
        onClick={async () => {
          await setMeta("compassion", lines.map((l) => l.trim()));
          await logPractice("selfCompassion", "session");
          onDone();
        }}
      />
    </div>
  );
}

function Replacements({ raw, onDone }: ExProps) {
  const jobs = raw.meta.jobs?.top?.length ? raw.meta.jobs.top : ["Stress relief", "Boredom", "Loneliness"];
  const [rep, setRep] = useState<Record<string, string>>(raw.meta.replacements ?? {});
  const [reward, setReward] = useState(raw.meta.dailyReward ?? "");
  return (
    <div className="space-y-4">
      {jobs.map((j) => (
        <Card key={j}>
          <p className="mb-3 font-semibold">For {j.toLowerCase()}</p>
          <Tiles label={`Replacement for ${j}`} options={REPLACEMENTS} value={rep[j] ?? null} onChange={(v) => setRep({ ...rep, [j]: v })} columns={2} />
        </Card>
      ))}
      <TextInput label="One daily reward to schedule" value={reward} onChange={setReward} placeholder="A good meal, a show, a walk" />
      <Save
        disabled={jobs.some((j) => !rep[j]) || !reward.trim()}
        onClick={async () => {
          await setMeta("replacements", rep);
          await setMeta("dailyReward", reward.trim());
          onDone();
        }}
      />
    </div>
  );
}

function ThoughtRecordEx({ raw, onDone }: ExProps) {
  const [situation, setSituation] = useState("");
  const [thought, setThought] = useState("");
  const [before, setBefore] = useState<number | null>(null);
  const [answer, setAnswer] = useState("");
  const [after, setAfter] = useState<number | null>(null);
  const [stage, setStage] = useState<"record" | "check">("record");
  if (stage === "check")
    return (
      <div>
        <p className="mb-4 text-muted">Now run the Thought check once in practice mode.</p>
        <ThoughtCheck
          ctx={{ meta: raw.meta }}
          onDone={async () => {
            await logPractice("thoughtCheck", "session");
            onDone();
          }}
        />
      </div>
    );
  return (
    <div className="space-y-4">
      <TextInput label="Situation" value={situation} onChange={setSituation} />
      <TextInput label="The thought" value={thought} onChange={setThought} />
      <Slider label="How strongly you believed it (0–100)" value={before} onChange={setBefore} min={0} max={100} />
      <TextInput label="Your answer to it" value={answer} onChange={setAnswer} />
      <Slider label="How strongly you believe it now (0–100)" value={after} onChange={setAfter} min={0} max={100} />
      <Save
        disabled={!situation.trim() || !thought.trim() || !answer.trim() || before === null || after === null}
        onClick={async () => {
          await updateMeta("thoughtRecords", (t) => [...(t ?? []), { at: now(), situation: situation.trim(), thought: thought.trim(), before: before!, answer: answer.trim(), after: after! }]);
          setStage("check");
        }}
      >
        Save record
      </Save>
    </div>
  );
}

function Reframe({ raw, onDone }: ExProps) {
  const top = raw.meta.values?.ranked?.[0]?.toLowerCase() ?? "___";
  const [harsh, setHarsh] = useState(raw.meta.reframe?.harsh ?? "");
  const [rewrite, setRewrite] = useState(raw.meta.reframe?.rewrite ?? `I care about this because I value ${top}, and I'm working on it.`);
  return (
    <div className="space-y-4">
      <TextInput label="One harsh thing you've said to yourself" value={harsh} onChange={setHarsh} />
      <TextArea label="Rewrite it around your values" value={rewrite} onChange={setRewrite} rows={2} />
      <Save
        disabled={!harsh.trim() || !rewrite.trim() || rewrite.includes("___")}
        onClick={async () => {
          await setMeta("reframe", { harsh: harsh.trim(), rewrite: rewrite.trim() });
          onDone();
        }}
      />
    </div>
  );
}

/* ---------------- Module 6 ---------------- */

function WarningSignsEx({ raw, onDone }: ExProps) {
  const [signs, setSigns] = useState<string[]>(raw.meta.warningSigns ?? []);
  const fromLogs = useMemo(() => {
    const extra: string[] = [];
    const lowSleep = raw.checkins.filter((c) => c.kind === "morning" && c.sleep === "under6").length;
    if (lowSleep >= 3) extra.push("Sleeping badly");
    return extra;
  }, [raw.checkins]);
  const options = uniq([...fromLogs, ...WARNING_SIGNS]);
  const custom = signs.filter((s) => !options.includes(s));
  return (
    <div>
      <TagPicker label="Your 5 warning signs" options={options} value={signs.filter((s) => options.includes(s))} onChange={(v) => setSigns([...v, ...custom])} max={5 - custom.length} />
      <ListBuilder label="Add your own" items={custom} onChange={(v) => setSigns([...signs.filter((s) => options.includes(s)), ...v].slice(0, 5))} max={5} />
      <p className="text-sm text-muted">{signs.length}/5. The app watches for skipped check-ins and rising urges on its own.</p>
      <Save
        disabled={signs.length < 1}
        onClick={async () => {
          await setMeta("warningSigns", signs);
          onDone();
        }}
      />
    </div>
  );
}

function Balance({ raw, onDone }: ExProps) {
  const last = raw.meta.balance?.at(-1);
  const [ratings, setRatings] = useState<Record<string, number>>(last?.ratings ?? {});
  const [action, setAction] = useState("");
  const done = BALANCE_AREAS.every((a) => ratings[a]);
  const lowest = done ? BALANCE_AREAS.reduce((a, b) => (ratings[b] < ratings[a] ? b : a)) : null;
  return (
    <div className="space-y-4">
      {BALANCE_AREAS.map((a) => (
        <div key={a}>
          <Segmented label={`${a} (1–5)`} options={[1, 2, 3, 4, 5].map((n) => ({ value: n, label: String(n) }))} value={ratings[a] ?? null} onChange={(v) => setRatings({ ...ratings, [a]: v })} />
        </div>
      ))}
      {lowest && (
        <TextInput label={`One small weekly action for ${lowest.toLowerCase()}`} value={action} onChange={setAction} />
      )}
      <Save
        disabled={!done || !action.trim()}
        onClick={async () => {
          await updateMeta("balance", (b) => [...(b ?? []), { ratings, area: lowest!, action: action.trim(), at: now() }]);
          onDone();
        }}
      />
    </div>
  );
}

function RpPlan({ raw, onDone }: ExProps) {
  const sections = rpSections(raw);
  const [notes, setNotes] = useState<Record<string, string>>(raw.meta.rpNotes ?? {});
  return (
    <div className="space-y-4">
      {sections.map((s) => (
        <Card key={s.id}>
          <h3 className="font-display text-lg">{s.title}</h3>
          {s.items.length ? (
            <ul className="mt-2 list-disc space-y-1 pl-5">
              {s.items.map((x, i) => (
                <li key={i}>{x}</li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-muted">Nothing saved yet.</p>
          )}
          <div className="mt-3">
            <TextArea label="Add or change" value={notes[s.id] ?? ""} onChange={(v) => setNotes({ ...notes, [s.id]: v })} rows={2} />
          </div>
        </Card>
      ))}
      <p className="text-muted">Export or print it any time from My plan.</p>
      <Save
        onClick={async () => {
          await setMeta("rpNotes", notes);
          onDone();
        }}
      />
    </div>
  );
}

function FuturePlans({ onDone }: ExProps) {
  const [picked, setPicked] = useState<string[]>([]);
  const [thens, setThens] = useState<Record<string, string>>({});
  const own = picked.filter((p) => !FUTURE_RISKS.includes(p));
  return (
    <div>
      <TagPicker label="Pick 2 upcoming high-risk situations" options={FUTURE_RISKS} value={picked.filter((p) => FUTURE_RISKS.includes(p))} onChange={(v) => setPicked([...v, ...own].slice(0, 2))} max={2 - own.length} />
      <ListBuilder label="Or name your own" items={own} onChange={(v) => setPicked([...picked.filter((p) => FUTURE_RISKS.includes(p)), ...v].slice(0, 2))} max={2} />
      <div className="space-y-4">
        {picked.map((p) => (
          <TextInput key={p} label={`If ${p.replace(/^Complacency:.*/, "I start thinking I'm fixed").replace(/^A /, "a ").toLowerCase()}, then…`} value={thens[p] ?? ""} onChange={(v) => setThens({ ...thens, [p]: v })} />
        ))}
      </div>
      <Save
        disabled={picked.length < 2 || picked.some((p) => !thens[p]?.trim())}
        onClick={async () => {
          for (const p of picked) await savePlan({ ifText: p, thenText: thens[p].trim(), source: "future", tags: [p] });
          onDone();
        }}
      />
    </div>
  );
}

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;

function MaintenanceSetup({ raw, onDone }: ExProps) {
  const s = raw.settings;
  const [freq, setFreq] = useState(s.maintenanceFrequency === "default" ? "daily" : s.maintenanceFrequency);
  const [boosterDay, setBoosterDay] = useState(s.boosterDay);
  const [keep, setKeep] = useState(s.keepPartnerInMaintenance);
  const [milestones, setMilestones] = useState(s.milestoneNotifications);
  return (
    <div className="space-y-6">
      <div>
        <Segmented
          label="Morning check-in after day 30"
          options={[
            { value: "daily" as const, label: "Daily" },
            { value: "3x" as const, label: "3x a week" },
            { value: "weekly" as const, label: "Weekly" },
          ]}
          value={freq}
          onChange={setFreq}
        />
      </div>
      <div>
        <Segmented label="Booster lesson day (monthly)" options={WEEKDAYS.map((w, i) => ({ value: i, label: w }))} value={boosterDay} onChange={setBoosterDay} />
      </div>
      {s.partner && <Toggle label={`Keep ${s.partner.name} as your partner`} checked={keep} onChange={setKeep} />}
      <Toggle label="Milestone notifications" hint="30, 90, 180, and 365 days." checked={milestones} onChange={setMilestones} />
      <Save
        onClick={async () => {
          await patchSettings({ maintenanceFrequency: freq as "daily" | "3x" | "weekly", boosterDay, keepPartnerInMaintenance: keep, milestoneNotifications: milestones });
          onDone();
        }}
      />
    </div>
  );
}

/* ---------------- Generic program-day formats ---------------- */

function dayId(day?: ProgramDay) {
  return day ? `m${day.module}s${day.n}` : "unknown";
}

async function saveNote(day: ProgramDay | undefined, note: Omit<NonNullable<Raw["meta"]["dayNotes"]>[string], "at">) {
  await updateMeta("dayNotes", (prev) => ({ ...(prev ?? {}), [dayId(day)]: { ...note, at: now() } }));
}

function Reflect({ raw, onDone, day }: ExProps) {
  const ex = day?.exercise;
  const [text, setText] = useState(raw.meta.dayNotes?.[dayId(day)]?.text ?? "");
  return (
    <div>
      <TextArea label="Your answer" value={text} onChange={setText} rows={4} placeholder={ex && "placeholder" in ex ? ex.placeholder : undefined} />
      <Save
        disabled={!text.trim()}
        onClick={async () => {
          await saveNote(day, { text: text.trim() });
          onDone();
        }}
      />
    </div>
  );
}

function Pick({ raw, onDone, day }: ExProps) {
  const ex = day?.exercise.kind === "pick" ? day.exercise : null;
  const [picked, setPicked] = useState<string[]>(raw.meta.dayNotes?.[dayId(day)]?.picked ?? []);
  const [shown, setShown] = useState(false);
  if (!ex) return null;
  if (shown && ex.followUp)
    return (
      <div>
        <Card tint="tide">
          <p className="font-semibold">You picked {picked.length === 1 ? "one" : picked.length}.</p>
          <p className="mt-1">{ex.followUp}</p>
        </Card>
        <Save onClick={onDone}>Continue</Save>
      </div>
    );
  return (
    <div>
      {ex.multi ? (
        <TagPicker label="Pick all that fit" hideLabel options={ex.options} value={picked} onChange={setPicked} />
      ) : (
        <Tiles label="Pick one" options={ex.options} value={picked[0] ?? null} onChange={(v) => setPicked([v])} />
      )}
      <Save
        disabled={!picked.length}
        onClick={async () => {
          await saveNote(day, { picked });
          if (ex.followUp) setShown(true);
          else onDone();
        }}
      />
    </div>
  );
}

function Ruler({ raw, onDone, day }: ExProps) {
  const ex = day?.exercise.kind === "ruler" ? day.exercise : null;
  const prev = raw.meta.dayNotes?.[dayId(day)];
  const [score, setScore] = useState<number | null>(prev?.score ?? null);
  const [low, setLow] = useState(prev?.low ?? "");
  const [up, setUp] = useState(prev?.up ?? "");
  if (!ex) return null;
  return (
    <div>
      <div role="radiogroup" aria-label="0 to 10" className="grid grid-cols-6 gap-2 sm:grid-cols-11">
        {Array.from({ length: 11 }, (_, i) => (
          <button
            key={i}
            type="button"
            role="radio"
            aria-checked={score === i}
            aria-label={String(i)}
            onClick={() => setScore(i)}
            className={`pressable font-display min-h-12 rounded-[var(--radius-btn)] border-2 text-[1.125rem] font-extrabold ${score === i ? "border-tide bg-tide text-on-tide" : "border-line bg-surface"}`}
          >
            {i}
          </button>
        ))}
      </div>
      {score !== null && (
        <div className="mt-5 space-y-4">
          <TextArea label={score === 0 ? "What would make it a 1?" : ex.lowQ} value={low} onChange={setLow} rows={2} />
          <TextArea label={ex.upQ} value={up} onChange={setUp} rows={2} />
        </div>
      )}
      <Save
        disabled={score === null || !low.trim()}
        onClick={async () => {
          await saveNote(day, { score: score ?? 0, low: low.trim(), up: up.trim() });
          onDone();
        }}
      />
    </div>
  );
}

/* ---------------- Registry ---------------- */

const REGISTRY: Record<ExerciseKind, (p: ExProps) => ReactNode> = {
  jobs: Jobs,
  grid: Grid,
  valuesSort: ValuesSort,
  gapSentence: GapSentence,
  letter: Letter,
  loop: Loop,
  triggers: Triggers,
  chain: ChainEx,
  halt: Halt,
  topChains: TopChains,
  deviceChecklist: DeviceChecklist,
  roomRules: RoomRules,
  timeRules: TimeRules,
  feedAudit: FeedAudit,
  ifThen: IfThenPlans,
  exitPlan: ExitPlan,
  distraction: Distraction,
  move: MoveEx,
  reachOut: ReachOutEx,
  practiceDay: PracticeDay,
  permission: Permission,
  blewIt: BlewIt,
  compassion: Compassion,
  replacements: Replacements,
  thoughtRecord: ThoughtRecordEx,
  reframe: Reframe,
  warningSigns: WarningSignsEx,
  balance: Balance,
  rpPlan: RpPlan,
  futurePlans: FuturePlans,
  maintenanceSetup: MaintenanceSetup,
  firstPlan: FirstPlan,
  reflect: Reflect,
  pick: Pick,
  ruler: Ruler,
};

export function Exercise({ kind, ...p }: ExProps & { kind: ExerciseKind }) {
  const C = REGISTRY[kind];
  return <C {...p} />;
}

