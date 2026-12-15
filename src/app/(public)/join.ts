"use client";
/**
 * Trial: how the hero joins the Try it photo. Pick one with ?join=fade|overlap|horizon on the
 * landing page; fade is the default. Once one is chosen, inline it and delete this file.
 *  - fade: the phones dissolve into the dark seam.
 *  - overlap: the phones hang over the edge onto the night sky.
 *  - horizon: the hero ends in a wide curve with the photo showing beneath it.
 */
import { useClientValue } from "@/lib/hooks";

export type Join = "fade" | "overlap" | "horizon";
const JOINS: readonly Join[] = ["fade", "overlap", "horizon"];

export function useJoin(): Join {
  const v = useClientValue(
    () => new URLSearchParams(location.search).get("join"),
    null,
  );
  return JOINS.includes(v as Join) ? (v as Join) : "fade";
}
