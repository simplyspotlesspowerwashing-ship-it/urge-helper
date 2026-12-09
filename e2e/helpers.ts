import { expect, type Page } from "@playwright/test";

/** Prefixes the path the site is served under ("/urge-helper" when testing the Pages build). */
export const u = (path: string) => (process.env.E2E_BASE ?? "") + path;

/** Age gate and the full intake, choosing low-distress answers. Ends on Today. */
export async function onboard(page: Page, opts: { reasons?: string } = {}) {
  await page.goto(u("/start"));
  await page.getByLabel("Year you were born").selectOption({ index: 30 });
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page).toHaveURL(/\/onboarding/);
  await page.getByRole("button", { name: "Start" }).click();
  for (let q = 0; q < 6; q++) await page.getByRole("radio", { name: "Sometimes" }).click();
  for (let q = 0; q < 4; q++) await page.getByRole("radiogroup").getByRole("radio").nth(1).click();
  await page.getByRole("radio", { name: /3\s+Somewhat/ }).click();
  await page.getByRole("radio", { name: /2\s+A little/ }).click();
  await page.getByRole("radio", { name: "Quit entirely" }).click();
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByRole("button", { name: "Late night" }).click();
  await page.getByRole("button", { name: "Bedroom" }).click();
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByLabel("Reason 1").fill(opts.reasons ?? "I want to sleep before midnight");
  await page.getByRole("radio", { name: "Health" }).click();
  await page.getByRole("button", { name: "See my plan" }).click();
  await page.getByRole("button", { name: "This looks right" }).click();
  await page.getByRole("button", { name: "Continue" }).click(); // discreet
  await page.getByRole("button", { name: /I'll do it later|Continue/ }).click(); // install
  await page.getByRole("button", { name: "No, thanks" }).click();
  await expect(page).toHaveURL(/\/today/);
  await expect(page.getByText("Your plan is ready.")).toBeVisible();
}
