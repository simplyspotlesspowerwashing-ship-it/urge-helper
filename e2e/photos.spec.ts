import { expect, test } from "@playwright/test";
import { onboard, u } from "./helpers";

// Calm exercises sit on the public-domain photo set; other steps stay plain.
test("photos: Breathe, the Urge tool's picture step and win, and calm practices", async ({ page }) => {
  await page.goto(u("/breathe"));
  const backdrop = page.locator("[data-photo-backdrop]");
  await expect(backdrop).toHaveCount(1);
  await expect(backdrop.locator("img")).toHaveJSProperty("complete", true);

  await page.goto(u("/urge"));
  await expect(page.getByText("How strong is the urge right now?")).toBeVisible();
  await expect(backdrop).toHaveCount(0);
  await page.getByRole("radio", { name: "8" }).click();
  await page.getByRole("button", { name: "Yes, I can move" }).click();
  for (let i = 0; i < 4; i++) await page.getByRole("button", { name: /^(Next round|Done)$/ }).click();
  await expect(page.locator('[data-step="picture"]')).toBeVisible();
  await expect(backdrop).toHaveCount(1);
  await page.locator('[data-step="picture"]').getByRole("button", { name: "Next" }).click();
  await page.getByRole("radio", { name: "3" }).click();
  await expect(page.getByText("You rode it out.")).toBeVisible();
  await expect(backdrop).toHaveCount(1);

  await onboard(page);
  await page.goto(u("/explore/practice?id=boxBreathing"));
  await page.getByRole("button", { name: "Start practice" }).click();
  await expect(page.locator("[data-photo-band]").filter({ visible: true })).toHaveAttribute("data-photo-band", /\w+/);
  await page.goto(u("/explore/practice?id=move"));
  await page.getByRole("button", { name: "Start practice" }).click();
  await expect(page.getByText("Stand up. Leave the room.").filter({ visible: true })).toBeVisible();
  await expect(page.locator("[data-photo-band]").filter({ visible: true })).toHaveCount(0);
});
