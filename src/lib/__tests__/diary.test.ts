import { describe, expect, it } from "vitest";
import { diaryDays, moodVsUrges, tally } from "../diary";
import type { EveningCheckin, MorningCheckin } from "../types";

const ev = (day: string, o: Partial<EveningCheckin> = {}): EveningCheckin => ({ kind: "evening", day, at: "", lapse: false, urges: "1-2", strongest: 5, triggers: [], halt: [], win: "", ...o });

describe("daily diary", () => {
  it("lines up mood, urges and slips by day, empty where nothing was logged", () => {
    const days = diaryDays(
      [ev("2026-12-22", { mood: 2, strongest: 8, lapse: true, uses: 2 }), ev("2026-12-23", { urges: "0", strongest: null, mood: 4 })],
      [{ kind: "morning", day: "2026-12-21", at: "", mood: 3, sleep: "6to8", risk: "low", planId: null } as MorningCheckin],
      "2026-12-23",
      4,
    );
    expect(days).toEqual([
      { day: "2026-12-20", mood: null, strongest: null, slip: null, uses: null },
      { day: "2026-12-21", mood: 3, strongest: null, slip: null, uses: null },
      { day: "2026-12-22", mood: 2, strongest: 8, slip: true, uses: 2 },
      { day: "2026-12-23", mood: 4, strongest: 0, slip: false, uses: 0 },
    ]);
  });
  it("compares urges on low and good mood days only with 3+ of each", () => {
    const d = (mood: number, strongest: number) => ({ mood, strongest });
    expect(moodVsUrges([d(1, 8), d(2, 6), d(4, 2), d(5, 3), d(4, 1)])).toBeNull();
    expect(moodVsUrges([d(1, 8), d(2, 6), d(2, 7), d(4, 2), d(5, 3), d(4, 1), d(3, 9)])).toEqual({ low: 7, good: 2, lowN: 3, goodN: 3 });
  });
  it("tallies answers once per day, most first, without Other", () => {
    expect(tally([["Late night", "Bed"], ["Late night", "Late night"], ["Other", "Bed"], ["Stress"]], 2)).toEqual([
      { label: "Bed", n: 2 },
      { label: "Late night", n: 2 },
    ]);
  });
});
