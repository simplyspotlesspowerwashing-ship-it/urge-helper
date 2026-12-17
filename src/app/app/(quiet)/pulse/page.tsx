"use client";
/**
 * The risk-time check-in: one question at the time urges usually hit, answered in one tap.
 * "All good" counts as showing up (for the partner) and offers one small move for tonight.
 * "Feeling a pull" opens the Urge tool; "Already slipped" opens the reset.
 */
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { useLightToast } from "@/components/light-toast";
import { Pill } from "@/components/session/kit";
import { useAppData } from "@/components/shell";
import { appDay } from "@/lib/appday";
import { updateMeta } from "@/lib/db";
import { syncPartner } from "@/lib/partner-client";

function Pulse() {
  const { raw } = useAppData();
  const router = useRouter();
  const q = useSearchParams();
  const [done, setDone] = useState(false);
  const [lightToast, earn] = useLightToast();
  const once = useRef(false);
  const plan = raw.plans.filter((p) => !p.archived).at(-1);

  const clear = async () => {
    if (once.current) return;
    once.current = true;
    const day = appDay(new Date());
    await updateMeta("pulses", (p) => [...new Set([...(p ?? []), day])].slice(-60));
    earn("pulse");
    void syncPartner();
    setDone(true);
  };

  useEffect(() => {
    if (q.get("a") === "clear") void clear();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="fixed inset-0 isolate z-50 flex flex-col justify-center bg-[#0b1118] px-6 text-white" data-pulse={done ? "done" : "ask"}>
      {lightToast}
      {done ? (
        <div className="anim-rise mx-auto w-full max-w-md">
          <h1 className="text-[2rem] leading-tight font-medium tracking-[-0.03em]">Good. Checked in.</h1>
          {plan ? (
            <p className="mt-4 text-[1.125rem] text-white/75">
              Your plan for tonight: if {plan.ifText.toLowerCase()}, then {plan.thenText.toLowerCase()}. Set it up now, while it&rsquo;s easy.
            </p>
          ) : (
            <p className="mt-4 text-[1.125rem] text-white/75">One small move while it&rsquo;s easy: put the phone on the charger in another room for tonight.</p>
          )}
          <div className="mt-8 flex flex-col gap-3">
            <Pill onClick={() => router.replace("/app/me")}>Done</Pill>
          </div>
        </div>
      ) : (
        <div className="mx-auto w-full max-w-md">
          <h1 className="text-[2rem] leading-tight font-medium tracking-[-0.03em]">Your usual time. How&rsquo;s it going?</h1>
          <p className="mt-3 text-white/60">One tap is enough.</p>
          <div className="mt-8 flex flex-col gap-3">
            <Pill onClick={clear}>All good</Pill>
            <Pill glass onClick={() => router.push("/app/urge")}>
              Feeling a pull
            </Pill>
            <Link href="/app/slipped" className="flex min-h-12 items-center justify-center text-[0.9375rem] text-white/60 hover:text-white">
              Already slipped
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

export default function PulsePage() {
  return (
    <Suspense>
      <Pulse />
    </Suspense>
  );
}
