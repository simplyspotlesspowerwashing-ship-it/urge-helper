"use client";
/** "+15 light · Got through an urge": shown briefly when a real-world action earns light. */
import { useCallback, useEffect, useState } from "react";
import { earnLight } from "@/lib/actions";
import { EARN, type EarnKind } from "@/lib/light";

export function useLightToast(): [React.ReactNode, (kind: EarnKind) => void] {
  const [shown, setShown] = useState<{ n: number; label: string; key: number } | null>(null);
  useEffect(() => {
    if (!shown) return;
    const t = setTimeout(() => setShown(null), 3500);
    return () => clearTimeout(t);
  }, [shown]);
  const earn = useCallback((kind: EarnKind) => {
    void earnLight(kind)
      .then((n) => {
        if (n > 0) setShown({ n, label: EARN[kind].label, key: Date.now() });
      })
      .catch(() => {});
  }, []);
  const node = shown ? (
    <div key={shown.key} role="status" data-light-toast className="anim-rise pointer-events-none fixed inset-x-0 top-[max(64px,calc(env(safe-area-inset-top)+56px))] z-[70] flex justify-center">
      <span className="rounded-full bg-[#f3c969] px-4 py-2 text-[0.9375rem] font-semibold text-[#2a1e05] shadow-lg">
        +{shown.n} light · {shown.label}
      </span>
    </div>
  ) : null;
  return [node, earn];
}
