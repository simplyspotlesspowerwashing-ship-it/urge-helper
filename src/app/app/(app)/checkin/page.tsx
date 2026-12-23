"use client";
/**
 * The coin's check-in side lands here (/app/checkin) and forwards to the check-in that fits the
 * time of day (src/lib/token.ts checkinTarget). Someone not set up yet is sent to onboarding by
 * the shell, as on any app page.
 */
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { Loading } from "@/components/ui";
import { useAppData } from "@/components/shell";
import { morningOn } from "@/lib/maintenance";
import { checkinTarget } from "@/lib/token";

export default function CheckinTap() {
  const router = useRouter();
  const { raw, d, now } = useAppData();
  const went = useRef(false);

  useEffect(() => {
    if (went.current) return;
    went.current = true;
    const grad = d.course?.graduatedDay ?? null;
    const target = checkinTarget({
      now,
      morningShown: !grad || morningOn(d.today, grad, raw.settings.maintenanceFrequency),
      morningDone: !!d.morningToday,
      afternoonDone: !!d.afternoonToday,
      eveningDone: !!d.eveningToday,
    });
    router.replace(`${target}?src=coin`);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return <Loading label="Opening" />;
}
