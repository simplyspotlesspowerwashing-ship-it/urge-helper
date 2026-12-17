import { describe, expect, it } from "vitest";
import { checkinTarget, isMorning, recordTap, tapTarget, validCode } from "./token";

const at = (h: number, m = 0) => new Date(2026, 11, 10, h, m);

describe("token", () => {
  it("accepts 4-16 letters and digits only", () => {
    expect(validCode("AB12")).toBe(true);
    expect(validCode("A1B2C3D4E5F6G7H8")).toBe(true);
    expect(validCode("abc")).toBe(false);
    expect(validCode("A1B2C3D4E5F6G7H8X")).toBe(false);
    expect(validCode("AB-12")).toBe(false);
    expect(validCode("<script>")).toBe(false);
    expect(validCode(null)).toBe(false);
  });

  it("morning is 4:00 to 11:59", () => {
    expect(isMorning(at(3, 59))).toBe(false);
    expect(isMorning(at(4))).toBe(true);
    expect(isMorning(at(11, 59))).toBe(true);
    expect(isMorning(at(12))).toBe(false);
  });

  it("routes a tap", () => {
    const base = { onboarded: true, morningDone: false, morningShown: true };
    expect(tapTarget({ ...base, now: at(8) })).toBe("/app/checkin/morning");
    expect(tapTarget({ ...base, now: at(8), morningDone: true })).toBe("/app/urge");
    expect(tapTarget({ ...base, now: at(8), morningShown: false })).toBe("/app/urge");
    expect(tapTarget({ ...base, now: at(22) })).toBe("/app/urge");
    expect(tapTarget({ ...base, now: at(2) })).toBe("/app/urge");
    expect(tapTarget({ ...base, onboarded: false, now: at(8) })).toBe("/app/urge");
  });

  it("the check-in side: morning first, then evening, then Me", () => {
    const base = { morningShown: true, morningDone: false, eveningDone: false };
    expect(checkinTarget({ ...base, now: at(4) })).toBe("/app/checkin/morning");
    expect(checkinTarget({ ...base, now: at(14) })).toBe("/app/checkin/morning");
    expect(checkinTarget({ ...base, now: at(17, 59) })).toBe("/app/checkin/morning");
    // Morning done: the evening one comes next, whatever the time.
    expect(checkinTarget({ ...base, now: at(9), morningDone: true })).toBe("/app/checkin/evening");
    expect(checkinTarget({ ...base, now: at(9), morningDone: true, eveningDone: true })).toBe("/app/me");
    // At night a skipped morning check-in is passed over.
    expect(checkinTarget({ ...base, now: at(18) })).toBe("/app/checkin/evening");
    expect(checkinTarget({ ...base, now: at(2) })).toBe("/app/checkin/evening");
    expect(checkinTarget({ ...base, now: at(21), eveningDone: true })).toBe("/app/me");
    // Evening already done (early) or morning switched off: no morning one.
    expect(checkinTarget({ ...base, now: at(10), eveningDone: true })).toBe("/app/me");
    expect(checkinTarget({ ...base, now: at(8), morningShown: false })).toBe("/app/checkin/evening");
  });

  it("pairs on first tap, counts later taps, re-pairs a different coin", () => {
    const a = recordTap(undefined, "AB12", "t1");
    expect(a).toEqual({ code: "AB12", pairedAt: "t1", taps: 1, lastTap: "t1" });
    const b = recordTap(a, "AB12", "t2");
    expect(b).toEqual({ code: "AB12", pairedAt: "t1", taps: 2, lastTap: "t2" });
    expect(recordTap(b, "ZZ99", "t3")).toEqual({ code: "ZZ99", pairedAt: "t3", taps: 1, lastTap: "t3" });
  });
});
