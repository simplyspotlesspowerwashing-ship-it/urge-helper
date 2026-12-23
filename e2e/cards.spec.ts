import { expect, test, type Page } from "@playwright/test";
import { onboard, u } from "./helpers";

const card = (page: Page) => page.locator("[data-card]:not([hidden])");
const next = (page: Page) => page.getByRole("button", { name: "Next", exact: true });
const shots = process.env.CARD_SHOTS;

/** Opens a program day in tester mode and moves forward until the card with this eyebrow shows. */
async function openCard(page: Page, unit: string, eyebrow: string) {
  await page.goto(u(`/app/session?unit=${unit}`));
  const today = page.getByRole("button", { name: "Today’s lesson" });
  await expect(today.or(page.locator("article h1"))).toBeVisible();
  if (await today.isVisible()) {
    await page.locator("[data-followup] button[aria-pressed]").first().click();
    await today.click();
  }
  for (let i = 0; i < 8; i++) {
    if (await card(page).getByText(eyebrow, { exact: true }).count()) return;
    const c = card(page);
    const guess = c.getByRole("radio");
    if ((await guess.count()) && !(await guess.first().isDisabled())) await guess.first().click();
    const tf = c.getByRole("button", { name: "True", exact: true });
    while (await tf.count()) await tf.first().click();
    const flips = c.locator('button[aria-pressed="false"]');
    while (await flips.count()) await flips.first().click();
    const scene = c.locator('button[aria-expanded="false"]');
    if (await scene.count()) await scene.first().click();
    const sort = c.locator("[data-sort-group]").first();
    while (await sort.count()) await sort.click();
    const think = c.getByRole("button", { name: "Save my answer" });
    if (await think.count()) {
      await c.locator("textarea").fill("Late at night in bed with my phone after a long day.");
      await think.click();
    }
    const skip = c.getByRole("button", { name: "Skip", exact: true });
    if (await skip.count()) await skip.click();
    const watch = c.locator("[data-watch]");
    if ((await watch.count()) && !(await c.locator("[data-watch-done]").count())) {
      // A tester preview can jump to the last scene; the video then finishes on its own.
      await watch.getByRole("button", { name: /^Scene \d+$/ }).last().click();
      await expect(c.locator("[data-watch-done]")).toBeVisible({ timeout: 20_000 });
    }
    await next(page).click();
  }
  throw new Error(`no "${eyebrow}" card in ${unit}`);
}

test.beforeEach(async ({ page }) => {
  await onboard(page, { reasons: "I want my mornings back" });
  await page.goto(u("/app/settings?tester=1"));
  await page.locator("summary", { hasText: "Program" }).click();
  await expect(page.getByRole("switch", { name: /Tester mode/ })).toBeChecked();
});

test("a live try: the timer runs, taps are counted, and the count shows in the debrief", async ({ page }) => {
  test.setTimeout(90_000);
  await openCard(page, "m5-s2", "Try it now");
  await expect(card(page).getByText("The white bear, live")).toBeVisible();
  await expect(next(page)).toBeDisabled();
  if (shots) await page.screenshot({ path: `${shots}/try-ready.png` });
  await card(page).getByRole("button", { name: /Start · 30 seconds/ }).click();
  const tap = card(page).getByRole("button", { name: /There it is/ });
  for (let i = 0; i < 3; i++) await tap.click();
  await expect(tap).toContainText("3");
  if (shots) await page.screenshot({ path: `${shots}/try-running.png` });
  await expect(card(page).getByText("It showed up 3 times.", { exact: false })).toBeVisible({ timeout: 40_000 });
  await expect(next(page)).toBeEnabled();
  if (shots) await page.screenshot({ path: `${shots}/try-done.png` });
});

test("a sort: one at a time with a reason each, then the full list; right answers earn light", async ({ page }) => {
  await openCard(page, "m2-s2", "Sort them");
  await expect(card(page).getByText("1 of 5")).toBeVisible();
  if (shots) await page.screenshot({ path: `${shots}/sort-start.png` });
  await card(page).getByRole("button", { name: "Outside", exact: true }).click();
  await expect(card(page).getByText(/Yes\. Outside: a situation/)).toBeVisible();
  await card(page).getByRole("button", { name: "Outside", exact: true }).click();
  await expect(card(page).getByText(/That one's inside\./)).toBeVisible();
  if (shots) await page.screenshot({ path: `${shots}/sort-wrong.png` });
  await expect(next(page)).toBeDisabled();
  for (let i = 0; i < 3; i++) await card(page).getByRole("button", { name: "Inside", exact: true }).click();
  await expect(card(page).getByText(/You said outside\./)).toBeVisible();
  await expect(next(page)).toBeEnabled();
  if (shots) await page.screenshot({ path: `${shots}/sort-done.png`, fullPage: true });
});

test("your own answers come back in later lessons, and a skipped exercise gets a fallback", async ({ page }) => {
  await openCard(page, "m1-s7", "From your own answers");
  await expect(card(page).getByText("I want my mornings back")).toBeVisible();
  if (shots) await page.screenshot({ path: `${shots}/yours.png` });
  // A written answer that was never given (Day 6 skipped in tester mode): the card still reads well.
  await openCard(page, "m1-s9", "Make it yours");
  await expect(card(page).getByText(/Think back to the cost of the habit/)).toBeVisible();
});

test("a scene: every path opens, none is marked wrong", async ({ page }) => {
  await openCard(page, "m5-s3", "Your move");
  await expect(next(page)).toBeDisabled();
  const opts = card(page).locator('button[aria-expanded="false"]');
  await expect(opts).toHaveCount(3);
  while (await opts.count()) await opts.first().click();
  await expect(card(page).locator('button[aria-expanded="true"]')).toHaveCount(3);
  await expect(card(page).getByText(/The next hour is still mine/)).toBeVisible();
  await expect(card(page).getByText("Tap the others to see where they lead.")).toHaveCount(0);
  await expect(next(page)).toBeEnabled();
  if (shots) await page.screenshot({ path: `${shots}/scene.png`, fullPage: true });
});

test("think it through: a written answer, then another way to look at it; a preview keeps nothing", async ({ page }) => {
  await openCard(page, "m1-s4", "Think it through");
  const save = card(page).getByRole("button", { name: "Save my answer" });
  await expect(save).toBeDisabled();
  await expect(next(page)).toBeDisabled();
  await card(page).locator("textarea").fill("Lying down after a long call, the house quiet, phone on the pillow.");
  if (shots) await page.screenshot({ path: `${shots}/think-writing.png` });
  await save.click();
  await expect(card(page).getByText("Another way to look at it")).toBeVisible();
  // A reply to what they wrote, quoting their own words, and how the made-up companions answered.
  await expect(card(page).locator("[data-reply]")).toContainText("the device is part of the chain");
  const comp = card(page).locator("[data-companions]");
  await expect(comp).toContainText("Made-up people");
  await comp.getByRole("tab", { name: "Jordan" }).click();
  await expect(comp).toContainText("Late 30s, in a relationship");
  await expect(next(page)).toBeEnabled();
  if (shots) await page.screenshot({ path: `${shots}/think-done.png`, fullPage: true });
});
