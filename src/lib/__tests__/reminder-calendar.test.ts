import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { clock12, googleLink, icsPath, nearestSlot, SLOTS } from "../reminder-calendar";

describe("calendar reminder", () => {
  it("has 48 half-hour slots, each with a file", () => {
    expect(SLOTS).toHaveLength(48);
    for (const s of SLOTS) {
      const ics = readFileSync(`public${icsPath(s)}`, "utf8");
      expect(ics).toContain(`DTSTART:20261201T${s.replace(":", "")}00`);
      expect(ics).toContain("RRULE:FREQ=DAILY");
      expect(ics).toContain("SUMMARY:Daily check-in");
      expect(ics).toContain("https://urgehelper.com/app/checkin/");
      expect(ics.split("\r\n").length).toBeGreaterThan(10);
    }
  });

  it("rounds to the nearest half hour", () => {
    expect(nearestSlot("21:30")).toBe("21:30");
    expect(nearestSlot("21:40")).toBe("21:30");
    expect(nearestSlot("21:46")).toBe("22:00");
    expect(nearestSlot("23:50")).toBe("00:00");
    expect(nearestSlot("junk")).toBe("21:30");
    expect(clock12("21:30")).toBe("9:30 PM");
    expect(clock12("00:00")).toBe("12:00 AM");
    expect(clock12("12:00")).toBe("12:00 PM");
  });

  it("Google link starts at the next occurrence, daily, in the phone's zone", () => {
    const at = new Date(2026, 11, 17, 22, 0);
    const u = new URL(googleLink("21:30", "https://urgehelper.com/app/checkin/", at, "America/New_York"));
    expect(u.searchParams.get("dates")).toBe("20261218T213000/20261218T213500");
    expect(u.searchParams.get("recur")).toBe("RRULE:FREQ=DAILY");
    expect(u.searchParams.get("ctz")).toBe("America/New_York");
    expect(u.searchParams.get("text")).toBe("Daily check-in");
    const later = new URL(googleLink("23:00", "x", at, "UTC"));
    expect(later.searchParams.get("dates")).toBe("20261217T230000/20261217T230500");
  });
});
