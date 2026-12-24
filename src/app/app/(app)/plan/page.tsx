"use client";
/** My plan: the user's own material, all editable, plus the relapse prevention plan with export and print. */
import { useState } from "react";
import { IconPencil, IconTrash } from "@tabler/icons-react";
import { ESCALATIONS, INTAKE_VALUES, RISK_GROUP_LABELS, RISK_MAP, type EscalationId, type RiskGroup } from "@content/lists";
import { BackLink, Button, ButtonLink, Card, ListBuilder, PageTitle, Screen, Sheet, TagPicker, TextInput, Tiles } from "@/components/ui";
import { rpSections, rpText } from "@/lib/rp";
import { useAppData } from "@/components/shell";
import { deletePlan, savePlan, updatePlan } from "@/lib/actions";
import { patchSettings, setMeta, updateMeta } from "@/lib/db";
import type { IfThenPlan } from "@/lib/types";
import { BORED_CHOICES } from "@/lib/stay-personal";

function Section({ title, children, id }: { title: string; children: React.ReactNode; id?: string }) {
  return (
    <section id={id} className="mt-8 scroll-mt-4">
      <h2 className="font-display mb-3 text-[1.25rem]">{title}</h2>
      {children}
    </section>
  );
}

export default function MyPlan() {
  const { raw } = useAppData();
  const m = raw.meta;
  const [editing, setEditing] = useState<IfThenPlan | "new" | null>(null);
  const plans = raw.plans.filter((p) => !p.archived);
  const boredPicks = m.boredPicks ?? [];
  const sections = rpSections(raw);
  const notes = m.rpNotes ?? {};
  const intake = m.intake;

  const exportPlan = () => {
    const blob = new Blob([rpText(sections, notes)], { type: "text/plain" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "my-plan.txt";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };

  return (
    <Screen className="pt-6 pb-40">
      <div className="no-print">
        <BackLink href="/app/me">Me</BackLink>
      </div>
      <PageTitle sub="Everything here is yours, in your words. Change any of it.">My plan</PageTitle>

      <Section title="Why">
        <Tiles label="Your value card" options={INTAKE_VALUES} value={m.valueCard ?? null} onChange={(v) => setMeta("valueCard", v)} columns={2} />
        {m.values?.ranked && <p className="mt-3 text-muted">Your top values: {m.values.ranked.join(", ")}.</p>}
        <div className="mt-4">
          <ListBuilder label="Your reasons" items={m.reasons ?? []} onChange={(v) => setMeta("reasons", v)} max={5} />
        </div>
        {m.gap && (
          <Card className="mt-2">
            <p>{m.gap}</p>
          </Card>
        )}
      </Section>

      {m.grid && (
        <Section title="What it costs, what changing gives">
          <div className="grid grid-cols-2 gap-3 text-[0.9375rem]">
            {(
              [
                ["keepGood", "Keeping: good"],
                ["keepBad", "Keeping: bad"],
                ["changeGood", "Changing: good"],
                ["changeHard", "Changing: hard"],
              ] as const
            ).map(([k, l]) => (
              <Card key={k}>
                <p className="font-semibold">{l}</p>
                <ul className="mt-1 list-disc pl-4">
                  {m.grid![k].map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
              </Card>
            ))}
          </div>
        </Section>
      )}

      <Section title="If-then plans" id="plans">
        {plans.length === 0 && <p className="text-muted">No plans yet. You&rsquo;ll write them in Unit 2, The Harbor, or you can add one now.</p>}
        <ul className="space-y-3">
          {plans.map((p) => (
            <li key={p.id}>
              <Card>
                <p>
                  <strong>If</strong> {p.ifText}, <strong>then</strong> {p.thenText}
                </p>
                <div className="no-print mt-2 flex gap-1">
                  <button className="flex min-h-12 items-center gap-1 px-2 text-tide-ink" onClick={() => setEditing(p)}>
                    <IconPencil size={18} aria-hidden /> Edit
                  </button>
                  <button className="flex min-h-12 items-center gap-1 px-2 text-muted" onClick={() => p.id && deletePlan(p.id)} aria-label={`Remove plan: if ${p.ifText}`}>
                    <IconTrash size={18} aria-hidden /> Remove
                  </button>
                </div>
              </Card>
            </li>
          ))}
        </ul>
        <Button small tone="secondary" className="no-print mt-3" onClick={() => setEditing("new")}>
          Add a plan
        </Button>
      </Section>

      <Section title="Accountability partner" id="partner">
        <Card>
          {m.partner && m.partner.state !== "ended" ? (
            <p>
              <strong>{m.partner.partner}</strong> · &ldquo;{m.partner.goal}&rdquo; · {m.partner.state === "active" ? "active" : m.partner.state === "invited" ? "invite sent" : "not active"}
            </p>
          ) : (
            <p className="text-muted">Someone who gets a weekly note and a heads-up if you go quiet. Facts only, about a goal you name your way.</p>
          )}
          <ButtonLink small tone="secondary" className="no-print mt-3" href="/app/partner">
            {m.partner && m.partner.state !== "ended" ? "Manage" : "Set one up"}
          </ButtonLink>
        </Card>
      </Section>

      <Section title="When I’m bored" id="bored">
        <p className="mb-3 text-muted">These come up first when you tap &ldquo;I&rsquo;m bored&rdquo; after an urge.</p>
        <TagPicker
          label="Pick from the list"
          options={BORED_CHOICES}
          value={boredPicks.filter((x) => BORED_CHOICES.includes(x))}
          onChange={(v) => setMeta("boredPicks", [...v, ...boredPicks.filter((x) => !BORED_CHOICES.includes(x))])}
        />
        <ListBuilder
          label="Your own"
          items={boredPicks.filter((x) => !BORED_CHOICES.includes(x))}
          onChange={(v) => setMeta("boredPicks", [...boredPicks.filter((x) => BORED_CHOICES.includes(x)), ...v])}
          placeholder="Something you’d actually do"
        />
      </Section>

      {intake && (
        <Section title="Risk map">
          {(Object.keys(RISK_MAP) as RiskGroup[]).map((g) => (
            <TagPicker
              key={g}
              label={RISK_GROUP_LABELS[g]}
              options={[...new Set([...RISK_MAP[g], ...intake.risk[g]])]}
              value={intake.risk[g]}
              onChange={(v) => updateMeta("intake", (i) => ({ ...i!, risk: { ...i!.risk, [g]: v } }))}
            />
          ))}
        </Section>
      )}

      <Section title="A letter for a hard moment" id="letter">
        <div data-plan-letter>
          {raw.meta.hardLetter ? (
            <Card>
              <p className="whitespace-pre-line">{raw.meta.hardLetter.text}</p>
              <p className="mt-2 text-[0.875rem] text-muted">Shown in the urge helper when an urge is 8 or more.</p>
            </Card>
          ) : (
            <p className="text-muted">Not written yet. Written on a calm day, it&rsquo;s shown in the urge helper when an urge is 8 or more.</p>
          )}
          <ButtonLink href="/app/letter" tone="secondary" full className="mt-3">
            {raw.meta.hardLetter ? "Rewrite it" : "Write the letter"}
          </ButtonLink>
        </div>
      </Section>

      <Section title="When an urge stays strong">
        <Tiles
          label="Escalation step"
          options={Object.keys(ESCALATIONS) as EscalationId[]}
          value={raw.settings.escalation}
          onChange={(v) => patchSettings({ escalation: v })}
          render={(v) => ESCALATIONS[v]}
        />
      </Section>

      <Section title="Relapse prevention plan" id="rp">
        <div className="space-y-3">
          {sections
            .filter((s) => s.items.length || notes[s.id]?.trim())
            .map((s) => (
              <Card key={s.id}>
                <h3 className="font-semibold">{s.title}</h3>
                <ul className="mt-1 list-disc pl-5">
                  {s.items.map((x, i) => (
                    <li key={i}>{x}</li>
                  ))}
                  {notes[s.id]?.trim() && <li>{notes[s.id]}</li>}
                </ul>
              </Card>
            ))}
          {/* Sections not reached yet: one line instead of a card each. */}
          {sections.some((s) => !s.items.length && !notes[s.id]?.trim()) && (
            <p className="px-1 text-[0.9375rem] text-muted">
              Still to come as you go through the course:{" "}
              {sections
                .filter((s) => !s.items.length && !notes[s.id]?.trim())
                .map((s) => s.title.replace(/^My /, "").toLowerCase())
                .join(", ")}
              .
            </p>
          )}
        </div>
        <div className="no-print mt-4 grid grid-cols-2 gap-3">
          <Button tone="secondary" onClick={exportPlan}>
            Export
          </Button>
          <Button tone="secondary" onClick={() => window.print()}>
            Print
          </Button>
        </div>
      </Section>

      <PlanEditor plan={editing} onClose={() => setEditing(null)} />
    </Screen>
  );
}

function PlanEditor({ plan, onClose }: { plan: IfThenPlan | "new" | null; onClose: () => void }) {
  const p = plan && plan !== "new" ? plan : null;
  const [ifText, setIf] = useState("");
  const [thenText, setThen] = useState("");
  const [key, setKey] = useState<string | null>(null);
  const k = plan === "new" ? "new" : (p?.id?.toString() ?? null);
  if (k !== key) {
    setKey(k);
    setIf(p?.ifText ?? "");
    setThen(p?.thenText ?? "");
  }
  return (
    <Sheet open={!!plan} onClose={onClose} title={p ? "Edit plan" : "New plan"}>
      <TextInput label="If" value={ifText} onChange={setIf} />
      <div className="mt-4">
        <TextInput label="Then" value={thenText} onChange={setThen} />
      </div>
      <Button
        full
        className="mt-6"
        disabled={!ifText.trim() || !thenText.trim()}
        onClick={async () => {
          if (p?.id) await updatePlan(p.id, { ifText: ifText.trim(), thenText: thenText.trim() });
          else await savePlan({ ifText: ifText.trim(), thenText: thenText.trim(), source: "user", tags: [] });
          onClose();
        }}
      >
        Save
      </Button>
    </Sheet>
  );
}
