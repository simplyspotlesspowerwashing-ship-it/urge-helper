"use client";
import { createContext, useContext } from "react";
import type { StepId, TriggerKey } from "@content/session";

export interface SessionApi {
  next: (skipped?: boolean) => void;
  jump: (id: StepId) => void;
  earlyOut: () => void;
  keepGoing: () => void;
  canEndEarly: boolean;
  canExtend: boolean;
  wasEarly: boolean;
  start: number | null;
  trigger: TriggerKey | null;
  setStart: (v: number) => void;
  setEnd: (v: number) => void;
  setTrigger: (k: TriggerKey) => void;
  setBlocked: () => void;
  finishPlan: (p: { phone: string; hour: string; back: string }) => void;
  stepIndex: (id: StepId) => number;
  /** When the current walk round started, if one is running. */
  walkStart: number | null;
  startWalk: () => void;
  /** The signed promise, unless locked behind the PIN. */
  promise: { why: string; lines: string[]; signature: string } | null;
  /** Their letter for a hard moment (or the Day 12 letter), shown at 8 or more, unless locked. */
  letter: { text: string; at: string; kind: "hard" | "future" } | null;
  /** One of their own reasons, unless locked. */
  reason: string | null;
  contact: { name: string; phone: string; template: string } | null;
  /** Links shown under the first rating (I already slipped, Check in instead). */
  extras: React.ReactNode;
}

export const SessionCtx = createContext<SessionApi | null>(null);
export function useSession(): SessionApi {
  const s = useContext(SessionCtx);
  if (!s) throw new Error("useSession outside a session");
  return s;
}
