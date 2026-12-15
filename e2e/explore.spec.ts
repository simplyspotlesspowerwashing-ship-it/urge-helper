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
  // Categories only, closed: nothing listed until one is opened.
  await expect(page.locator("[data-explore-cat]")).toHaveCount(8);
  await expect(page.locator("[data-explore-practice], [data-explore-reads], [data-explore-media]")).toHaveCount(0);
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/explore.png`, fullPage: true });

  // Coping skills: open shows all 9; one category open at a time.
  const skills = page.getByRole("button", { name: /Coping skills/ });
  await skills.click();
  await expect(skills).toHaveAttribute("aria-expanded", "true");
  await expect(page.locator("[data-explore-practice] li")).toHaveCount(8);
  await expect(page.locator("[data-explore-practice]")).not.toContainText(/surf/i);

  // A reads topic: opening it closes the skills and lists only that topic.
  await page.getByRole("button", { name: /Myths, checked/ }).click();
  await expect(skills).toHaveAttribute("aria-expanded", "false");
  await expect(page.locator("[data-explore-practice]")).toHaveCount(0);
  const myths = await page.locator("[data-explore-reads] li").count();
  expect(myths).toBeGreaterThan(4);
  // Closing it again.
  await page.getByRole("button", { name: /Myths, checked/ }).click();
  await expect(page.locator("[data-explore-reads]")).toHaveCount(0);

  // Media: each kind is its own category; all open in a new tab.
  const media = page.locator("[data-explore-media] a");
  await page.getByRole("button", { name: /Talks and videos/ }).click();
  expect(await media.count()).toBeGreaterThan(8);
  await page.getByRole("button", { name: /Podcasts/ }).click();
  expect(await media.count()).toBeGreaterThan(3);
  await page.getByRole("button", { name: /The studies/ }).click();
  expect(await media.count()).toBeGreaterThanOrEqual(10);
  await expect(page.getByText("Worth knowing:").first()).toBeVisible();
  for (const a of await media.all()) {
    await expect(a).toHaveAttribute("target", "_blank");
    await expect(a).toHaveAttribute("rel", /noopener/);
  }
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/explore-studies.png`, fullPage: true });

  await page.getByRole("button", { name: /Your brain/ }).click();
  // A read: article, short version, sources; marked as read when you come back.
  await page.getByRole("link", { name: /Dopamine is about wanting, not liking/ }).click();
  await expect(page.getByRole("heading", { name: "Dopamine is about wanting, not liking", level: 1 })).toBeVisible();
  await expect(page.locator("[data-read-takeaway]")).toBeVisible();
  await expect(page.getByRole("link", { name: /Berridge & Robinson \(2016\)/ })).toHaveAttribute("href", "https://doi.org/10.1037/amp0000059");
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/read.png`, fullPage: true });

  // Its skill: explainer first, then the exercise; logging works and the tab stays Explore.
  await page.getByRole("link", { name: "Practice the 10-minute delay" }).click();
  await expect(page).toHaveURL(/\/explore\/practice\?id=delay/);
  await expect(page.getByRole("heading", { name: "Why it works" })).toBeVisible();
  await expect(nav.getByRole("link", { name: "Explore" })).toHaveAttribute("aria-current", "page");
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/practice.png`, fullPage: true });
  await page.getByRole("button", { name: "Start practice" }).click();
  await expect(page.getByText("Practice · Delay")).toBeVisible();
  await page.getByRole("button", { name: "Close" }).click();
  await expect(page.getByRole("button", { name: "Start practice" })).toBeVisible();

  await page.getByRole("link", { name: "Explore", exact: true }).first().click();
  // The tab keeps its state, so the category may still be open.
  const brain = page.getByRole("button", { name: /Your brain/ });
  if ((await brain.getAttribute("aria-expanded")) !== "true") await brain.click();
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
