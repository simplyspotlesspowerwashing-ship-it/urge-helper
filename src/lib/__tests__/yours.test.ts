import { describe, expect, it } from "vitest";
import { yoursFor } from "@content/program";

describe("yoursFor: a person's own answers brought back into lessons", () => {
  it("returns nothing when the exercise was skipped, so the card shows its fallback", () => {
    for (const k of ["reason", "value", "gap", "jobs", "roomRules", "triggers", "chain", "curfew", "replacements", "distractions", "warningSigns"] as const)
      expect(yoursFor(undefined, k), k).toEqual([]);
    expect(yoursFor({ reasons: ["", "  "] }, "reason")).toEqual([]);
  });
  it("shows at most three, trimmed", () => {
    expect(yoursFor({ reasons: [" sleep ", "my partner", "focus", "money"] }, "reason")).toEqual(["sleep", "my partner", "focus"]);
    expect(yoursFor({ values: { ranked: ["Health", "Honesty", "Family"] } }, "value")).toEqual(["Health", "Honesty", "Family"]);
  });
  it("words chains, curfews and replacements as sentences", () => {
    expect(yoursFor({ topChains: [{ name: "Late night", steps: { trigger: "In bed with the phone" } }] }, "chain")).toEqual(["Late night: starts with in bed with the phone"]);
    expect(yoursFor({ topChains: [{ name: "", steps: { trigger: "After work" } }] }, "chain")).toEqual(["After work"]);
    expect(yoursFor({ curfew: "22:30" }, "curfew")).toEqual(["Devices away at 10:30 PM"]);
    expect(yoursFor({ curfew: "00:15" }, "curfew")).toEqual(["Devices away at 12:15 AM"]);
    expect(yoursFor({ replacements: { Boredom: "a walk", Stress: " " } }, "replacements")).toEqual(["Boredom: a walk"]);
  });
});
