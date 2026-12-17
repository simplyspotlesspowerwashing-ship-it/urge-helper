import { expect, test } from "@playwright/test";
import { onboard, runIntro, runProgramDay, u } from "./helpers";

// Screenshots of program days, for review. Skipped unless SHOTS is set.
test.skip(!process.env.SHOTS, "set SHOTS=dir to capture");

test("day shots", async ({ page }) => {
  test.setTimeout(180_000);
  const dir = process.env.SHOTS!;
  const shot = async (n: string) => {
    await page.waitForTimeout(1000);
    await page.screenshot({ path: `${dir}/${n}.png` });
  };
  await onboard(page);
  await page.goto(u("/app/settings?tester=1"));
  await page.locator("summary", { hasText: "Program" }).click();
  await expect(page.getByRole("switch", { name: /Tester mode/ })).toBeChecked();
  await page.goto(u("/app/course"));
  await shot("00-path");
  await page.goto(u("/app/session"));
  await shot("01-intro");
  await page.locator('button[aria-pressed="false"]').first().click().catch(() => {});
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await page.locator('button[aria-pressed="false"]').first().click();
  await shot("01b-intro-flip");
  await page.goto(u("/app/session"));
  await runIntro(page);
  await shot("01c-intro-end");
  await page.getByRole("button", { name: "Start Day 1" }).click();
  const next = page.getByRole("button", { name: "Next", exact: true });
  await shot("02-truefalse");
  await page.getByRole("button", { name: "True", exact: true }).first().click();
  await page.getByRole("button", { name: "False", exact: true }).first().click();
  await page.getByRole("button", { name: "True", exact: true }).first().click();
  await shot("03-truefalse-answered");
  await next.click();
  await next.click();
  await shot("04-stat");
  await next.click();
  await next.click();
  await shot("05-keyline");
  await next.click();
  await page.getByRole("button", { name: "Quick question" }).click();
  await page.getByRole("radio", { name: /Behavior changes/ }).click();
  await shot("06-check");
  await page.getByRole("button", { name: "To the exercise" }).click();
  await page.getByLabel("Your answer").fill("Tired of losing my evenings to it.");
  await page.getByRole("button", { name: "Save and continue" }).click();
  await shot("07-mission");
  await page.getByRole("button", { name: "Got it" }).click();
  await page.getByRole("button", { name: "Skip" }).click();
  await page.getByRole("radio", { name: "Useful" }).click();
  await shot("08-end");

  // Day 2: the mission follow-up, a guess-first card, and flip cards.
  await page.goto(u("/app/session"));
  // The follow-up only asks about an earlier day's mission, so it doesn't appear in a same-day tester run.
  if (await page.getByText("Did you do it?").isVisible()) {
    await shot("09-followup");
    await page.getByRole("button", { name: "Yes", exact: true }).click();
    await page.locator("[data-followup] button[aria-pressed]").first().click();
    await page.getByRole("button", { name: "Today’s lesson" }).click();
  }
  await shot("11-predict");
  await page.getByRole("radio").nth(1).click();
  await shot("12-predict-answered");
  await next.click();
  await next.click();
  await next.click();
  await page.locator('button[aria-pressed="false"]').first().click();
  await shot("13-flip");
  await page.goto(u("/app/course"));
  for (let d = 2; d <= 6; d++) {
    await page.goto(u("/app/session"));
    await runProgramDay(page);
  }
  await page.goto(u("/app/course"));
  await shot("14-path-week1");
  await page.goto(u("/app/session"));
  await runProgramDay(page);
  await shot("15-day7-end");
  await page.getByRole("button", { name: "Open your weekly chest" }).click();
  await page.waitForTimeout(1500);
  await shot("16-chest-open");
  await page.goto(u("/app/me"));
  await shot("17-me");
});
