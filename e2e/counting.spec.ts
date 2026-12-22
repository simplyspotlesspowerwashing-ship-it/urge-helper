import { expect, test } from "@playwright/test";
import { u } from "./helpers";

test("?count=off stops counting this browser, says so, and ?count=on undoes it", async ({ page }) => {
  await page.goto(u("/?count=off"));
  await expect(page.locator("[data-count-switch]")).toHaveText("Visits from this browser won’t be counted.");
  expect(await page.evaluate(() => localStorage.getItem("umami.disabled"))).toBe("1");
  // It stays off on later visits, with no note.
  await page.goto(u("/science"));
  await expect(page.locator("[data-count-switch]")).toHaveCount(0);
  expect(await page.evaluate(() => localStorage.getItem("umami.disabled"))).toBe("1");
  await page.goto(u("/?count=on"));
  await expect(page.locator("[data-count-switch]")).toHaveText("Visits from this browser are counted again.");
  expect(await page.evaluate(() => localStorage.getItem("umami.disabled"))).toBeNull();
});
