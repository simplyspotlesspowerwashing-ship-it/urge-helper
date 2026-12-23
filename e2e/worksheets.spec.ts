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
  for (let i = 0; i < 10; i++) {
    const b = page.getByRole("button", { name: /^(Skip|Continue|Save)$/ });
    const name = (await b.textContent())?.trim();
    await b.click();
    if (name === "Save") break;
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
  await ws.getByRole("button", { name: "Next" }).click();
  await ws.getByRole("button", { name: "Permission-giving", exact: true }).click();
  await ws.getByRole("button", { name: "Next" }).click();
  await ws.getByLabel("What doesn't fit? What does it leave out?").fill("It's never once, and I feel worse at 7 AM");
  await ws.getByRole("button", { name: "Next" }).click();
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
