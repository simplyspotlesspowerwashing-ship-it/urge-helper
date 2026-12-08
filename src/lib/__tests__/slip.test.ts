import { describe, expect, it } from "vitest";
import { suggestPlan } from "../slip";

describe("suggestPlan", () => {
  it("builds the if-part from time, place, and mood", () => {
    const p = suggestPlan({ time: "Late night", place: "Bedroom", mood: "Lonely", device: "Phone", before: "", missing: "No plan for this situation" });
    expect(p.ifText).toBe("it's late at night and I'm in the bedroom and I feel lonely");
    expect(p.thenText).toBe("I put the phone outside the room and leave for 5 minutes");
  });
  it("points to the urge button when tools weren't used", () => {
    expect(suggestPlan({ time: "", place: "", mood: "", device: "", before: "", missing: "Didn't use the tools" }).thenText).toMatch(/urge button/);
  });
  it("has a fallback when nothing was picked", () => {
    const p = suggestPlan({ time: "", place: "", mood: "", device: "", before: "", missing: "" });
    expect(p.ifText).toBe("I notice the same situation again");
    expect(p.thenText.length).toBeGreaterThan(5);
  });
  it("words 'Alone at home' naturally", () => {
    expect(suggestPlan({ time: "Evening", place: "Alone at home", mood: "", device: "Computer", before: "", missing: "Something else" }).ifText).toBe("it's evening and I'm alone at home");
  });
});
