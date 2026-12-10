import { expect, test } from "@playwright/test";
import { onboard, u } from "./helpers";

const loaded = (page: import("@playwright/test").Page) =>
  expect.poll(() => page.locator("[data-art] img").first().evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth)).toBeGreaterThan(0);

test("scene paintings load on the session and check-ins, and every scene file is served", async ({ page }) => {
  await onboard(page);
  for (const path of ["/session", "/checkin/morning", "/checkin/evening"]) {
    await page.goto(u(path));
    await loaded(page);
  }
  const names = [1, 2, 3, 4, 5, 6].map((n) => `module-${n}`).concat([7, 30, 90, 180, 365].map((n) => `milestone-${n}`), ["checkin-morning", "checkin-evening"]);
  for (const n of names) expect((await page.request.get(u(`/art/${n}.webp`))).status(), n).toBe(200);
});
