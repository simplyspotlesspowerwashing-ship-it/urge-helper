import { test, expect } from "@playwright/test";
import { onboard, u } from "./helpers";

test("check-in buddy: introduced as automated, nudges the morning check-in, reacts to it, renames, turns off", async ({ page }) => {
  await page.clock.install({ time: new Date("2026-12-14T09:00:00") });
  await onboard(page);
  await page.goto(u("/me"));

  // One-time introduction says plainly that it's automated.
  await expect(page.getByText("Meet Tide")).toBeVisible();
  await expect(page.getByText(/It.s automated/)).toBeVisible();
  await page.getByRole("button", { name: "Sounds good" }).click();

  // 9 am, nothing logged yet: the morning nudge, with its button.
  const card = page.locator("[data-buddy]");
  await expect(card).toHaveAttribute("data-buddy", "morningDue");
  await expect(card.getByText("Automated")).toBeVisible();
  await card.getByRole("button", { name: "What is this?" }).click();
  await expect(card.getByText(/nothing is sent anywhere/)).toBeVisible();
  await card.getByRole("link", { name: "Morning check-in" }).click();
  await expect(page).toHaveURL(/\/checkin\/morning/);

  // After the morning check-in, the line changes.
  await page.goto(u("/me"));
  await page.evaluate(async () => {
    // Log a morning check-in directly so this test doesn't depend on the check-in screen's steps.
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
  await page.reload();
  await expect(page.locator("[data-buddy]")).toHaveAttribute("data-buddy", "morningDone");

  // Rename in Settings.
  await page.goto(u("/settings#reminders"));
  await page.getByLabel("Buddy's name").fill("Kai");
  // The group summary reads from storage, so this waits for the save.
  await expect(page.getByText(/Buddy: Kai/)).toBeVisible();
  await page.goto(u("/me"));
  await expect(page.locator("[data-buddy]").getByText("Kai", { exact: true })).toBeVisible();

  // Turn off.
  await page.goto(u("/settings#reminders"));
  const sw = page.getByRole("switch", { name: "Check-in buddy" });
  await expect(sw).toHaveAttribute("aria-checked", "true");
  await sw.click();
  await expect(sw).toHaveAttribute("aria-checked", "false");
  await page.goto(u("/me"));
  await expect(page.getByRole("heading", { name: /Good (morning|afternoon|evening)/ })).toBeVisible();
  await expect(page.locator("[data-buddy]")).toHaveCount(0);
});

test("check-in buddy: 'No buddy, thanks' turns it off for good", async ({ page }) => {
  await onboard(page);
  await page.goto(u("/me"));
  await page.getByRole("button", { name: "No buddy, thanks" }).click();
  await expect(page.getByText("Meet Tide")).toHaveCount(0);
  await page.reload();
  await expect(page.getByRole("heading", { name: /Good (morning|afternoon|evening)/ })).toBeVisible();
  await expect(page.getByText("Meet Tide")).toHaveCount(0);
  await expect(page.locator("[data-buddy]")).toHaveCount(0);
});
