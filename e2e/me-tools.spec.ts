import { test, expect } from "@playwright/test";
import { onboard, u } from "./helpers";

test("Me: five quick actions in one row, no buddy", async ({ page }) => {
  await onboard(page);
  await page.goto(u("/app/me"));
  const grid = page.getByRole("navigation", { name: "Quick actions" });
  await expect(grid.getByRole("link")).toHaveText(["Breathe", "Journal", "My plan", "Progress", "Lessons"]);
  const tops = await grid.getByRole("link").evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().top)));
  expect(new Set(tops).size).toBe(1);
  await expect(page.getByText("Tide", { exact: true })).toHaveCount(0);
});

test("Breathe goes straight into box breathing, then logs it", async ({ page }) => {
  await onboard(page);
  await page.clock.install();
  await page.goto(u("/app/me"));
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
  await page.goto(u("/app/tools"));
  await expect(page.getByText("1 practice").first()).toBeVisible();
});

test("Journal: write with a prompt and mood, see it listed, delete it", async ({ page }) => {
  await onboard(page);
  await page.goto(u("/app/me"));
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
