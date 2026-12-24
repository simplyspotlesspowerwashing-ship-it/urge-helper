import { expect, test } from "@playwright/test";
import { onboard, u } from "./helpers";

const at = (day: number, h: number) => new Date(2026, 11, day, h, 0);

async function hardEvening(page: import("@playwright/test").Page, situation: string) {
  await page.goto(u("/app/checkin/evening"));
  await page.getByRole("radio", { name: "No", exact: true }).click();
  await page.getByRole("radio", { name: "Low", exact: true }).click();
  await page.getByRole("radio", { name: "1 or 2" }).click();
  await page.getByRole("radio", { name: "8", exact: true }).click();
  await page.getByRole("button", { name: "Late night", exact: true }).click();
  await page.getByRole("button", { name: /^(Skip|Continue)$/ }).click();
  await page.getByLabel("What was happening").fill(situation);
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByLabel("The thought").fill("Just once won't matter");
  await page.getByRole("button", { name: "Continue" }).click();
  const done = page.getByRole("button", { name: "Done" });
  for (let i = 0; i < 12 && !(await done.isVisible()); i++) {
    await page
      .getByRole("button", { name: /^(Skip|Continue|Save)$/ })
      .click({ timeout: 3000 })
      .catch(() => {});
  }
  await page.getByRole("button", { name: "Done" }).click();
}

test("worksheets: plan and rate an activity, a thinking-traps record from a check-in thought, toughest moments, month needs 7 days", async ({ page }) => {
  test.setTimeout(120_000);
  await page.clock.setFixedTime(at(20, 21));
  await onboard(page);
  await hardEvening(page, "Midnight, in bed with my phone");

  // Reached from Me.
  await page.goto(u("/app/me"));
  await page.locator("[data-work-links]").getByRole("link", { name: "Worksheets" }).click();
  await expect(page.locator("[data-worksheets]")).toContainText("1 hard days in the last 60");

  // Activity planner: plan for tomorrow, then rate it the day after.
  await page.goto(u("/app/worksheets?w=activity"));
  await page.getByRole("radio", { name: "Time outside" }).click();
  await page.getByRole("radio", { name: "3", exact: true }).click();
  await page.getByRole("button", { name: "Add to my plan" }).click();
  await expect(page.locator("[data-activity-ahead]")).toContainText("Time outside");
  await page.clock.setFixedTime(at(22, 21));
  await page.reload();
  const rate = page.locator("[data-activity-rate]");
  await rate.getByRole("radio", { name: "Yes" }).click();
  await rate.getByRole("radio", { name: "7", exact: true }).click();
  await rate.getByRole("button", { name: "Save" }).click();
  await expect(rate).toHaveCount(0);

  // Thinking traps: start from the thought written in the evening check-in.
  await page.goto(u("/app/worksheets?w=traps"));
  const ws = page.locator('[data-worksheet="traps"]');
  await ws.getByRole("radio", { name: "Just once won't matter" }).click();
  await expect(ws.getByLabel("The thought, in its own words")).toHaveValue("Just once won't matter");
  await ws.getByLabel("How much you believed it then (0–100)").fill("80");
  await ws.getByRole("button", { name: "Continue" }).click();
  await ws.getByRole("button", { name: "Permission-giving", exact: true }).click();
  await ws.getByRole("button", { name: "Continue" }).click();
  await ws.getByLabel("What doesn't fit? What does it leave out?").fill("It's never once, and I feel worse at 7 AM");
  await ws.getByRole("button", { name: "Continue" }).click();
  await ws.getByLabel("Balanced thought").fill("It feels like once, but it usually costs me the night and the morning");
  await ws.getByLabel("How much you believe the first thought now (0–100)").fill("30");
  await ws.getByRole("button", { name: "Save" }).click();
  await expect(page.locator("[data-traps-result]")).toContainText("Belief went from 80 to 30");
  await page.reload();
  await expect(page.locator("[data-traps-past]")).toContainText("Permission-giving · belief 80 → 30");

  // Toughest moments: the hard evening, with its chain, and a note saved.
  await page.goto(u("/app/worksheets?w=toughest"));
  const t = page.locator("[data-toughest] li").first();
  await expect(t).toContainText("urge 8/10");
  await expect(t).toContainText("Midnight, in bed with my phone");
  await t.getByRole("textbox").fill("Phone in the kitchen at 11");
  await t.getByRole("button", { name: "Save" }).click();
  await expect(t.getByRole("button", { name: "Saved" })).toBeVisible();

  // Monthly review waits for 7 evenings.
  await page.goto(u("/app/worksheets?w=month"));
  await expect(page.locator("[data-month-early]")).toContainText("1 of the last 30 days logged");
});

