"use client";
import { useEffect, useState } from "react";
import { Wave, Ring } from "@/components/wave";
import { Button } from "@/components/ui";
import { getMeta, setMeta } from "@/lib/db";
import { ensureAssignments, variantFor } from "@/lib/experiments";
import { loadFlags, track } from "@/lib/actions";

/**
 * Experiment 1 (SPEC.md "Experiments"): a 60-second urge-surfing try on the landing page vs
 * going straight to intake. Off unless switched on in public/flags.json.
 */
export function LandingClient() {
  const [variant, setVariant] = useState<string | null>(null);
  const [trying, setTrying] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    (async () => {
      const flags = await loadFlags();
      const stored = ensureAssignments(flags, (await getMeta("experiments")) ?? {});
      await setMeta("experiments", stored);
      setVariant(variantFor(flags, stored, "landing_try"));
      await track("landing_view", {});
    })().catch(() => undefined);
  }, []);

  if (variant !== "try") return null;
  return (
    <section className="mx-auto max-w-3xl px-5 pt-16" aria-labelledby="try">
      <div className="mood-quiet rounded-[var(--radius-card)] p-6">
        <h2 id="try" className="text-2xl">
          Try 60 seconds of urge surfing
        </h2>
        <p className="mt-2 text-muted">Notice where you feel it. Watch it rise. It always falls.</p>
        {!trying && !done && (
          <Button className="mt-5" onClick={() => setTrying(true)}>
            Start the 60 seconds
          </Button>
        )}
        {trying && (
          <div className="mt-4 flex flex-col items-center">
            <Wave running />
            <Ring
              seconds={60}
              size={96}
              onDone={() => {
                setTrying(false);
                setDone(true);
              }}
            />
          </div>
        )}
        {done && <p className="font-display mt-4 text-xl">That&apos;s the skill. The course teaches it properly, while you&apos;re calm.</p>}
      </div>
    </section>
  );
}
