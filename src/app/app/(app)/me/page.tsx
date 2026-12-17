"use client";
/** Me: the dashboard (clean days, today, this week, your reason), then everything else. */
import Link from "next/link";
import { useEffect } from "react";
import { ChatCircleText, Flask, GearSix, Lifebuoy, UserCircle } from "@phosphor-icons/react/dist/ssr";
import type { Icon as PhosphorIcon } from "@phosphor-icons/react";
import { Card, Screen } from "@/components/ui";
import { Dashboard } from "@/components/dashboard";
import { setTester } from "@/lib/actions";
import { accountsAvailable } from "@/lib/account";

/** A row in the list under the dashboard: icon, title and one line, chevron. */
function LinkRow({ href, icon: I, title, sub }: { href: string; icon: PhosphorIcon; title: string; sub: string }) {
  return (
    <Link href={href} className="flex min-h-16 items-center gap-3 border-b border-line px-4 py-3 last:border-b-0">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-surface-2">
        <I size={22} weight="fill" color="var(--c-muted)" aria-hidden />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-bold">{title}</span>
        <span className="block text-[0.875rem] leading-snug text-muted">{sub}</span>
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
      <Dashboard />
      <h2 className="mt-8 text-[0.8125rem] font-bold text-muted">More</h2>
      <Card className="mt-2 overflow-hidden border-2 border-line p-0!">
        {accountsAvailable() && <LinkRow href="/app/account" icon={UserCircle} title="Account" sub="Optional backup with Google sign-in" />}
        <LinkRow href="/app/help" icon={Lifebuoy} title="Help and support" sub="Therapists and people to talk to" />
        <LinkRow href="/science" icon={Flask} title="The science" sub="Every method and its source" />
        <LinkRow href="/app/settings" icon={GearSix} title="Settings" sub="Program, reminders, privacy, display, data" />
        <LinkRow href="/app/feedback?from=/app/me" icon={ChatCircleText} title="Send feedback" sub="We're in beta. Tell us what to fix" />
      </Card>
      <p className="mt-8 text-center text-sm text-muted">
        Beta: still being built and improved. A self-help program, not therapy or a medical device. <Link href="/science" className="underline">Sources</Link>
      </p>
    </Screen>
  );
}
