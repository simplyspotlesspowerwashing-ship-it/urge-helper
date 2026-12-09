import { test } from "@playwright/test";
import { onboard, u } from "./helpers";

// Screenshots of one program day, for review. Skipped unless SHOTS is set.
test.skip(!process.env.SHOTS, "set SHOTS=dir to capture");

test("day shots", async ({ page }) => {
  const dir = process.env.SHOTS!;
  const shot = async (n: string) => {
    await page.waitForTimeout(700);
    await page.screenshot({ path: `${dir}/${n}.png` });
  };
  await onboard(page);
  await page.goto(u("/course"));
  await shot("0-path");
  await page.goto(u("/session"));
  await shot("1-card1");
  for (let i = 0; i < 4; i++) await page.getByRole("button", { name: "Next", exact: true }).click();
  await shot("2-card5");
  for (let i = 0; i < 2; i++) await page.getByRole("button", { name: "Next", exact: true }).click();
  await page.getByRole("button", { name: "Quick question" }).click();
  await page.getByRole("radio", { name: /Behavior changes/ }).click();
  await shot("3-check");
  await page.getByRole("button", { name: "To the exercise" }).click();
  await page.getByLabel("Your answer").fill("Tired of losing my evenings to it.");
  await shot("4-exercise");
  await page.getByRole("button", { name: "Save and continue" }).click();
  await shot("5-mission");
  await page.getByRole("button", { name: "Got it" }).click();
  await page.getByRole("button", { name: "Skip" }).click();
  await page.getByRole("radio", { name: "Useful" }).click();
  await shot("6-end");
  await page.goto(u("/me"));
  await shot("7-me");
});
