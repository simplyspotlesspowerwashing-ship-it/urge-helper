"use client";
/** Help and safety: crisis lines, when to see a professional, directories, what the app can't do. */
import { useEffect, useState } from "react";
import { CRISIS_US, CRISIS_WORLD, EMERGENCY_LINE, THERAPY_DIRECTORIES, type Resource } from "@content/resources";
import { BackLink, Card, PageTitle, Screen } from "@/components/ui";
import { useAppData } from "@/components/shell";

const OPENERS: Record<string, string> = {
  intake: "Some of your answers suggest things feel heavy right now. The course can still help, and it works best alongside real support.",
  checkin: "You said this week felt very low. You don't have to carry that alone.",
  urge: "That was a hard one. Reaching out is a skill too.",
  slips: "Several slips close together is a signal to add support, not to try harder alone.",
};

const SEE_SOMEONE = [
  "You feel hopeless, or have thoughts of harming yourself.",
  "Trying to stop is badly affecting your sleep, work, or relationships.",
  "You have slipped often for several weeks despite using the tools.",
  "Shame, anxiety, or low mood are present most days.",
  "Your use involves anything illegal, or risks harm to you or others.",
];

const CANT_DO = [
  "It isn't therapy, treatment, or a medical device.",
  "It can't diagnose anything or respond in a crisis.",
  "No person reads what you write. Everything stays on this device.",
  "It can't replace a professional when things feel unsafe.",
];

function ResourceRow({ r }: { r: Resource }) {
  const external = r.href.startsWith("http");
  return (
    <li>
      <Card>
        <p className="font-semibold">{r.name}</p>
        <p className="mt-1 text-muted">{r.detail}</p>
        <a
          href={r.href}
          {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          className="pressable font-display mt-4 flex min-h-12 items-center justify-center rounded-[var(--radius-btn)] bg-tide px-4 font-extrabold text-on-tide [--edge:var(--c-tide-edge)]"
        >
          {r.action ?? "Open"}
        </a>
      </Card>
    </li>
  );
}

export default function Help() {
  const { raw } = useAppData();
  const [from, setFrom] = useState<string | null>(null);
  useEffect(() => setFrom(new URLSearchParams(window.location.search).get("from")), []);
  const opener = from ? OPENERS[from] : null;
  const back = raw.meta.intake ? (from === "intake" ? "/today?welcome=1" : "/today") : "/";

  return (
    <Screen className="pt-6 pb-28">
      <BackLink href={back}>{from === "intake" ? "Continue to the app" : "Back"}</BackLink>
      <PageTitle sub={opener ?? "Places to turn when the app isn't enough."}>Help and support</PageTitle>

      <section aria-labelledby="now" className="mt-6">
        <h2 id="now" className="font-display text-[1.25rem]">
          Right now
        </h2>
        <p className="mt-2 font-semibold">{EMERGENCY_LINE}</p>
        <ul className="mt-4 space-y-3">
          {CRISIS_US.map((r) => (
            <ResourceRow key={r.name} r={r} />
          ))}
          <ResourceRow r={CRISIS_WORLD} />
        </ul>
      </section>

      <section aria-labelledby="pro" className="mt-10">
        <h2 id="pro" className="font-display text-[1.25rem]">
          When to see a professional
        </h2>
        <ul className="mt-3 list-disc space-y-2 pl-5">
          {SEE_SOMEONE.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
        <p className="mt-4 text-muted">Look for a licensed therapist who treats compulsive sexual behavior. Many offer video sessions.</p>
        <ul className="mt-4 space-y-3">
          {THERAPY_DIRECTORIES.map((r) => (
            <ResourceRow key={r.name} r={r} />
          ))}
        </ul>
      </section>

      <section aria-labelledby="cant" className="mt-10">
        <h2 id="cant" className="font-display text-[1.25rem]">
          What this app can&rsquo;t do
        </h2>
        <ul className="mt-3 list-disc space-y-2 pl-5">
          {CANT_DO.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
      </section>
    </Screen>
  );
}
