import { describe, expect, it } from "vitest";
import { boosterDue, boosterIndex, maintenanceMonth, morningOn, rescoreDue, weeklyDue } from "../maintenance";

describe("maintenance schedule", () => {
  const grad = "2026-03-01"; // a Sunday
  it("morning check-in daily for 30 days, then weekly by default", () => {
    expect(morningOn("2026-03-10", grad, "default")).toBe(true);
    expect(morningOn("2026-04-07", grad, "default")).toBe(false); // Tuesday, day 37
    expect(morningOn("2026-04-06", grad, "default")).toBe(true); // Monday
  });
  it("3x a week is Mon/Wed/Fri", () => {
    expect(morningOn("2026-03-04", grad, "3x")).toBe(true);
    expect(morningOn("2026-03-05", grad, "3x")).toBe(false);
  });
  it("daily stays daily", () => expect(morningOn("2026-06-02", grad, "daily")).toBe(true));
  it("during the course it's always on", () => expect(morningOn("2026-03-05", null, "weekly")).toBe(true));
  it("weekly and monthly due dates", () => {
    expect(weeklyDue(null, grad, "2026-03-07")).toBe(false);
    expect(weeklyDue(null, grad, "2026-03-08")).toBe(true);
    expect(rescoreDue(null, grad, "2026-03-30")).toBeNull();
    expect(rescoreDue(null, grad, "2026-03-31")).toBe("2026-03-31");
  });
  it("months and booster repeat after 12", () => {
    expect(maintenanceMonth(grad, "2026-03-01")).toBe(1);
    expect(maintenanceMonth(grad, "2026-03-31")).toBe(2);
    expect(boosterIndex(13)).toBe(1);
    expect(boosterIndex(12)).toBe(12);
  });
  it("booster opens on the chosen weekday", () => {
    // Month 1 starts Sunday Mar 1; Wednesday booster opens Mar 4.
    expect(boosterDue(grad, "2026-03-03", 0, 3)).toBeNull();
    expect(boosterDue(grad, "2026-03-04", 0, 3)).toBe(1);
    expect(boosterDue(grad, "2026-03-10", 1, 3)).toBeNull();
  });
});
