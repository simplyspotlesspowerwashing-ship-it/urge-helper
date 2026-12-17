import { expect, test } from "@playwright/test";
import { onboard } from "./helpers";

const SHOTS = process.env.SHOTS;

test("Explore: one winding path of everything, with chips to show one kind at a time", async ({ page }) => {
  await onboard(page);
  const nav = page.getByRole("navigation", { name: "Main" });
  await expect(nav.getByRole("link")).toHaveText(["Learn", "Explore", "Me"]);
  await nav.getByRole("link", { name: "Explore" }).click();
  await expect(page).toHaveURL(/\/explore$/);
  await expect(page.getByRole("heading", { name: "Explore", level: 1 })).toBeVisible();

  // The path: six stretches, every item open, the first one marked as the place to start.
  await expect(page.locator("[data-stretch]")).toHaveCount(6);
  const items = page.locator("[data-path-item]");
  const total = await items.count();
  expect(total).toBeGreaterThan(50);
  await expect(page.locator("[data-explore-progress]")).toContainText(`0 of ${total} done`);
  await expect(page.locator('[data-path-item][data-state="current"]')).toHaveCount(1);
  await expect(items.first()).toHaveAttribute("data-state", "current");
  await expect(page.locator('[data-path-item][data-state="done"]')).toHaveCount(0);
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/explore.png`, fullPage: true });

  // Chips: one kind at a time, each with its own icon and count.
  await expect(page.locator("[data-explore-chip]")).toHaveCount(7);
  await page.locator('[data-explore-chip="practice"]').click();
  await expect(page.locator('[data-explore-chip="practice"]')).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("[data-explore-path]")).toHaveCount(0);
  await expect(page.locator('[data-explore-list="practice"] li')).toHaveCount(8);
  await expect(page.locator('[data-explore-list="practice"]')).not.toContainText(/surf/i);
  await page.locator('[data-explore-chip="lesson"]').click();
  expect(await page.locator('[data-explore-list="lesson"] li').count()).toBeGreaterThanOrEqual(4);
  await page.locator('[data-explore-chip="study"]').click();
  expect(await page.locator('[data-explore-list="study"] li').count()).toBeGreaterThanOrEqual(10);

  // Talks, podcasts and studies: the details sheet links out in a new tab.
  await page.locator('[data-explore-list="study"] [data-item]').first().click();
  const out = page.locator("[data-item-sheet] [data-item-action]");
  await expect(out).toHaveAttribute("target", "_blank");
  await expect(out).toHaveAttribute("rel", /noopener/);
  await page.getByRole("button", { name: "Close" }).click();
  await page.locator('[data-explore-chip="video"]').click();
  await page.locator('[data-explore-list="video"] [data-item]').first().click();
  await expect(page.locator("[data-item-sheet]")).toContainText("Video");
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/explore-sheet.png` });
  await page.getByRole("button", { name: "Close" }).click();

  // Back to the path; the first node opens its read.
  await page.locator('[data-explore-chip="path"]').click();
  await items.first().getByRole("button").click();
  await page.locator("[data-item-sheet] [data-item-action]").click();
  await expect(page.getByRole("heading", { name: "Dopamine is about wanting, not liking", level: 1 })).toBeVisible();
  await expect(page.locator("[data-read-takeaway]")).toBeVisible();
  await expect(page.getByRole("link", { name: /Berridge & Robinson \(2016\)/ })).toHaveAttribute("href", "https://doi.org/10.1037/amp0000059");
  // The read points on to the next step of the path.
  await expect(page.locator("[data-up-next]")).toHaveAttribute("data-up-next", /^video:/);
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/read.png`, fullPage: true });

  // Its skill: explainer first, then the exercise; the tab stays Explore.
  await page.getByRole("link", { name: "Practice the 10-minute delay" }).click();
  await expect(page).toHaveURL(/\/explore\/practice\?id=delay/);
  await expect(page.getByRole("heading", { name: "Why it works" })).toBeVisible();
  await expect(nav.getByRole("link", { name: "Explore" })).toHaveAttribute("aria-current", "page");
  await page.getByRole("button", { name: "Start practice" }).click();
  await expect(page.getByText("Practice · Delay")).toBeVisible();
  await page.getByRole("button", { name: "Close" }).click();
  await expect(page.getByRole("button", { name: "Start practice" })).toBeVisible();

  // Back on the path: the read is done and the next item is now the place to start.
  await page.getByRole("link", { name: "Explore", exact: true }).first().click();
  await expect(items.first()).toHaveAttribute("data-state", "done");
  await expect(items.nth(1)).toHaveAttribute("data-state", "current");
  await expect(page.locator("[data-explore-progress]")).toContainText(`1 of ${total} done`);
});

test("Explore: a lesson saves your place and your answers, then points to what's next", async ({ page }) => {
  await onboard(page);
  await page.goto("/app/explore/lesson?id=sleep");
  await expect(page.getByRole("heading", { name: /Sleep/, level: 1 })).toBeVisible();
  await expect(page.getByText(/About \d+ minutes · your place saves as you go/)).toBeVisible();
  // Two cards in, then leave and come back: it opens where you were.
  const card = page.locator("[data-card]:not([hidden])");
  for (let k = 0; k < 2; k++) {
    await playOne(page);
    await page.getByRole("button", { name: "Next" }).click();
  }
  const at = await card.getAttribute("data-card");
  await page.goto("/app/explore");
  await page.goto("/app/explore/lesson?id=sleep");
  await expect(card).toHaveAttribute("data-card", at!);
  // Finish it.
  for (let k = 0; k < 20; k++) {
    await playOne(page);
    const finish = page.getByRole("button", { name: "Finish" });
    if (await finish.isVisible()) {
      await finish.click();
      break;
    }
    await page.getByRole("button", { name: "Next" }).click();
  }
  await expect(page.locator("[data-explore-lesson-done]")).toBeVisible();
  await expect(page.locator("[data-gained]")).toContainText("+5 light");
  await expect(page.locator("[data-up-next]")).toHaveAttribute("data-up-next", "lesson:boredom");
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/explore-lesson-done.png`, fullPage: true });
  // The written answer is kept, by the card's id.
  await page.goto("/app/explore/lesson?id=sleep");
  await expect(page.getByText("You've done this one before.")).toBeVisible();
  await page.goto("/app/explore");
  await page.locator('[data-explore-chip="lesson"]').click();
  await expect(page.locator('[data-item="lesson:sleep"]').getByLabel("Done")).toBeVisible();
});

