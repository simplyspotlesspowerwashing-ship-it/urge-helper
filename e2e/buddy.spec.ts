import { test, expect } from "@playwright/test";
import { onboard, u } from "./helpers";

test("Tide: a quick-action box on Me, no pop-up; tap for today's line; reacts to a check-in; renames; turns off", async ({ page }) => {
  await page.clock.install({ time: new Date("2026-12-14T09:00:00") });
  await onboard(page);
  // Nothing pushes it at you on Learn or Me.
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.goto(u("/me"));
  await expect(page.getByRole("dialog")).toHaveCount(0);

  const grid = page.getByRole("navigation", { name: "Quick actions" });
  await expect(grid.getByRole("link")).toHaveText(["Breathe", "Journal", "My plan", "Progress", "Lessons"]);
  const tide = grid.locator("[data-buddy]");
  // 9 am, nothing logged: a dot says it has a nudge.
  await expect(tide).toHaveAttribute("data-buddy", "morningDue");
  await expect(tide).toHaveAccessibleName(/Tide, your check-in buddy, has a nudge for you/);
  await tide.click();
  const sheet = page.getByRole("dialog", { name: "Tide" });
  await expect(sheet.getByText(/is automated/)).toBeVisible();
  await sheet.getByRole("link", { name: "Morning check-in" }).click();
  await expect(page).toHaveURL(/\/checkin\/morning/);

  // After a morning check-in, the line changes and the dot goes.
  await page.evaluate(async () => {
    const open = indexedDB.open("helper");
    await new Promise<void>((res, rej) => {
      open.onsuccess = () => {
        const tx = open.result.transaction("checkins", "readwrite");
        tx.objectStore("checkins").add({ kind: "morning", day: "2026-12-14", at: new Date().toISOString(), mood: 3, sleep: "6to8", risk: "low", planId: null });
        tx.oncomplete = () => res();
        tx.onerror = () => rej(tx.error);
      };
      open.onerror = () => rej(open.error);
    });
  });
  await page.goto(u("/me"));
  await page.reload();
  await expect(grid.locator("[data-buddy]")).toHaveAttribute("data-buddy", "morningDone");
  await expect(grid.locator("[data-buddy]")).toHaveAccessibleName("Tide, your check-in buddy");

  // Rename.
  await page.goto(u("/settings#reminders"));
  await page.getByLabel("Buddy's name").fill("Kai");
  await expect(page.getByText(/Buddy: Kai/)).toBeVisible();
  await page.goto(u("/me"));
  await expect(grid.locator("[data-buddy]")).toContainText("Kai");

  // Turn off: the box goes and the other five share one row.
  await page.goto(u("/settings#reminders"));
  const sw = page.getByRole("switch", { name: "Check-in buddy" });
  await expect(sw).toHaveAttribute("aria-checked", "true");
  await sw.click();
  await expect(sw).toHaveAttribute("aria-checked", "false");
  await page.goto(u("/me"));
  await expect(grid.getByRole("link", { name: "Breathe" })).toBeVisible();
  await expect(grid.locator("[data-buddy]")).toHaveCount(0);
  const tops = await grid.getByRole("link").evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().top)));
  expect(new Set(tops).size).toBe(1);
});

test("Tide stands by the next level on the path", async ({ page }) => {
  await onboard(page);
  await expect(page.locator("[data-path-buddy]")).toHaveCount(1);
});

test("Breathe goes straight into box breathing, then logs it", async ({ page }) => {
  await onboard(page);
  await page.clock.install();
  await page.goto(u("/me"));
  await page.getByRole("navigation", { name: "Quick actions" }).getByRole("link", { name: "Breathe" }).click();
  await expect(page).toHaveURL(/\/breathe/);
  await expect(page.getByText("Get comfortable")).toBeVisible();
  await page.getByRole("radio", { name: "1 min" }).click();
  await page.clock.runFor(3_500);
  await expect(page.getByText("Breathe in")).toBeVisible();
  await page.clock.runFor(4_000);
  await expect(page.getByText("Hold")).toBeVisible();
  await page.clock.runFor(4_000);
  await expect(page.getByText("Breathe out")).toBeVisible();
  await page.clock.runFor(55_000);
  await expect(page.getByText("Nicely done.")).toBeVisible();
  await page.goto(u("/tools"));
  await expect(page.getByText("1 practice").first()).toBeVisible();
});

test("Journal: write with a prompt and mood, see it listed, delete it", async ({ page }) => {
  await onboard(page);
  await page.goto(u("/me"));
  await page.getByRole("navigation", { name: "Quick actions" }).getByRole("link", { name: "Journal" }).click();
  await expect(page.getByRole("heading", { name: "Journal" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Save entry" })).toBeDisabled();
  await page.getByRole("radio", { name: "Where I want to be in 10 years" }).click();
  await page.getByLabel("Where I want to be in 10 years").fill("Married, rested, running my own business.");
  await page.getByRole("radiogroup", { name: "Mood" }).getByRole("radio", { name: "Good" }).click();
  await page.getByRole("button", { name: "Save entry" }).click();
  await expect(page.getByRole("status")).toHaveText("Saved.");
  const list = page.locator("[data-journal-entries] li");
  await expect(list).toHaveCount(1);
  await expect(list.first()).toContainText("Where I want to be in 10 years:");
  await expect(list.first()).toContainText("Married, rested, running my own business.");
  await expect(list.first()).toContainText("Good");
  await page.reload();
  await expect(list).toHaveCount(1);
  await list.first().getByRole("button", { name: "Delete" }).click();
  await list.first().getByRole("button", { name: "Delete" }).click();
  await expect(page.getByText("Nothing yet.")).toBeVisible();
});
