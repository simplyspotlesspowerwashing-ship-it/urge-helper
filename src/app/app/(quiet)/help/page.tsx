"use client";
import Link from "next/link";
/** Help and support: finding a therapist, crisis lines (one compact card), what the app can't do. */
import {
  CRISIS_US,
  CRISIS_WORLD,
  EMERGENCY_LINE,
  THERAPY_DIRECTORIES,
  type Resource,
} from "@content/resources";
import { BackLink, Card, PageTitle, Screen } from "@/components/ui";
import { useAppData } from "@/components/shell";
import { useQueryParam } from "@/lib/hooks";

const OPENERS: Record<string, string> = {
  intake:
    "Some of your answers suggest things feel heavy right now. The course can still help, and it works best alongside real support.",
  checkin:
    "You said this week felt very low. You don't have to carry that alone.",
  urge: "That was a hard one. Reaching out is a skill too.",
  slips:
    "Several slips close together is a signal to add support, not to try harder alone.",
};

const SEE_SOMEONE = [
  "You feel hopeless, or have thoughts of harming yourself.",
  "Trying to stop is badly affecting your sleep, work, or relationships.",
  "You have slipped often for several weeks despite using the tools.",
  "Shame, anxiety, or low mood are present most days.",
  "Your use involves anything illegal, or risks harm to you or others.",
  "Unwanted sexual thoughts you find disturbing keep coming back, and you check, argue with or try to cancel them. That pattern can be OCD, which has its own effective treatment.",
  "Nothing has improved after two or three months of using the tools steadily.",
];

const CANT_DO = [
  "It isn't therapy, treatment, or a medical device.",
  "It can't diagnose anything or respond in a crisis.",
  "No person reads what you write. Your entries live on this device; a backup, if you sign in, is stored encrypted, and a partner, if you add one, only gets the facts you choose.",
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
          {...(external
            ? { target: "_blank", rel: "noopener noreferrer" }
            : {})}
          className="pressable font-display mt-4 flex min-h-12 items-center justify-center rounded-[var(--radius-btn)] bg-tide px-4 font-extrabold text-on-tide [--edge:var(--c-tide-edge)]"
        >
          {r.action ?? "Open"}
        </a>
      </Card>
    </li>
  );
}

/** Crisis lines as one compact card: call or text 988, then the other lines as plain links. */
function CrisisCard() {
  const [call, text, ...rest] = CRISIS_US;
  return (
    <Card className="mt-3">
      <p className="font-semibold">988 Suicide &amp; Crisis Lifeline</p>
      <p className="mt-1 text-muted">
        Free and confidential, any time, in the US.
      </p>
      <div className="mt-4 grid grid-cols-2 gap-3">
        {[call, text].map((r) => (
          <a
            key={r.href}
            href={r.href}
            className="pressable font-display flex min-h-12 items-center justify-center rounded-[var(--radius-btn)] bg-tide px-4 font-extrabold text-on-tide [--edge:var(--c-tide-edge)]"
          >
            {r.action}
          </a>
        ))}
      </div>
      <ul className="mt-4 space-y-2 text-[0.9375rem]">
        {[...rest, CRISIS_WORLD].map((r) => (
          <li key={r.href}>
            <a
              href={r.href}
              {...(r.href.startsWith("http")
                ? { target: "_blank", rel: "noopener noreferrer" }
                : {})}
              className="font-semibold text-tide-ink underline underline-offset-4"
            >
              {r.name}
            </a>
            <span className="text-muted"> · {r.detail}</span>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-[0.9375rem] text-muted">{EMERGENCY_LINE}</p>
    </Card>
  );
}

export default function Help() {
  const { raw } = useAppData();
  const from = useQueryParam("from");
  const opener = from ? OPENERS[from] : null;
  // Arriving from a distress signal (intake, a very low week): crisis lines lead. Otherwise therapy leads.
  const crisisFirst = from === "intake" || from === "checkin";
  const crisis = (
    <section aria-labelledby="now" className="mt-10 first:mt-6">
      <h2 id="now" className="font-display text-[1.25rem]">
        If you&rsquo;re in crisis
      </h2>
      <CrisisCard />
    </section>
  );
  const back = raw.meta.intake
    ? from === "intake"
      ? "/app/course?welcome=1"
      : "/app/course"
    : "/";

  return (
    <Screen className="pt-6 pb-28">
      <BackLink href={back}>
        {from === "intake" ? "Continue to the app" : "Back"}
      </BackLink>
      <PageTitle sub={opener ?? "Places to turn when the app isn't enough."}>
        Help and support
      </PageTitle>
      <div>
        {crisisFirst && crisis}

        <section aria-labelledby="pro" className="mt-10 first:mt-6">
          <h2 id="pro" className="font-display text-[1.25rem]">
            When to see a professional
          </h2>
          <ul className="mt-3 list-disc space-y-2 pl-5">
            {SEE_SOMEONE.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
          <p className="mt-4 text-muted">
            Look for a licensed therapist who treats compulsive sexual behavior.
            Many offer video sessions.
          </p>
          <ul className="mt-4 space-y-3">
            {THERAPY_DIRECTORIES.map((r) => (
              <ResourceRow key={r.name} r={r} />
            ))}
          </ul>
        </section>

        {!crisisFirst && crisis}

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
        <p className="mt-10 text-[0.9375rem] opacity-80">
          Something in the app not working, or confusing?{" "}
          <Link href="/app/feedback?from=/app/help" className="underline underline-offset-4">
            Send feedback
          </Link>
          .
        </p>
      </div>
    </Screen>
  );
}
