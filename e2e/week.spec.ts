import { expect, test, type Page } from "@playwright/test";
import { onboard, u } from "./helpers";

const at = (day: number, h: number) => new Date(2026, 11, day, h, 0);

/** Writes evening check-ins straight into the device database. */
async function seedEvenings(page: Page, rows: { day: string; lapse: boolean }[]) {
  await page.evaluate(
    (rows) =>
      new Promise<void>((res, rej) => {
        const r = indexedDB.open("helper");
        r.onsuccess = () => {
          const tx = r.result.transaction("checkins", "readwrite");
          for (const x of rows) tx.objectStore("checkins").add({ kind: "evening", day: x.day, at: `${x.day}T21:00:00.000Z`, lapse: x.lapse, urges: "1-2", strongest: 6, triggers: [], halt: [], win: "" });
          tx.oncomplete = () => res();
          tx.onerror = () => rej(tx.error);
        };
      }),
    rows,
  );
}

test("plan the week out loud, see it on Me, set a check-in cue, then look back the next week", async ({ page }) => {
  test.setTimeout(90_000);
  await page.clock.setFixedTime(at(21, 20)); // Monday
  await onboard(page);
  await page.goto(u("/app/me"));
  const card = page.locator("[data-week-card]");
  await card.getByRole("link", { name: "Plan my week out loud" }).click();
  await page.getByRole("radio", { name: "Keeping my phone out of the bedroom at night" }).click();
  await page.getByRole("radio", { name: "Every evening" }).click();
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.locator("[data-week-say]")).toContainText("This week I'm committing to keeping my phone out of the bedroom at night, and to checking in on 7 evenings.");
  await page.getByRole("button", { name: "I said it out loud" }).click();
  await expect(page.locator("[data-week-progress]")).toContainText("0 of 7 evening check-ins so far, 1 day in.");

  // The check-in cue shows on the evening task.
  const cue = page.locator("[data-cue]");
  await cue.getByRole("radio", { name: "When I brush my teeth at night" }).click();
  await cue.getByRole("button", { name: "Save my cue" }).click();
  await expect(cue).toContainText("When I brush my teeth at night, I do my evening check-in.");
  await page.goto(u("/app/me"));
  await expect(card).toContainText("keeping my phone out of the bedroom at night");
  await expect(page.getByText("When I brush my teeth at night: look back on today")).toBeVisible();

  // Next Monday: look back first.
  await seedEvenings(page, [{ day: "2026-12-21", lapse: false }, { day: "2026-12-22", lapse: false }]);
  await page.clock.setFixedTime(at(28, 20));
  await page.goto(u("/app/me"));
  await card.getByRole("link", { name: "Look back on last week" }).click();
  await expect(page.locator("[data-week-facts]")).toContainText("Evening check-ins: 2 of 7 aimed for.");
  await page.getByRole("radio", { name: "Partly" }).click();
  await page.getByRole("button", { name: "After a slip I stopped" }).click();
  await expect(page.locator("[data-week-review]")).toContainText("the plan for the day after a slip matters more");
  await page.getByRole("button", { name: "Save, then plan this week" }).click();
  await expect(page.locator("[data-week-commit]")).toBeVisible();
  await expect(page.locator("[data-week-history]")).toContainText("partly kept · 2/7 evenings");
});

test("two quiet days: welcome back on Me, what got in the way, and a restart plan saved", async ({ page }) => {
  test.setTimeout(90_000);
  await page.clock.setFixedTime(at(21, 20));
  await onboard(page);
  await page.clock.setFixedTime(at(24, 20));
  await page.goto(u("/app/me"));
  await page.locator("[data-welcome-back]").getByRole("link", { name: "Catch up" }).click();
  await page.getByRole("radio", { name: "Up and down" }).click();
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByRole("button", { name: "A slip, then I stayed away" }).click();
  await expect(page.locator("[data-catchup-blockers]")).toContainText("Coming back now, before the next one");
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByLabel("If", { exact: true })).toHaveValue("it's evening and I haven't checked in");
  await page.getByRole("button", { name: "Save the plan" }).click();
  await page.getByRole("button", { name: "Back to today" }).click();
  await expect(page).toHaveURL(/\/app\/course/);
  await page.goto(u("/app/plan"));
  await expect(page.getByText("I open the app and do the 2-minute check-in").first()).toBeVisible();
  await page.goto(u("/app/me"));
  await expect(page.locator("[data-welcome-back]")).toHaveCount(0);
});

test("two slips in three days: Me shows Break the run, pointing to tonight's plan", async ({ page }) => {
  await page.clock.setFixedTime(at(23, 20));
  await onboard(page);
  await seedEvenings(page, [{ day: "2026-12-21", lapse: true }, { day: "2026-12-22", lapse: true }]);
  await page.goto(u("/app/me"));
  const run = page.locator("[data-break-run]");
  await expect(run).toContainText("Two slips close together");
  await expect(run.getByRole("link", { name: "Set tonight's plan" })).toHaveAttribute("href", /\/app\/slip/);
});

test("minimum day: the one-minute check-in counts as the evening check-in and fills the diary", async ({ page }) => {
  await page.clock.setFixedTime(at(23, 21));
  await onboard(page);
  await page.goto(u("/app/me"));
  await page.locator("[data-minimum-link]").click();
  const m = page.locator("[data-minimum]");
  await m.getByRole("radio", { name: "Yes" }).click();
  await m.getByRole("radiogroup", { name: "Times" }).getByRole("radio", { name: "2", exact: true }).click();
  await m.getByRole("radio", { name: "Low", exact: true }).click();
  await m.getByRole("radiogroup", { name: "Strongest urge" }).getByRole("radio", { name: "7", exact: true }).click();
  await m.getByLabel("One thing for tomorrow").fill("Phone in the hall by 11");
  await m.getByRole("button", { name: "Save" }).click();
  await expect(page.locator('[data-checkin-result="evening"]')).toContainText("Minimum day done. You showed up.");
  await expect(page.locator('[data-checkin-result="evening"]')).toContainText("Tomorrow: Phone in the hall by 11");
  await page.goto(u("/app/me"));
  await expect(page.locator("[data-minimum-link]")).toHaveCount(0);
  await page.goto(u("/app/progress"));
  const diary = page.locator("[data-diary-card]");
  await diary.getByText("Show as a table").click();
  await expect(diary.getByRole("row").last()).toContainText("Yes (2)");
});
