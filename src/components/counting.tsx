"use client";
import Script from "next/script";
import { useEffect } from "react";
import { captureSource, UMAMI_ID, UMAMI_SCRIPT } from "@/lib/analytics";

/** Page visit counts (when configured) and the first-visit source. See src/lib/analytics.ts. */
export function Counting() {
  useEffect(() => captureSource(location.search), []);
  if (!UMAMI_ID) return null;
  return <Script src={UMAMI_SCRIPT} data-website-id={UMAMI_ID} data-do-not-track="true" data-exclude-hash="true" strategy="afterInteractive" />;
}
