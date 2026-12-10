import { expect, test } from "@playwright/test";
import { onboard, u } from "./helpers";

test("coin tap with no setup opens the urge tool and stores nothing", async ({ page }) => {
  await page.goto(u("/t?c=AB12CD"));
  await expect(page).toHaveURL(/\/urge\/?\?src=coin/);
  await expect(page.getByText("Let’s ride it out.")).toBeVisible();
  await expect(page.getByRole("link", { name: "Check in instead" })).toHaveCount(0);
});

test("coin tap: morning opens the check-in, later taps open the urge tool and pair the coin", async ({ page }) => {
  await page.clock.setFixedTime(new Date(2026, 11, 10, 8, 30));
  await onboard(page);
  await page.goto(u("/t?c=AB12CD"));
  await expect(page).toHaveURL(/\/checkin\/morning\/?\?src=coin/);
  await page.getByRole("radio", { name: "Good", exact: true }).click();
  await page.getByRole("radio", { name: "6 to 8 hours" }).click();
  await page.getByRole("radio", { name: /A few risky moments/ }).click();
  await page.getByRole("button", { name: "Check in" }).click();
  await expect(page).toHaveURL(/\/me/, { timeout: 10_000 });
  // Morning done: the next tap opens the urge tool.
  await page.goto(u("/t?c=AB12CD"));
  await expect(page).toHaveURL(/\/urge\/?\?src=coin/);
  const token = await page.evaluate(
    () =>
      new Promise((resolve) => {
        const req = indexedDB.open("helper");
        req.onsuccess = () => {
          const g = req.result.transaction("meta").objectStore("meta").get("token");
          g.onsuccess = () => resolve(g.result?.value ?? null);
        };
      }),
  );
  expect(token).toMatchObject({ code: "AB12CD", taps: 2 });
  // A malformed code is ignored but still opens the tool.
  await page.goto(u("/t?c=<bad>"));
  await expect(page).toHaveURL(/\/urge\/?\?src=coin/);
});

test("coin tap in the evening shows 'Check in instead' while the morning check-in is open", async ({ page }) => {
  await page.clock.setFixedTime(new Date(2026, 11, 10, 21, 0));
  await onboard(page);
  await page.goto(u("/t?c=AB12CD"));
  await expect(page).toHaveURL(/\/urge\/?\?src=coin/);
  await expect(page.getByRole("link", { name: "Check in instead" })).toBeVisible();
});

test("Settings links back to the home page, and the home page doesn't promise no ads or no sign-up", async ({ page }) => {
  await onboard(page);
  await page.goto(u("/settings"));
  await page.getByRole("link", { name: "Go to the home page" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  const body = await page.locator("body").innerText();
  expect(body).not.toMatch(/no ads|no sign-up|no account/i);
});

test("landing: the hero's button starts onboarding", async ({ page }) => {
  await page.goto(u("/"));
  await page.locator("[data-hero-cta]").getByRole("link", { name: "Get started" }).click();
  await expect(page).toHaveURL(/\/onboarding\/?$/);
  await expect(page.getByRole("button", { name: "Start" })).toBeVisible();
});

test("landing: How it works shows one step at a time", async ({ page }) => {
  await page.goto(u("/"));
  const how = page.locator("[data-how]");
  await how.scrollIntoViewIfNeeded();
  await how.getByRole("button", { name: "Step 1: Answer a few questions" }).click();
  await expect(how.getByRole("heading", { level: 3 })).toHaveCount(1);
  await expect(how.getByRole("heading", { level: 3 })).toHaveText("Answer a few questions");
  await how.getByRole("button", { name: "Next" }).click();
  await expect(how.getByRole("heading", { level: 3 })).toHaveText("One session a day");
  await how.getByRole("button", { name: "Back" }).click();
  await how.getByRole("button", { name: "Back" }).click();
  await expect(how.getByRole("heading", { level: 3 })).toHaveText("Tap Urge when it hits");
  await expect(how.getByRole("button", { name: /^Step 4/ })).toHaveAttribute("aria-current", "step");
});