test("a worksheet sits inside the lesson: plan something good on Unit 3 Day 5; saving moves the lesson on, and a preview keeps nothing", async ({ page }) => {
  test.setTimeout(90_000);
  await onboard(page);
  await page.goto(u("/app/settings?tester=1"));
  await page.locator("summary", { hasText: "Program" }).click();
  await expect(page.getByRole("switch", { name: /Tester mode/ })).toBeChecked();
  await page.goto(u("/app/session?unit=m3-s5"));
  const today = page.getByRole("button", { name: "Today’s lesson" });
  await expect(today.or(page.locator("article h1"))).toBeVisible();
  if (await today.isVisible()) {
    await page.locator("[data-followup] button[aria-pressed]").first().click();
    await today.click();
  }
  const card = page.locator("[data-card]:not([hidden])");
  const next = page.getByRole("button", { name: "Next", exact: true });
  for (let i = 0; i < 25 && !(await card.locator("[data-lesson-worksheet]").count()); i++) {
    const guess = card.getByRole("radio");
    if ((await guess.count()) && !(await guess.first().isDisabled())) await guess.first().click();
    const tf = card.getByRole("button", { name: "True", exact: true });
    while (await tf.count()) await tf.first().click();
    const flips = card.locator('button[aria-pressed="false"]');
    while (await flips.count()) await flips.first().click();
    const scene = card.locator('button[aria-expanded="false"]');
    if (await scene.count()) await scene.first().click();
    const sort = card.locator("[data-sort-group]").first();
    while (await sort.count()) await sort.click();
    const think = card.getByRole("button", { name: "Save my answer" });
    if (await think.count()) {
      await card.locator("textarea").fill("A walk after dinner, most days.");
      await think.click();
    }
    const skipTry = card.getByRole("button", { name: "Skip", exact: true });
    if (await skipTry.count()) await skipTry.click();
    await next.click();
  }
  const ws = card.locator('[data-lesson-worksheet="activity"]');
  await expect(ws).toContainText("Plan something good");
  await expect(ws).toContainText("Preview: nothing you enter here is saved.");
  const onward = page.getByRole("button", { name: /^(Next|Quick question)$/ });
  await expect(onward).toBeDisabled();
  await ws.getByRole("radio", { name: "Cooking" }).click();
  await ws.getByRole("radio", { name: "6", exact: true }).click();
  await ws.getByRole("button", { name: "Add to my plan" }).click();
  await expect(onward).toBeEnabled();
  await page.goto(u("/app/worksheets?w=activity"));
  await expect(page.getByRole("button", { name: "Add to my plan" })).toBeVisible();
  await expect(page.locator("[data-activity-ahead]")).toHaveCount(0);
});

test("charts open full screen with every point labelled, and close again", async ({ page }) => {
  await page.clock.setFixedTime(at(20, 21));
  await onboard(page);
  await hardEvening(page, "Late, in bed");
  await page.goto(u("/app/progress"));
  await page.getByRole("button", { name: "Open Your diary: mood and urges full screen" }).click();
  const full = page.locator("[data-chart-full]");
  await expect(full).toBeVisible();
  await expect(full.locator('svg[data-diary="full"] text', { hasText: /^8$/ })).toHaveCount(1);
  await expect(full.getByRole("table")).toContainText("Low");
  await full.getByRole("button", { name: "Close" }).click();
  await expect(full).toHaveCount(0);
});
