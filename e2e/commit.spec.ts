import { test, expect } from "@playwright/test";
import { onboard, u } from "./helpers";

test("Commitment: sign one from Me, see promised and done, then end it", async ({ page }) => {
  await onboard(page);
  await page.goto(u("/app/me"));
  await page.getByRole("link", { name: /Make a commitment/ }).click();
  await expect(page.getByRole("heading", { name: "Make a commitment" })).toBeVisible();

  const commit = page.getByRole("button", { name: "I commit" });
  await expect(commit).toBeDisabled(); // not signed yet
  await page.getByRole("radiogroup", { name: "Lessons each week" }).getByRole("radio", { name: "3 days" }).click();
  await page.getByRole("radiogroup", { name: "For how long" }).getByRole("radio", { name: "2 weeks" }).click();
  // The why is filled from onboarding's first reason.
  await expect(page.getByLabel("Why I'm doing this")).toHaveValue("I want to sleep before midnight");
  await page.getByLabel("If I slip, I'll…").fill("Log it and do a lesson the same day");
  await page.getByLabel("Sign with your name or initials").fill("J. R.");
  await commit.click();

  const signed = page.locator("[data-commit-signed]");
  await expect(signed).toContainText("Check in every evening");
  await expect(signed).toContainText("Do a lesson 3 days a week");
  await expect(signed).toContainText("Open the Urge tool before acting on an urge");
  await expect(signed).toContainText("J. R.");
  await expect(page.getByRole("main").getByText("Day 1 of 14")).toBeVisible();
  await expect(page.locator("[data-commit-weeks] li")).toHaveCount(2);
  await expect(page.locator("[data-week='1']")).toHaveAttribute("data-status", "On track");
  await expect(page.locator("[data-week='2']")).toHaveAttribute("data-status", "Not started");

  // Me shows it in place of the reason card.
  await page.goto(u("/app/me"));
  const card = page.locator("[data-commit-card]");
  await expect(card).toContainText("Day 1 of 14");
  await expect(card).toContainText("0/7 evenings");
  await expect(card).toContainText("0/3 lessons");

  // End it: back to the offer.
  await card.click();
  await page.getByRole("button", { name: "End it early" }).click();
  await page.getByRole("button", { name: "End it", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Make a commitment" })).toBeVisible();
});
