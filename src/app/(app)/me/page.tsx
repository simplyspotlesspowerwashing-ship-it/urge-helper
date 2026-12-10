"use client";
/** Me: today's check-ins, links to everything else, and the gear that opens Settings. */
import Link from "next/link";
import { useEffect } from "react";
import { GearSix } from "@phosphor-icons/react/dist/ssr";
import { Card, Screen } from "@/components/ui";
import { Home } from "@/components/home";
import { setTester } from "@/lib/actions";

/** A link row in the list under the check-ins. */
function LinkRow({ href, title, sub }: { href: string; title: string; sub: string }) {
  return (
    <Link href={href} className="flex min-h-16 items-center justify-between gap-3 border-b border-line px-5 py-3 last:border-b-0">
      <span>
        <span className="block text-[1.0625rem] font-bold">{title}</span>
        <span className="block text-[0.875rem] text-muted">{sub}</span>
      </span>
      <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0 text-muted" aria-hidden>
        <path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </Link>
  );
}

export default function Me() {
  // /me?tester=1 turns tester mode on (every level opens); ?tester=0 turns it off.
  useEffect(() => {
    const v = new URLSearchParams(location.search).get("tester");
    if (v === "1" || v === "0") void setTester(v === "1");
  }, []);

  return (
    <Screen className="pt-4 pb-40">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-[2rem]">Me</h1>
        <Link
          href="/settings"
          aria-label="Settings"
          className="pressable flex h-11 w-11 items-center justify-center rounded-full border-2 border-line bg-surface"
        >
          <GearSix size={24} weight="fill" color="var(--c-muted)" aria-hidden />
        </Link>
      </div>
      <div className="mt-4">
        <Home part="checkins" />
      </div>
      <h2 className="font-display mt-10 text-[1.5rem]">More</h2>
      <Card className="mt-3 overflow-hidden p-0!">
        <LinkRow href="/progress" title="Progress" sub="Charts and patterns from your check-ins" />
        <LinkRow href="/tools" title="Practice tools" sub="Every skill from the course, to practice any time" />
        <LinkRow href="/plan" title="My plan" sub="Your reasons, if-then plans, and relapse prevention plan" />
        <LinkRow href="/learn" title="Reread lessons" sub="Every lesson you've reached, to read again" />
        <LinkRow href="/help" title="Help and support" sub="Finding a therapist, and people to talk to" />
        <LinkRow href="/science" title="The science" sub="Every method and its source" />
        <LinkRow href="/settings" title="Settings" sub="Program, reminders, privacy, display, and your data" />
      </Card>
      <p className="mt-8 text-center text-sm text-muted">
        A self-help program, not therapy or a medical device. <Link href="/science" className="underline">Sources</Link>
      </p>
    </Screen>
  );
}
