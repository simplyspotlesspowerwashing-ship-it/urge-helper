"use client";
import { useLiveQuery } from "dexie-react-hooks";
import { useEffect, useMemo, useState } from "react";
import { db, DEFAULT_SETTINGS, type MetaShape } from "./db";
import { derive, type Derived, type Raw } from "./derive";

async function loadRaw(): Promise<Raw> {
  const d = db();
  const [metaRows, checkins, reviews, skillUses, slips, plans, scores, unitLogs] = await Promise.all([
    d.meta.toArray(),
    d.checkins.toArray(),
    d.reviews.toArray(),
    d.skillUses.toArray(),
    d.slips.toArray(),
    d.plans.toArray(),
    d.scores.toArray(),
    d.unitLogs.toArray(),
  ]);
  const meta: Partial<MetaShape> = {};
  for (const r of metaRows) (meta as Record<string, unknown>)[r.key] = r.value;
  const settings = { ...DEFAULT_SETTINGS, ...(meta.settings ?? {}) };
  return { meta, settings, checkins, reviews, skillUses, slips, plans, scores, unitLogs };
}

/** Re-renders once a minute so "today" moves past 4:00 a.m. without a reload. */
export function useNow(intervalMs = 60000): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), intervalMs);
    const vis = () => document.visibilityState === "visible" && setNow(new Date());
    document.addEventListener("visibilitychange", vis);
    return () => {
      clearInterval(t);
      document.removeEventListener("visibilitychange", vis);
    };
  }, [intervalMs]);
  return now;
}

export interface AppData {
  raw: Raw;
  d: Derived;
  now: Date;
}

/** All on-device data plus derived numbers. Undefined while loading. */
export function useApp(): AppData | undefined {
  const raw = useLiveQuery(loadRaw, []);
  const now = useNow();
  const minuteKey = Math.floor(now.getTime() / 60000);
  return useMemo(() => {
    if (!raw) return undefined;
    return { raw, d: derive(raw, now), now };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [raw, minuteKey]);
}

export function useMounted(): boolean {
  const [m, setM] = useState(false);
  useEffect(() => setM(true), []);
  return m;
}
