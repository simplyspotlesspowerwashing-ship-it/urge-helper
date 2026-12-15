"use client";
import { useLiveQuery } from "dexie-react-hooks";
import { useSearchParams } from "next/navigation";
import { useMemo, useSyncExternalStore } from "react";
import { db, DEFAULT_SETTINGS, type MetaShape } from "./db";
import { derive, type Derived, type Raw } from "./derive";
import { isSkill } from "./skills";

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
  // Drop ids of skills that were removed (urge surfing), so lookups by id can't fail.
  for (const k of ["favoriteSkills", "hiddenSkills", "startingSkillOrder"] as const) if (meta[k]) meta[k] = meta[k].filter(isSkill);
  const settings = { ...DEFAULT_SETTINGS, ...(meta.settings ?? {}) };
  settings.manualOrder = (settings.manualOrder ?? []).filter(isSkill);
  return { meta, settings, checkins, reviews, skillUses: skillUses.filter((u) => isSkill(u.skill)), slips, plans, scores, unitLogs };
}

/* ---------- Browser-only values, read without effects ---------- */

let nowCache: Date | null = null;
function subscribeNow(cb: () => void): () => void {
  const tick = () => {
    nowCache = new Date();
    cb();
  };
  const t = setInterval(tick, 60_000);
  const vis = () => document.visibilityState === "visible" && tick();
  document.addEventListener("visibilitychange", vis);
  return () => {
    clearInterval(t);
    document.removeEventListener("visibilitychange", vis);
  };
}
function getNow(): Date {
  if (!nowCache || Date.now() - nowCache.getTime() >= 60_000) nowCache = new Date();
  return nowCache;
}

/**
 * Re-renders once a minute so "today" moves past 4:00 a.m. without a reload. Null during
 * prerendering: the clock is read only in the browser.
 */
export function useNow(): Date | null {
  return useSyncExternalStore(subscribeNow, getNow, () => null);
}

const noSubscribe = () => () => {};

/** A value that only exists in the browser (URL, storage, user agent). `server` while prerendering. */
export function useClientValue<T extends string | number | boolean | null>(get: () => T, server: T): T {
  return useSyncExternalStore(noSubscribe, get, () => server);
}

/**
 * One query-string parameter of the current URL. Uses the router's view of the URL, which is
 * correct during client-side navigation (window.location can still hold the previous URL).
 */
export function useQueryParam(name: string): string | null {
  return useSearchParams().get(name);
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
  const minuteKey = now ? Math.floor(now.getTime() / 60000) : 0;
  return useMemo(() => {
    if (!raw || !now) return undefined;
    return { raw, d: derive(raw, now), now };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [raw, minuteKey]);
}

export function useMounted(): boolean {
  return useClientValue(() => true, false);
}
