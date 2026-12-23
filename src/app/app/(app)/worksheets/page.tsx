"use client";
/**
 * Worksheets: four CBT tools that work from the person's own logs and answers. After the published
 * online program for problematic porn use (its diary, "My inputs", and closing review of the
 * hardest moments) and standard CBT practice (activity scheduling and thought records).
 */
import Link from "next/link";
import { BackLink, Card, PageTitle, Screen } from "@/components/ui";
import { useAppData } from "@/components/shell";
import { SHEETS, Worksheet, type WorksheetKind as Kind } from "@/components/worksheets";
import { useQueryParam } from "@/lib/hooks";
import { monthStats, toughestDays } from "@/lib/worksheets";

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
          <Worksheet kind={sheet.id} />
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
