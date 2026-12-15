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
  setTags: (t: string[]) => void;
  setBlocked: () => void;
  saveJournal: (text: string, tags: string[], mode: "typed" | "notebook") => Promise<void>;
  finishPlan: (p: { hour: string; iff: string; then: string }) => void;
  stepIndex: (id: StepId) => number;
  /** The signed promise, unless locked behind the PIN. */
  promise: { why: string; lines: string[]; signature: string } | null;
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
