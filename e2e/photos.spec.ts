import { expect, test } from "@playwright/test";
import { onboard, rateUrge, skipTo, u } from "./helpers";

// Calm exercises sit on the public-domain photo set; other steps stay plain.
test("photos: Breathe, the Urge tool's what-matters step, and calm practices", async ({ page }) => {
  await page.goto(u("/app/breathe"));
  const backdrop = page.locator("[data-photo-backdrop]");
  await expect(backdrop).toHaveCount(1);
  await expect(backdrop.locator("img")).toHaveJSProperty("complete", true);

  await page.goto(u("/app/urge"));
  await expect(page.getByText("How bad is it right now?")).toBeVisible();
  await expect(backdrop).toHaveCount(0);
  await rateUrge(page, 8);
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(backdrop).toHaveCount(0);
  await skipTo(page, "meaning");
  await expect(backdrop).toHaveCount(0);
  await page.getByRole("button", { name: "Who I want to be" }).click();
  await page.getByRole("button", { name: "Start" }).click();
  await expect(backdrop).toHaveCount(1);

  await onboard(page);
  await page.goto(u("/app/explore/practice?id=boxBreathing"));
  await page.getByRole("button", { name: "Start practice" }).click();
  await expect(page.locator("[data-photo-band]").filter({ visible: true })).toHaveAttribute("data-photo-band", /\w+/);
  await page.goto(u("/app/explore/practice?id=move"));
  await page.getByRole("button", { name: "Start practice" }).click();
  await expect(page.getByText("Stand up. Leave the room.").filter({ visible: true })).toBeVisible();
  await expect(page.locator("[data-photo-band]").filter({ visible: true })).toHaveCount(0);
});