/** Answers whatever the visible card needs before Next opens. */
async function playOne(page: import("@playwright/test").Page) {
  const card = page.locator("[data-card]:not([hidden])");
  const next = page.getByRole("button", { name: /^(Next|Finish)$/ });
  if (await next.isEnabled()) return;
  const box = card.locator("textarea");
  if (await box.count()) {
    await box.fill("Late at night in bed with my phone after a long day.");
    await card.getByRole("button", { name: "Save my answer" }).click();
    return;
  }
  const skip = card.getByRole("button", { name: "Skip" });
  if (await skip.count()) return skip.click();
  const groups = card.locator("[data-sort-group]");
  if (await groups.count()) {
    while (!(await next.isEnabled())) await groups.first().click();
    return;
  }
  const choices = card.locator("button, [role=radio]");
  await choices.first().click();
  if (!(await next.isEnabled())) await choices.nth(1).click();
}

test("Explore: practice from a skill page logs it; Me no longer lists practice tools", async ({ page }) => {
  await onboard(page);
  await page.clock.install();
  await page.goto("/app/explore/practice?id=boxBreathing");
  await page.getByRole("button", { name: "Start practice" }).click();
  await page.clock.fastForward(130_000);
  await page.getByRole("button", { name: "Done", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("Practice logged");
  await page.goto("/app/tools");
  await expect(page.getByRole("heading", { name: "Your skills" })).toBeVisible();
  await expect(page.getByText("1 practice").first()).toBeVisible();
  await page.goto("/app/me");
  await expect(page.getByRole("link", { name: /Practice tools/ })).toHaveCount(0);
});

test("Explore: unknown read and skill ids show a way back", async ({ page }) => {
  await onboard(page);
  await page.goto("/app/explore/read?id=nope");
  await expect(page.getByText("That read isn't here")).toBeVisible();
  await page.goto("/app/explore/practice?id=nope");
  await expect(page.getByText("That skill isn't here")).toBeVisible();
  await page.goto("/app/explore/lesson?id=nope");
  await expect(page.getByText("That lesson isn't here")).toBeVisible();
});
