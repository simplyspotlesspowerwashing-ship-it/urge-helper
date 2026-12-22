/**
 * Counting, without cookies (privacy policy "Visit counts" and "Usage counts").
 *
 * - Page visits: Umami's script, loaded only when NEXT_PUBLIC_UMAMI_ID is set. It counts the page
 *   address (never the part after #) and device type. Browsers that send Do Not Track are skipped.
 * - Usage counts: the fixed event list in events.ts, sent through Umami only after the user says yes.
 * - Source: ?utm_source=tiktok on any link is kept on this device (first visit wins) and added to
 *   the "onboarding finished" count, so we can tell which outreach brings people who start.
 */
import type { Transport } from "./events";

export const UMAMI_ID = process.env.NEXT_PUBLIC_UMAMI_ID ?? "";
export const UMAMI_SCRIPT = "https://cloud.umami.is/script.js";

const SOURCE_KEY = "uh-src";
/** Umami's own switch: its script sends nothing from a browser that has this set. */
export const OFF_KEY = "umami.disabled";

/**
 * ?count=off on any page stops visit counts from this browser (for the owner's own devices);
 * ?count=on turns them back on. Returns what changed, or null if the link had no switch.
 */
export function applyCountSwitch(search: string): "off" | "on" | null {
  const v = new URLSearchParams(search).get("count");
  try {
    if (v === "off") {
      localStorage.setItem(OFF_KEY, "1");
      return "off";
    }
    if (v === "on") {
      localStorage.removeItem(OFF_KEY);
      return "on";
    }
  } catch {
    /* storage blocked */
  }
  return null;
}

/** False when this browser was switched off with ?count=off. */
export function countingOn(): boolean {
  try {
    return !localStorage.getItem(OFF_KEY);
  } catch {
    return true;
  }
}

/** Only short, plain labels are kept; anything else counts as "other". */
export function cleanSource(v: string | null | undefined): string | null {
  if (!v) return null;
  const s = v.trim().toLowerCase();
  return /^[a-z0-9_-]{1,24}$/.test(s) ? s : "other";
}

/** Saves the first ?utm_source this device arrived with. Never overwrites. */
export function captureSource(search: string): void {
  try {
    if (localStorage.getItem(SOURCE_KEY)) return;
    const s = cleanSource(new URLSearchParams(search).get("utm_source"));
    if (s) localStorage.setItem(SOURCE_KEY, s);
  } catch {
    /* storage blocked */
  }
}

export function readSource(): string {
  try {
    return localStorage.getItem(SOURCE_KEY) ?? "direct";
  } catch {
    return "direct";
  }
}

type Umami = { track: (name: string, data?: Record<string, string>) => void };

/** Sends one usage count through Umami's script. Does nothing if the script isn't loaded or is blocked. */
export const umamiTransport: Transport = ({ name, props }) => {
  const u = (globalThis as unknown as { umami?: Umami }).umami;
  if (UMAMI_ID && u) u.track(name, props);
};
