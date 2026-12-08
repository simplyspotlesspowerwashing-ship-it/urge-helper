"use client";
import { useLiveQuery } from "dexie-react-hooks";
import { GlobalEffects } from "@/components/shell";
import { getSettings } from "@/lib/db";

export function PublicEffects() {
  const settings = useLiveQuery(getSettings, []);
  return <GlobalEffects settings={settings} />;
}
