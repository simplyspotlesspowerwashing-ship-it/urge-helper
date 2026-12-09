import { test } from "@playwright/test";
import { onboard, u } from "./helpers";

// Real app screens for the landing page. Run with: SHOTS=/path/to/dir npx playwright test landing-shots
// then convert to public/landing/*.webp (780px wide). Milo is hidden: the landing page shows the product, not the mascot.
const dir = process.env.SHOTS;
test.skip(!dir, "Only when refreshing the landing screenshots");

test("landing shots", async ({ browser, page }) => {
  test.setTimeout(100_000);
  await page.setViewportSize({ width: 390, height: 780 });
  const hide = () => page.addStyleTag({ content: 'svg[viewBox="0 0 120 120"]{visibility:hidden!important} *{animation:none!important;transition:none!important}' });
  const shot = async (name: string) => {
    await hide();
    await page.waitForTimeout(500);
    await page.screenshot({ path: `${dir}/${name}.png` });
  };
  await page.addInitScript(() => Object.defineProperty(navigator, "standalone", { get: () => true }));

  // 1. A question from the intake, in its own context so the real onboarding below starts fresh.
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 780 }, deviceScaleFactor: 2.625, isMobile: true, hasTouch: true, baseURL: "http://localhost:3100" });
    const q = await ctx.newPage();
    await q.goto(u("/onboarding"));
    await q.getByRole("button", { name: "Start" }).click();
    await q.addStyleTag({ content: '*{animation:none!important;transition:none!important}' });
    await q.waitForTimeout(500);
    await q.screenshot({ path: `${dir}/quiz.png` });
    await ctx.close();
  }

  await onboard(page);
  // 2. The path, scrolled to the first unit.
  await page.goto(u("/course"));
  await page.locator("[data-unit-banner]").first().waitFor();
  await page.evaluate(() => {
    const b = document.querySelector("[data-unit-banner]") as HTMLElement;
    scrollTo(0, b.getBoundingClientRect().top + scrollY - 16);
  });
  await shot("path");
  // 3. Morning check-in.
  await page.goto(u("/checkin/morning"));
  await shot("checkin");
  // 4. Urge: the rating step.
  await page.goto(u("/urge"));
  await page.getByRole("button", { name: "Start" }).click();
  await shot("urge-move");
  await page.getByRole("button", { name: "Skip" }).click();
  await shot("urge-rate");
  // 5. Progress.
  await page.goto(u("/progress"));
  await shot("progress");
});
