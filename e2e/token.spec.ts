import { expect, test } from "@playwright/test";
import { holdButton, onboard, rateUrge, u } from "./helpers";

test("coin tap with no setup opens the urge tool and stores nothing", async ({ page }) => {
  await page.goto(u("/app/t?c=AB12CD"));
  await expect(page).toHaveURL(/\/urge\/?\?src=coin/);
  await expect(page.getByText("How bad is it right now?")).toBeVisible();
  await expect(page.getByRole("link", { name: "Check in instead" })).toHaveCount(0);
});

test("coin tap: morning opens the check-in, later taps open the urge tool and pair the coin", async ({ page }) => {
  await page.clock.setFixedTime(new Date(2026, 11, 10, 8, 30));
  await onboard(page);
  await page.goto(u("/app/t?c=AB12CD"));
  await expect(page).toHaveURL(/\/checkin\/morning\/?\?src=coin/);
  await page.getByRole("radio", { name: "Good", exact: true }).click();
  await page.getByRole("radio", { name: "6 to 8 hours" }).click();
  await page.getByRole("button", { name: "Nothing stands out today" }).click();
  await page.getByRole("radio", { name: "3", exact: true }).click();
  await page.getByRole("button", { name: "Check in" }).click();
  await page.getByRole("button", { name: "Done" }).click();
  await expect(page).toHaveURL(/\/me/, { timeout: 10_000 });
  // Morning done: the next tap opens the urge tool.
  await page.goto(u("/app/t?c=AB12CD"));
  await expect(page).toHaveURL(/\/urge\/?\?src=coin/);
  const token = await page.evaluate(
    () =>
      new Promise((resolve) => {
        const req = indexedDB.open("helper");
        req.onsuccess = () => {
          const g = req.result.transaction("meta").objectStore("meta").get("token");
          g.onsuccess = () => resolve(g.result?.value ?? null);
        };
      }),
  );
  expect(token).toMatchObject({ code: "AB12CD", taps: 2 });
  // A malformed code is ignored but still opens the tool.
  await page.goto(u("/app/t?c=<bad>"));
  await expect(page).toHaveURL(/\/urge\/?\?src=coin/);
});

test("coin tap in the evening shows 'Check in instead' while the morning check-in is open", async ({ page }) => {
  await page.clock.setFixedTime(new Date(2026, 11, 10, 21, 0));
  await onboard(page);
  await page.goto(u("/app/t?c=AB12CD"));
  await expect(page).toHaveURL(/\/urge\/?\?src=coin/);
  await expect(page.getByRole("link", { name: "Check in instead" })).toBeVisible();
});

test("coin check-in side: whichever check-in is open now, then Me once it's done", async ({ page }) => {
  await page.clock.setFixedTime(new Date(2026, 11, 10, 8, 0));
  await onboard(page);
  await page.goto(u("/app/checkin"));
  await expect(page).toHaveURL(/\/app\/checkin\/morning\/?\?src=coin/);
  await page.getByRole("radio", { name: "Good", exact: true }).click();
  await page.getByRole("radio", { name: "6 to 8 hours" }).click();
  await page.getByRole("button", { name: "Nothing stands out today" }).click();
  await page.getByRole("radio", { name: "3", exact: true }).click();
  await page.getByRole("button", { name: "Check in" }).click();
  await page.getByRole("button", { name: "Done" }).click();
  await expect(page).toHaveURL(/\/app\/me/, { timeout: 10_000 });
  // Morning done: the same tap goes to Me until the afternoon one opens.
  await page.goto(u("/app/checkin"));
  await expect(page).toHaveURL(/\/app\/me/);
  await page.clock.setFixedTime(new Date(2026, 11, 10, 14, 0));
  await page.goto(u("/app/checkin"));
  await expect(page).toHaveURL(/\/app\/checkin\/afternoon\/?\?src=coin/);
  await page.clock.setFixedTime(new Date(2026, 11, 10, 19, 0));
  await page.goto(u("/app/checkin"));
  await expect(page).toHaveURL(/\/app\/checkin\/evening\/?\?src=coin/);
});

test("coin check-in side at night passes over a skipped morning check-in", async ({ page }) => {
  await page.clock.setFixedTime(new Date(2026, 11, 10, 22, 0));
  await onboard(page);
  await page.goto(u("/app/checkin"));
  await expect(page).toHaveURL(/\/app\/checkin\/evening\/?\?src=coin/);
});

