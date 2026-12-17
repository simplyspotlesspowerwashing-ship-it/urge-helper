"use client";
/**
 * A coin tap lands here (/app/t?c=<code>) and forwards: the morning check-in in the morning if it
 * isn't done, otherwise the urge tool. Nothing on this page says what the app is for.
 */
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { Loading } from "@/components/ui";
import { useAppData } from "@/components/shell";
import { updateMeta } from "@/lib/db";
import { morningOn } from "@/lib/maintenance";
import { recordTap, tapTarget, validCode } from "@/lib/token";

export default function Tap() {
  const router = useRouter();
  const { raw, d, now } = useAppData();
  const went = useRef(false);

  useEffect(() => {
    if (went.current) return;
    went.current = true;
    const code = new URLSearchParams(location.search).get("c");
    const onboarded = !!raw.meta.intake;
    const grad = d.course?.graduatedDay ?? null;
    const target = tapTarget({
      onboarded,
      now,
      morningDone: !!d.morningToday,
      morningShown: !grad || morningOn(d.today, grad, raw.settings.maintenanceFrequency),
    });
    void (async () => {
      // Only a set-up device keeps anything, and only a well-formed code.
      if (onboarded && validCode(code)) await updateMeta("token", (t) => recordTap(t, code, new Date().toISOString()));
      router.replace(`${target}?src=coin`);
    })();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return <Loading label="Opening" />;
}
