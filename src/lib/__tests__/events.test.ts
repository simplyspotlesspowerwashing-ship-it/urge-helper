import { describe, expect, it, vi } from "vitest";
import { buildPayload, dropRange, outcomeChange, track } from "../events";
import { assignVariant, ensureAssignments, activeVariant } from "../experiments";
import { decodeSummary, encodeSummary, weekSummary } from "../partner";
import { hashPin, verifyPin, isValidPin } from "../pin";

describe("anonymous events", () => {
  it("sends nothing before opt-in", async () => {
    const t = vi.fn();
    expect(await track("landing_view", {}, { optedIn: null, variant: null, transport: t })).toBe(false);
    expect(await track("landing_view", {}, { optedIn: false, variant: null, transport: t })).toBe(false);
    expect(t).not.toHaveBeenCalled();
  });
  it("sends only the fixed fields plus variant", async () => {
    const t = vi.fn();
    await track("review_done", { outcome: "win", skill: "delay", drop: "3-4" }, { optedIn: true, variant: "landing:try", transport: t });
    expect(t).toHaveBeenCalledWith({ name: "review_done", props: { outcome: "win", skill: "delay", drop: "3-4", variant: "landing:try" } });
  });
  it("rejects events not on the list", () => {
    expect(() => buildPayload("free_text" as never, {} as never, null)).toThrow();
  });
  it("groups values", () => {
    expect(dropRange(8, 3)).toBe("5+");
    expect(dropRange(8, 8)).toBe("none");
    expect(dropRange(null, 3)).toBe("unknown");
    expect(outcomeChange(25, 22)).toBe("improved");
    expect(outcomeChange(25, 24)).toBe("same");
    expect(outcomeChange(20, 23)).toBe("worse");
  });
});

describe("experiments", () => {
  it("assigns deterministically from a random number", () => {
    expect(assignVariant(["a", "b"], 0.1)).toBe("a");
    expect(assignVariant(["a", "b"], 0.99)).toBe("b");
  });
  it("keeps stored assignments and adds new ones", () => {
    const flags = { experiments: [{ id: "x", on: true, variants: ["a", "b"] }] };
    expect(ensureAssignments(flags, { x: "b" }, () => 0)).toEqual({ x: "b" });
    expect(ensureAssignments(flags, {}, () => 0)).toEqual({ x: "a" });
    expect(activeVariant(flags, { x: "a" })).toBe("x:a");
    expect(activeVariant({ experiments: [{ id: "x", on: false, variants: ["a"] }] }, { x: "a" })).toBeNull();
  });
});

describe("partner summary link", () => {
  it("round-trips counts only", () => {
    const h = encodeSummary({ v: 1, w: "2026-01-05", p: 5, c: 9, s: 4 });
    expect(decodeSummary(h)).toEqual({ v: 1, w: "2026-01-05", p: 5, c: 9, s: 4 });
  });
  it("strips anything extra", () => {
    const h = encodeSummary({ v: 1, w: "2026-01-05", p: 5, c: 9, s: 4, secret: "x" } as never);
    expect(decodeSummary(h)).not.toHaveProperty("secret");
  });
  it("rejects tampered values", () => {
    expect(decodeSummary("bm9wZQ")).toBeNull();
    const bad = Buffer.from(JSON.stringify({ v: 1, w: "2026-01-05", p: 99, c: 1, s: 1 })).toString("base64url");
    expect(decodeSummary(bad)).toBeNull();
  });
});

describe("PIN", () => {
  it("validates 4 digits", () => {
    expect(isValidPin("1234")).toBe(true);
    expect(isValidPin("12a4")).toBe(false);
    expect(isValidPin("12345")).toBe(false);
  });
  it("hashes and verifies", async () => {
    const stored = await hashPin("4821");
    expect(await verifyPin("4821", stored)).toBe(true);
    expect(await verifyPin("4822", stored)).toBe(false);
  });
});


describe("weekSummary", () => {
  it("counts Monday to today and only shares lapses when on", () => {
    // 2026-12-08 is a Tuesday; week starts 2026-12-07.
    const base = { activeDays: new Set(["2026-12-06", "2026-12-07", "2026-12-08"]), checkinDays: ["2026-12-07", "2026-12-08", "2026-12-08"], unitDays: ["2026-12-08"], slipDays: ["2026-12-07", "2026-12-07"] };
    const off = weekSummary({ ...base, shareLapses: false }, "2026-12-08");
    expect(off).toEqual({ v: 1, w: "2026-12-07", p: 2, c: 3, s: 1 });
    const on = weekSummary({ ...base, shareLapses: true }, "2026-12-08");
    expect(on.l).toBe(1);
    expect(decodeSummary(encodeSummary(on))).toEqual(on);
  });
  it("starts on the same day when today is Monday", () => {
    expect(weekSummary({ activeDays: new Set(), checkinDays: [], unitDays: [], slipDays: [], shareLapses: false }, "2026-12-07").w).toBe("2026-12-07");
  });
});
