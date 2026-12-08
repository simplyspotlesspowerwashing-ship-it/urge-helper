"use client";
import { useEffect, useRef, useState } from "react";
import { MilestoneScene, Milo } from "./art";
import { feedback } from "@/lib/feel";

/**
 * Celebration moments (SPEC.md table). Short, skippable with a tap, and each one says something real.
 * - Practice streak milestone: the number counts up, Milo's big cheer. 2–3 s.
 * - Clean-days milestone: the milestone scene full-screen with the number. 3–4 s, tap to close.
 */
export function Celebration({ kind, value, milo, onClose }: { kind: "streak" | "clean"; value: number; milo: boolean; onClose: () => void }) {
  const [shown, setShown] = useState(kind === "streak" ? 0 : value);
  // The parent may pass a new function on every render; the timer must not restart.
  const close = useRef(onClose);
  useEffect(() => {
    close.current = onClose;
  });
  useEffect(() => {
    feedback("milestone");
    const timer = setTimeout(() => close.current(), kind === "streak" ? 2800 : 4000);
    let raf = 0;
    if (kind === "streak") {
      const start = performance.now();
      const tick = (t: number) => {
        const p = Math.min(1, (t - start) / 900);
        setShown(Math.round(value * p));
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(raf);
    };
  }, [kind, value]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={kind === "streak" ? `${value} practice days in a row` : `${value} clean days`}
      onClick={onClose}
      onKeyDown={(e) => e.key === "Escape" && onClose()}
      tabIndex={-1}
      className="anim-fade fixed inset-0 z-50 flex cursor-pointer flex-col items-center justify-center bg-bg/95 px-6 text-center"
    >
      {kind === "clean" ? (
        <div className="w-full max-w-md overflow-hidden rounded-[24px]">
          <MilestoneScene days={value} />
        </div>
      ) : (
        milo && <Milo pose="bigCheer" size={160} />
      )}
      <p className="font-display mt-6 text-7xl text-dawn-ink tabular-nums">{shown}</p>
      <p className="font-display mt-2 text-2xl">{kind === "streak" ? "practice days in a row" : "clean days. That's real progress."}</p>
      <p className="mt-6 text-[0.875rem] text-muted">Tap anywhere to close</p>
    </div>
  );
}
