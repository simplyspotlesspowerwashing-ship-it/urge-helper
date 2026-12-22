"use client";
import Script from "next/script";
import { useEffect, useState, useSyncExternalStore } from "react";
import { applyCountSwitch, captureSource, countingOn, UMAMI_ID, UMAMI_SCRIPT } from "@/lib/analytics";

// Read ?count=off|on as soon as this code loads, before the counting script can send anything.
const switched = typeof window === "undefined" ? null : applyCountSwitch(location.search);
const noop = () => () => {};

/** Page visit counts (when configured) and the first-visit source. See src/lib/analytics.ts. */
export function Counting() {
  useEffect(() => captureSource(location.search), []);
  const on = useSyncExternalStore(noop, countingOn, () => false);
  return (
    <>
      {UMAMI_ID && on && <Script src={UMAMI_SCRIPT} data-website-id={UMAMI_ID} data-do-not-track="true" data-exclude-hash="true" strategy="afterInteractive" />}
      {switched && <SwitchNote off={switched === "off"} />}
    </>
  );
}

/** A short note so the owner knows the link worked. */
function SwitchNote({ off }: { off: boolean }) {
  const [shown, setShown] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => setShown(false), 6000);
    return () => clearTimeout(t);
  }, []);
  if (!shown) return null;
  return (
    <div role="status" className="fixed inset-x-4 top-4 z-[60] mx-auto max-w-sm rounded-2xl bg-[#1C2630] px-4 py-3 text-center text-[0.9375rem] font-semibold text-white shadow-lg" data-count-switch>
      {off ? "Visits from this browser won’t be counted." : "Visits from this browser are counted again."}
    </div>
  );
}
