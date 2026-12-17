"use client";
/**
 * The Urge tool: the full session from the first Urge Helper site (src/components/session),
 * about 10 to 15 minutes, then the minutes after. Open to everyone, no login, no PIN.
 */
import Link from "next/link";
import { UrgeSession } from "@/components/session/session";
import { useAppData } from "@/components/shell";
import { useClientValue, useQueryParam } from "@/lib/hooks";

export default function Urge() {
  const { raw, d } = useAppData();
  const practice = useQueryParam("practice") === "1";
  // From a check-in: "It's pulling again" goes straight to the re-entry with tonight's plan.
  const reentry = useQueryParam("back") === "1";
  // Opened by a coin tap: offer the morning check-in as the other way in, if it isn't done.
  const fromCoin = useQueryParam("src") === "coin";
  // Opened past the PIN: the user's own words stay hidden.
  const locked = useClientValue(() => sessionStorage.getItem("uh-unlocked") !== "1", true) && !!raw.settings.pin;
  // Where to go after: the app, or back to setup if they came here from its first question.
  const fromSetup = useClientValue(() => sessionStorage.getItem("uh-urge-first") === "1", false);
  const home = raw.meta.intake ? "/app/course" : fromSetup ? "/app/onboarding" : "/";

  const extras = (
    <>
      {!practice && (
        <Link href="/app/slipped" className="block min-h-11 pt-2 text-center text-[0.9375rem] text-white/55 underline underline-offset-4">
          I already slipped
        </Link>
      )}
      {fromCoin && raw.meta.intake && !d.morningToday && (
        <Link href="/app/checkin/morning" className="block min-h-11 text-center text-[0.9375rem] text-white/55 underline underline-offset-4">
          Check in instead
        </Link>
      )}
    </>
  );

  return <UrgeSession key={reentry ? "back" : "new"} raw={raw} practice={practice} locked={locked} home={home} extras={extras} reentry={reentry} />;
}
