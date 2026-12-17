import { test } from "@playwright/test";
import { onboard, u } from "./helpers";

// Generates the landing page's phone screenshot. Run with: SCREENS=1 npx playwright test screens
test.skip(!process.env.SCREENS, "Only when regenerating screenshots");

test("today screenshot", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  // Shown as the installed app, without the browser-version notice.
  await page.addInitScript(() => Object.defineProperty(navigator, "standalone", { get: () => true }));
  await onboard(page);
  await page.goto(u("/app/course"));
  await page.waitForTimeout(800);
  await page.screenshot({ path: "public/screens/today.png" });
});
