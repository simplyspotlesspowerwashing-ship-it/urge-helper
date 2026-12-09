import { expect, test } from "@playwright/test";
import { onboard, runProgramDay, u } from "./helpers";

test("tester mode: all 14 days of Unit 1 run, two 7-day weeks with a chest each; start over returns to Day 1", async ({ page }) => {
  test.setTimeout(240_000);
  await onboard(page);
  await page.goto(u("/me?tester=1"));
  await page.locator("summary", { hasText: "Program" }).click();
  await expect(page.getByRole("switch", { name: /Tester mode/ })).toBeChecked();
  await page.goto(u("/course"));
  await expect(page.getByText("Week 1 · Days 1–7")).toBeVisible();
  await expect(page.getByText("Week 2 · Days 8–14")).toBeAttached();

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
  await page.goto(u("/me"));
  await page.locator("summary", { hasText: "Program" }).click();
  await page.getByRole("button", { name: "Start the program over from Day 1" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Start over" }).click();
  await expect(page.getByText("The program is back at Day 1.")).toBeVisible();
  await page.goto(u("/session"));
  await expect(page.getByRole("heading", { name: "How this works" })).toBeVisible();
  // Light and shields are kept.
  await page.goto(u("/me"));
  await expect(page.getByText(String(light), { exact: true }).first()).toBeVisible();
});
