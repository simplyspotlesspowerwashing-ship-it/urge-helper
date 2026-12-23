import { openWindow } from "./checkin-window";

/**
 * The NFC token (SPEC "The token"). Each coin's chip holds a plain link, /t?c=<code>, so a
 * phone opens it in the browser with no app: iPhone XS and later read it in the background,
 * Android reads it with NFC on. The query form works on every host, static ones included.
 *
 * A tap opens the morning check-in during the morning if it isn't done yet; any other time it
 * opens the urge tool. Someone who hasn't set up the program gets the urge tool, which needs no data.
 */

/** Codes are printed into the chip at manufacture: 4 to 16 letters and digits. */
export function validCode(c: string | null | undefined): c is string {
  return !!c && /^[A-Za-z0-9]{4,16}$/.test(c);
}

/** Morning window for a tap: 4:00 to 11:59 local time, the morning check-in's window. */
export function isMorning(now: Date): boolean {
  return openWindow(now) === "morning";
}

export function tapTarget(o: { onboarded: boolean; now: Date; morningDone: boolean; morningShown: boolean }): "/app/checkin/morning" | "/app/urge" {
  if (!o.onboarded) return "/app/urge";
  if (o.morningShown && !o.morningDone && isMorning(o.now)) return "/app/checkin/morning";
  return "/app/urge";
}

/**
 * The coin's check-in side (/app/checkin) opens whichever check-in is open now
 * (src/lib/checkin-window.ts) if it isn't done yet: morning 4 AM to noon, afternoon noon to 6 PM,
 * evening 6 PM to 4 AM. A done one, or a morning or afternoon check-in switched off after
 * graduation, goes to Me.
 */
export function checkinTarget(o: { now: Date; morningShown: boolean; morningDone: boolean; afternoonDone: boolean; eveningDone: boolean }): "/app/checkin/morning" | "/app/checkin/afternoon" | "/app/checkin/evening" | "/app/me" {
  const w = openWindow(o.now);
  if (w === "morning") return o.morningShown && !o.morningDone ? "/app/checkin/morning" : "/app/me";
  if (w === "afternoon") return o.morningShown && !o.afternoonDone ? "/app/checkin/afternoon" : "/app/me";
  return o.eveningDone ? "/app/me" : "/app/checkin/evening";
}

export type TokenState = { code: string; pairedAt: string; taps: number; lastTap: string };

/** The first coin tapped on a device pairs with it; later taps count. A different coin re-pairs. */
export function recordTap(prev: TokenState | undefined, code: string, at: string): TokenState {
  if (!prev || prev.code !== code) return { code, pairedAt: at, taps: 1, lastTap: at };
  return { ...prev, taps: prev.taps + 1, lastTap: at };
}
