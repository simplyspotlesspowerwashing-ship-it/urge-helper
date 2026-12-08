"use client";
import { useEffect, useState } from "react";
import { decodeSummary, type PartnerSummary } from "@/lib/partner";
import { formatDay } from "@/lib/appday";
import { Card, Screen, Stat } from "@/components/ui";
import { LeafIcon } from "@/components/art";

/** A partner's view of a weekly summary. The counts live in the link after the #, which never reaches a server. */
export default function PartnerView() {
  const [s, setS] = useState<PartnerSummary | null | undefined>(undefined);
  useEffect(() => {
    const read = () => setS(decodeSummary(window.location.hash));
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);
  return (
    <Screen>
      <LeafIcon size={32} />
      {s === undefined ? null : s === null ? (
        <>
          <h1 className="mt-4 text-[1.75rem]">This summary link isn&apos;t complete</h1>
          <p className="mt-2 text-muted">Ask the person who sent it to share it again. The numbers are stored inside the link itself.</p>
        </>
      ) : (
        <>
          <h1 className="mt-4 text-[1.75rem]">Weekly practice summary</h1>
          <p className="text-muted">Week of {formatDay(s.w, { month: "long", day: "numeric" })}</p>
          <Card className="mt-6">
            <div className={`grid ${s.l !== undefined ? "grid-cols-4" : "grid-cols-3"} gap-2`}>
              <Stat value={s.p} label="practice days" />
              <Stat value={s.c} label="check-ins" />
              <Stat value={s.s} label="sessions" />
              {s.l !== undefined && <Stat value={s.l} label="slips" />}
            </div>
          </Card>
          <p className="mt-6 max-w-[34rem]">
            They chose to share these counts with you. A short, kind message (&ldquo;Saw your week. Proud of you for showing up.&rdquo;) helps more than questions about details.
          </p>
          <p className="mt-4 text-[0.875rem] text-muted">This page has no account and stores nothing. The numbers come only from the link.</p>
        </>
      )}
    </Screen>
  );
}