test("coin check-in side with no setup goes to onboarding", async ({ page }) => {
  await page.goto(u("/app/checkin"));
  await expect(page).toHaveURL(/\/app\/onboarding/);
});

test("Settings links back to the home page, and the home page doesn't promise no ads or no sign-up", async ({ page }) => {
  await onboard(page);
  await page.goto(u("/app/settings"));
  await page.getByRole("link", { name: "Go to the home page" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  const body = await page.locator("body").innerText();
  expect(body).not.toMatch(/no ads|no sign-up|no account/i);
});

test("landing: the hero's button starts onboarding", async ({ page }) => {
  await page.goto(u("/"));
  await page.locator("[data-hero-cta]").getByRole("link", { name: "Get started" }).click();
  await expect(page).toHaveURL(/\/onboarding\/?$/);
  await expect(page.getByRole("heading", { name: "Are you having an urge right now?" })).toBeVisible();
});

test("onboarding asks about an urge first: yes goes to the Urge tool, then back to setup without asking again", async ({ page }) => {
  await page.goto(u("/app/onboarding"));
  await page.getByRole("button", { name: "Yes, right now" }).click();
  await expect(page).toHaveURL(/\/urge\/?$/);
  await page.clock.install();
  await rateUrge(page, 8);
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByRole("button", { name: "Close" }).click();
  await page.getByRole("button", { name: "I feel better now" }).click();
  await holdButton(page, "Hold 3 seconds to quit", 3000);
  await expect(page).toHaveURL(/\/onboarding/);
  await expect(page.getByText(/Whenever you.re ready/)).toBeVisible();
  await expect(page.getByRole("heading", { name: "Are you having an urge right now?" })).toHaveCount(0);
});

test("landing: Try it here runs 60 seconds of picturing 10 years ahead, then offers Get started", async ({ page }) => {
  await page.clock.install();
  await page.goto(u("/"));
  await page.locator("[data-hero-cta]").getByRole("link", { name: "Try it first" }).click();
  const tryIt = page.locator("[data-try], [data-try-reel]");
  await expect(tryIt.getByText(/urge surfing/i)).toHaveCount(0);
  await tryIt.getByRole("button", { name: "Start the 60 seconds" }).click();
  await expect(tryIt.getByText("It's 10 years from now. You wake up rested and glad it's today. Where are you?")).toBeVisible();
  // It takes the whole window: a photo reel over everything, page scroll locked.
  const reel = page.locator("[data-try-reel]");
  const box = await reel.boundingBox();
  const vp = page.viewportSize()!;
  expect(box).toMatchObject({ x: 0, y: 0, width: vp.width, height: vp.height });
  expect(await page.evaluate(() => document.body.style.overflow)).toBe("hidden");
  // Opens on the photo already on the section; after that a new photo every 10 s (prompts every
  // 12 s), in a shuffled order, never repeating within a run.
  const caption = reel.locator("p").filter({ hasText: / · National Park Service$/ });
  await expect(caption).toHaveText(/Northern lights, Glacier/);
  const seen = [await caption.textContent()];
  await page.clock.runFor(10_500);
  await expect(caption).not.toHaveText(/Northern lights/);
  await expect(tryIt.getByText("It's 10 years from now. You wake up rested and glad it's today. Where are you?")).toBeVisible();
  seen.push(await caption.textContent());
  await page.clock.runFor(5_000);
  await expect(tryIt.getByText("Someone you love is in the next room. Who is it? What are they doing?")).toBeVisible();
  for (let i = 0; i < 4; i++) {
    await page.clock.runFor(i === 0 ? 5_000 : 10_000);
    await expect(caption).not.toHaveText(seen.at(-1)!);
    seen.push(await caption.textContent());
  }
  expect(new Set(seen).size).toBe(6);
  await page.clock.runFor(10_000);
  await expect(tryIt.getByText("That’s you.")).toBeVisible();
  await expect(caption).toHaveText(seen[5]!);
  // Close returns to the page; Do it again would restart.
  await reel.getByRole("button", { name: "Close" }).click();
  await expect(reel).toHaveCount(0);
  expect(await page.evaluate(() => document.body.style.overflow)).toBe("");
  await tryIt.getByRole("button", { name: "Start the 60 seconds" }).click();
  await page.keyboard.press("Escape");
  await expect(reel).toHaveCount(0);
  await tryIt.getByRole("button", { name: "Start the 60 seconds" }).click();
  await page.clock.runFor(61_000);
  await tryIt.getByRole("link", { name: "Get started" }).click();
  await expect(page).toHaveURL(/\/onboarding\/?$/);
});
