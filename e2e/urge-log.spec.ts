import { expect, test } from "@playwright/test";
import { onboard, rateUrge, u } from "./helpers";

test("log urges in one tap: today's count on Me, and the evening check-in starts from them", async ({ page }) => {
  await page.clock.setFixedTime(new Date(2026, 11, 23, 19, 0));
  await onboard(page);
  await page.goto(u("/app/me"));
  await page.locator("[data-urge-log-link]").click();
  await page.getByRole("group", { name: "Urge strength" }).getByRole("button", { name: "6", exact: true }).click();
  await expect(page.locator("[data-urge-logged]")).toContainText("Logged: 6 out of 10");
  await expect(page.locator("[data-urge-logged]")).toContainText("Your first logged urge today.");
  await page.getByRole("link", { name: "Done" }).click();
  await page.locator("[data-urge-log-link]").click();
  await page.getByRole("group", { name: "Urge strength" }).getByRole("button", { name: "9", exact: true }).click();
  await expect(page.locator("[data-urge-logged]")).toContainText("2 urges today so far.");
  await expect(page.getByText("That's a strong one.")).toBeVisible();
  await page.goto(u("/app/me"));
  await expect(page.locator("[data-urge-log-link]")).toContainText("2 today · strongest 9");
  await expect(page.locator("[data-letter-card]")).toBeVisible(); // a 9 happened, no letter yet

  // Evening: the urge questions start from what was logged.
  await page.clock.setFixedTime(new Date(2026, 11, 23, 21, 0));
  await page.goto(u("/app/checkin/evening"));
  for (let i = 0; i < 10 && !(await page.getByText("How many urges did you have").isVisible()); i++) {
    const pick = page.getByRole("radio", { name: /^(No|Okay)$/ });
    if (await pick.first().isVisible()) await pick.first().click({ timeout: 2000 }).catch(() => {});
    else await page.getByRole("button", { name: /^(Skip|Continue)$/ }).click({ timeout: 3000 }).catch(() => {});
    await page.waitForTimeout(400);
  }
  await expect(page.getByText("You logged 2 as they happened, the strongest a 9.")).toBeVisible();
  await expect(page.getByRole("radio", { name: "1 or 2" })).toHaveAttribute("aria-checked", "true");
});

test("a letter for a hard moment shows in the urge helper at 8 or more, not below", async ({ page }) => {
  await onboard(page);
  await page.goto(u("/app/letter"));
  await page.getByLabel("What I want you to remember right now").fill("This peaks and passes.");
  await page.getByLabel("What to do in the next ten minutes").fill("Leave the room, phone in the kitchen.");
  await page.getByRole("button", { name: "Save the letter" }).click();
  await expect(page.locator("[data-letter-saved]")).toContainText("This peaks and passes.");
  await page.goto(u("/app/plan"));
  await expect(page.locator("[data-plan-letter]")).toContainText("Leave the room, phone in the kitchen.");

  await page.goto(u("/app/urge"));
  await rateUrge(page, 5);
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.locator("[data-urge-letter]")).toHaveCount(0);

  await page.evaluate(() => sessionStorage.clear());
  await page.evaluate(() => Object.keys(localStorage).filter((k) => k.includes("live")).forEach((k) => localStorage.removeItem(k)));
  await page.goto(u("/app/urge"));
  const over = page.getByRole("button", { name: "Start over" });
  if (await over.isVisible()) await over.click();
  await rateUrge(page, 9);
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByText("A letter from you.")).toBeVisible();
  await expect(page.locator("[data-urge-letter]")).toContainText("This peaks and passes.\n\nLeave the room, phone in the kitchen.".split("\n\n")[0]);
  await page.getByRole("button", { name: "I read it" }).click();
  await expect(page.locator("[data-urge-letter]")).toHaveCount(0);
});

test("when urges hit: empty until 3 urges, then bars by time of day with the busiest window", async ({ page }) => {
  const logAt = async (h: number, n: string) => {
    await page.clock.setFixedTime(new Date(2026, 11, 22, h, 10));
    await page.goto(u("/app/log"));
    await page.getByRole("group", { name: "Urge strength" }).getByRole("button", { name: n, exact: true }).click();
    await expect(page.locator("[data-urge-logged]")).toBeVisible();
  };
  await page.clock.setFixedTime(new Date(2026, 11, 22, 13, 0));
  await onboard(page);
  await page.goto(u("/app/progress"));
  const card = page.locator("[data-time-of-day]");
  await expect(card).toContainText("Fills in after 3 urges");
  if (process.env.WK) await card.screenshot({ path: `${process.env.WK}/tod-empty.png` });
  await logAt(14, "4");
  await logAt(22, "7");
  await logAt(23, "9");
  await page.goto(u("/app/progress"));
  await expect(card).toContainText("Most often: 9 PM–12 (2 of 3).");
  await card.getByText("Show as a table").click();
  await expect(card.getByRole("row", { name: /9 PM–12 2/ })).toBeVisible();
  await expect(card.getByRole("row", { name: /12–3 PM 1/ })).toBeVisible();
  if (process.env.WK) {
    await card.getByText("Show as a table").click().catch(() => {});
    await card.screenshot({ path: `${process.env.WK}/tod.png` });
  }
});
