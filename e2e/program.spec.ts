import { expect, test } from "@playwright/test";
import { onboard, playLessonCards, runIntro, runProgramDay, u } from "./helpers";

test("tester mode: all 14 days of Unit 1 run, two 7-day weeks with a chest each; start over returns to Day 1", async ({ page }) => {
  test.setTimeout(240_000);
  await onboard(page);
  await page.goto(u("/settings?tester=1"));
  await page.locator("summary", { hasText: "Program" }).click();
  await expect(page.getByRole("switch", { name: /Tester mode/ })).toBeChecked();
  await page.goto(u("/course"));
  await expect(page.getByText("Week 1 · Days 1–7")).toBeVisible();
  await expect(page.getByText("Week 2 · Days 8–14")).toBeAttached();

  await page.goto(u("/session"));
  await runIntro(page);
  let light = 0;
  for (let day = 1; day <= 14; day++) {
    await page.goto(u("/session"));
    await runProgramDay(page, { followUp: day % 2 ? "Not yet" : "Yes" });
    await expect(page.getByText(`Day ${day} done.`)).toBeVisible();
    if (day < 14) await expect(page.getByText(`Tomorrow · Day ${day + 1}`)).toBeVisible();
    const chest = page.getByRole("button", { name: "Open your weekly chest" });
    if (day % 7 === 0) {
      await chest.click();
      await expect(page.getByText(/\+\d+ light/)).toBeVisible();
      if (day === 7) await expect(page.getByText("Streak shield")).toBeVisible();
    } else {
      await expect(chest).toHaveCount(0);
    }
    // Light only goes up.
    const total = Number(await page.locator("p", { hasText: /^Total$/ }).locator("+ p").textContent());
    expect(total).toBeGreaterThan(light);
    light = total;
  }
  await expect(page.getByText(/Unit complete/)).toBeVisible();
  await expect(page.getByText("Next stop")).toBeVisible();

  // Start over from Day 1.
  await page.goto(u("/settings"));
  await page.locator("summary", { hasText: "Program" }).click();
  await page.getByRole("button", { name: "Start the program over from Day 1" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Start over" }).click();
  await expect(page.getByText("The program is back at Day 1.")).toBeVisible();
  await page.goto(u("/session"));
  await expect(page.getByRole("heading", { name: "Start here" })).toBeVisible();
  // Light and shields are kept.
  await page.goto(u("/me"));
  // (The last chest's light can land after the total was read, so compare, not match.)
  const kept = Number(await page.locator("dt", { hasText: /^Light$/ }).locator("+ dd").first().textContent());
  expect(kept).toBeGreaterThanOrEqual(light);
});

test("tester mode opens every level; a level other than the next one is a preview and saves nothing", async ({ page }) => {
  await onboard(page);
  await page.goto(u("/settings?tester=1"));
  await page.locator("summary", { hasText: "Program" }).click();
  await expect(page.getByRole("switch", { name: /Tester mode/ })).toBeChecked();
  await page.goto(u("/course"));
  const day9 = page.getByRole("link", { name: /Open in tester mode/ }).nth(8);
  await day9.click();
  await expect(page.getByText(/^Day 9 · Week 2/)).toBeVisible();
  await runProgramDay(page);
  await expect(page.getByText("Day 9 previewed.")).toBeVisible();
  await expect(page.getByText(/Nothing was saved/)).toBeVisible();
  // The real next level is still the introduction.
  await page.goto(u("/session"));
  await expect(page.getByRole("heading", { name: "Start here" })).toBeVisible();
});

test("Save and leave keeps your place for the rest of the day", async ({ page }) => {
  await onboard(page);
  await page.goto(u("/session"));
  await playLessonCards(page);
  await expect(page.getByRole("heading", { name: "What earns light?" })).toBeVisible();
  await page.getByRole("link", { name: "Save and leave" }).click();
  await page.goto(u("/session"));
  await expect(page.getByRole("heading", { name: "What earns light?" })).toBeVisible();
  await expect(page.getByLabel(/light earned this session/)).not.toHaveAccessibleName("0 light earned this session");
});
