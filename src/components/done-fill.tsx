"use client";
import { useEffect } from "react";
import { feedback } from "@/lib/feel";

/** Check-in done: the wave fills the card and one line confirms it. Under 1 second. */
export function DoneFill({ text, onDone }: { text: string; onDone: () => void }) {
  useEffect(() => {
    feedback("done");
    const t = setTimeout(onDone, 900);
    return () => clearTimeout(t);
  }, [onDone]);
  return (
    <div className="relative mt-6 overflow-hidden rounded-[var(--radius-card)] bg-surface p-8 text-center" role="status">
      <div className="absolute inset-x-0 bottom-0 bg-tide-soft" style={{ height: "100%", animation: "rise 700ms var(--ease-calm) both" }} aria-hidden />
      <p className="font-display relative text-2xl">{text}</p>
    </div>
  );
}
