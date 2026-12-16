import { describe, expect, it } from "vitest";
import { STAY } from "@content/session";
import { stayLines, stopwatch } from "./stay";

describe("Stay with me", () => {
  it("counts up as m:ss, then h:mm:ss", () => {
    expect(stopwatch(0)).toBe("0:00");
    expect(stopwatch(65.9)).toBe("1:05");
    expect(stopwatch(3600 + 61)).toBe("1:01:01");
    expect(stopwatch(-5)).toBe("0:00");
  });
  it("puts their own reasons between the general lines", () => {
    const l = stayLines(["“A”", "B"]);
    expect(l).toHaveLength(STAY.lines.length * 2);
    expect(l.slice(0, 4)).toEqual(["“A”", STAY.lines[0], "B", STAY.lines[1]]);
    expect(stayLines([])).toEqual([...STAY.lines]);
  });
  it("no line promises the urge ends by a set time", () => {
    for (const l of [...STAY.lines, ...STAY.voice, STAY.goalVoice]) expect(l).not.toMatch(/minutes? (and|then) it|will pass|peak|fade|gone in/i);
  });
});
