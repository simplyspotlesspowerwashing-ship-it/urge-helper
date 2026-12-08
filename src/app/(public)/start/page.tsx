"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { TEEN_RESOURCES } from "@content/resources";
import { Button, Card, Label, Screen, Tiles } from "@/components/ui";
import { LeafIcon } from "@/components/art";
import { confirmAge, track } from "@/lib/actions";
import { getMeta } from "@/lib/db";
import { useClientValue } from "@/lib/hooks";

export default function AgeGate() {
  const router = useRouter();
  const intake = useLiveQuery(() => getMeta("intake"), []);
  const [year, setYear] = useState<string>("");
  const [birthday, setBirthday] = useState<"Yes" | "Not yet" | null>(null);
  const [blocked, setBlocked] = useState(false);
  // The current year is read in the browser, so a build from last December stays correct.
  const thisYear = useClientValue<number | null>(() => new Date().getFullYear(), null);
  const YEARS = thisYear ? Array.from({ length: 100 }, (_, i) => thisYear - i) : [];

  useEffect(() => {
    if (intake) router.replace("/today");
  }, [intake, router]);

  const age = year && thisYear ? thisYear - Number(year) : null;
  const borderline = age === 18;
  const ok = age !== null && (age > 18 || (borderline && birthday === "Yes"));
  const under = age !== null && (age < 18 || (borderline && birthday === "Not yet"));

  const go = async () => {
    if (under) return setBlocked(true);
    if (!ok) return;
    await confirmAge();
    await track("intake_start", {});
    router.push("/onboarding");
  };

  if (blocked) {
    return (
      <Screen>
        <h1 className="text-[2rem]">This program is for adults</h1>
        <p className="mt-3">
          Thanks for being honest. Urge Helper is built for people 18 and over, so it isn&apos;t the right fit yet. What you&apos;re dealing with is common, and you
          don&apos;t have to handle it alone. Talking to someone you trust, like a parent, school counselor, or doctor, is a strong first step.
        </p>
        <h2 className="mt-8 text-xl">People you can reach today</h2>
        <ul className="mt-3 space-y-3">
          {TEEN_RESOURCES.map((r) => (
            <li key={r.name}>
              <Card>
                <p className="font-semibold">{r.name}</p>
                <p className="text-muted">{r.detail}</p>
                <a href={r.href} className="mt-2 inline-flex min-h-12 items-center font-semibold text-tide-ink underline underline-offset-4" target={r.href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer">
                  {r.action}
                </a>
              </Card>
            </li>
          ))}
        </ul>
      </Screen>
    );
  }

  return (
    <Screen>
      <LeafIcon size={36} />
      <h1 className="mt-4 text-[2rem]">First, your age</h1>
      <p className="mt-2 text-muted">Urge Helper is for adults 18 and over. Your answer stays on this device.</p>
      <div className="mt-8">
        <Label htmlFor="year">Year you were born</Label>
        <select
          id="year"
          value={year}
          onChange={(e) => {
            setYear(e.target.value);
            setBirthday(null);
          }}
          className="min-h-14 w-full rounded-[var(--radius-input)] border-2 border-line bg-surface px-4 text-[1.0625rem] text-text"
        >
          <option value="">Choose a year</option>
          {YEARS.map((y) => (
            <option key={y} value={y}>
              {y}
            </option>
          ))}
        </select>
      </div>
      {borderline && (
        <div className="mt-6">
          <p className="mb-3 font-semibold">Have you had your birthday this year?</p>
          <Tiles label="Birthday this year" options={["Yes", "Not yet"] as const} value={birthday} onChange={setBirthday} columns={2} />
        </div>
      )}
      <Button className="mt-8" full disabled={!ok && !under} onClick={go}>
        Continue
      </Button>
      <p className="mt-6 text-[0.875rem] text-muted">This is a self-help program, not therapy or a medical device.</p>
    </Screen>
  );
}
