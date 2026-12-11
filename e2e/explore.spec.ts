import { expect, test } from "@playwright/test";
import { onboard } from "./helpers";

const SHOTS = process.env.SHOTS;

test("Explore: a tab of its own with practice, reads in any order, and outside links", async ({ page }) => {
  await onboard(page);
  const nav = page.getByRole("navigation", { name: "Main" });
  await expect(nav.getByRole("link")).toHaveText(["Learn", "Explore", "Me"]);
  await nav.getByRole("link", { name: "Explore" }).click();
  await expect(page).toHaveURL(/\/explore$/);
  await expect(page.getByRole("heading", { name: "Explore", level: 1 })).toBeVisible();
  await expect(page.locator("[data-explore-practice] li")).toHaveCount(9);
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/explore.png`, fullPage: true });

  // Reads start collapsed; Show all opens the rest; a topic filter narrows and collapses again.
  const reads = page.locator("[data-explore-reads] li");
  await expect(reads).toHaveCount(4);
  await page.getByRole("button", { name: /^Show all \d+ reads$/ }).click();
  const total = await reads.count();
  expect(total).toBeGreaterThan(10);
  await page.getByRole("button", { name: "Show fewer" }).click();
  await expect(reads).toHaveCount(4);
  await page.getByRole("button", { name: "Myths, checked" }).click();
  await expect(reads).toHaveCount(4);
  await page.getByRole("button", { name: /^Show all \d+ reads$/ }).click();
  const myths = await reads.count();
  expect(myths).toBeGreaterThan(4);
  expect(myths).toBeLessThan(total);
  await page.getByRole("button", { name: "All", exact: true }).click();
  await expect(reads).toHaveCount(4);

  // Media: videos first, three at a time; podcasts and studies behind their own buttons. All open in a new tab.
  const media = page.locator("[data-explore-media] a");
  await expect(media).toHaveCount(3);
  await page.getByRole("button", { name: /^Show all \d+ videos$/ }).click();
  expect(await media.count()).toBeGreaterThan(8);
  await page.getByRole("button", { name: /Listen/ }).click();
  await expect(media).toHaveCount(3);
  await page.getByRole("button", { name: /Read the studies/ }).click();
  await page.getByRole("button", { name: /^Show all \d+ studies$/ }).click();
  expect(await media.count()).toBeGreaterThanOrEqual(10);
  await expect(page.getByText("Worth knowing:").first()).toBeVisible();
  for (const a of await media.all()) {
    await expect(a).toHaveAttribute("target", "_blank");
    await expect(a).toHaveAttribute("rel", /noopener/);
  }
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/explore-studies.png`, fullPage: true });

  // A read: article, short version, sources; marked as read when you come back.
  await page.getByRole("link", { name: /Dopamine is about wanting, not liking/ }).click();
  await expect(page.getByRole("heading", { name: "Dopamine is about wanting, not liking", level: 1 })).toBeVisible();
  await expect(page.locator("[data-read-takeaway]")).toBeVisible();
  await expect(page.getByRole("link", { name: /Berridge & Robinson \(2016\)/ })).toHaveAttribute("href", "https://doi.org/10.1037/amp0000059");
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/read.png`, fullPage: true });

  // Its skill: explainer first, then the exercise; logging works and the tab stays Explore.
  await page.getByRole("link", { name: "Practice noticing an urge without acting" }).click();
  await expect(page).toHaveURL(/\/explore\/practice\?id=urgeSurfing/);
  await expect(page.getByRole("heading", { name: "Why it works" })).toBeVisible();
  await expect(nav.getByRole("link", { name: "Explore" })).toHaveAttribute("aria-current", "page");
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/practice.png`, fullPage: true });
  await page.getByRole("button", { name: "Start practice" }).click();
  await expect(page.getByText("Practice · Urge surfing")).toBeVisible();
  await page.getByRole("button", { name: "Close" }).click();
  await expect(page.getByRole("button", { name: "Start practice" })).toBeVisible();

  await page.getByRole("link", { name: "Explore", exact: true }).first().click();
  await expect(page.locator("[data-explore-reads] li").filter({ hasText: "Dopamine is about wanting" })).toContainText("Read");
});

test("Explore: practice from a skill page logs it; Me no longer lists practice tools", async ({ page }) => {
  await onboard(page);
  await page.clock.install();
  await page.goto("/explore/practice?id=boxBreathing");
  await page.getByRole("button", { name: "Start practice" }).click();
  await page.clock.fastForward(130_000);
  await page.getByRole("button", { name: "Done", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("Practice logged");
  await page.goto("/tools");
  await expect(page.getByRole("heading", { name: "Your skills" })).toBeVisible();
  await expect(page.getByText("1 practice").first()).toBeVisible();
  await page.goto("/me");
  await expect(page.getByRole("link", { name: /Practice tools/ })).toHaveCount(0);
});

test("Explore: unknown read and skill ids show a way back", async ({ page }) => {
  await onboard(page);
  await page.goto("/explore/read?id=nope");
  await expect(page.getByText("That read isn't here")).toBeVisible();
  await page.goto("/explore/practice?id=nope");
  await expect(page.getByText("That skill isn't here")).toBeVisible();
});
