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

/** Morning window for a tap: 4:00 to 11:59 local time. */
export function isMorning(now: Date): boolean {
  const h = now.getHours();
  return h >= 4 && h < 12;
}

export function tapTarget(o: { onboarded: boolean; now: Date; morningDone: boolean; morningShown: boolean }): "/app/checkin/morning" | "/app/urge" {
  if (!o.onboarded) return "/app/urge";
  if (o.morningShown && !o.morningDone && isMorning(o.now)) return "/app/checkin/morning";
  return "/app/urge";
}

/**
 * The coin's check-in side (/app/checkin) works as one check-in that comes twice a day: the
 * morning one until it's done, then the evening one, then Me once both are done. From 18:00 a
 * skipped morning check-in is passed over, so a tap at night goes to the evening one. Morning
 * check-ins switched off after graduation are passed over too.
 */
export function checkinTarget(o: { now: Date; morningShown: boolean; morningDone: boolean; eveningDone: boolean }): "/app/checkin/morning" | "/app/checkin/evening" | "/app/me" {
  const h = o.now.getHours();
  const night = h >= 18 || h < 4;
  if (o.morningShown && !o.morningDone && !o.eveningDone && !night) return "/app/checkin/morning";
  return o.eveningDone ? "/app/me" : "/app/checkin/evening";
}

export type TokenState = { code: string; pairedAt: string; taps: number; lastTap: string };

/** The first coin tapped on a device pairs with it; later taps count. A different coin re-pairs. */
export function recordTap(prev: TokenState | undefined, code: string, at: string): TokenState {
  if (!prev || prev.code !== code) return { code, pairedAt: at, taps: 1, lastTap: at };
  return { ...prev, taps: prev.taps + 1, lastTap: at };
}
