import { expect, test, type Page } from "@playwright/test";
import { holdButton, onboard, u } from "./helpers";

// The hours after: check-ins at +30, +90 and bedtime, re-entry, and the guided reset after a slip.
const MIN = 60_000;
const at9pm = new Date(2026, 11, 15, 21, 0);

const seed = (page: Page) =>
  page.evaluate(() => {
    const end = Date.now();
    localStorage.setItem("uh.session.log", JSON.stringify([{ start: end - 600_000, end, ratingStart: 7, ratingEnd: 3, trigger: "Bored", tags: [], steps: 8, practice: false }]));
    localStorage.setItem("uh.session.aftershock", JSON.stringify({ sid: end - 600_000, start: end, phone: "In another room", next: "Read", back: "Change rooms", bed: "23:00", answers: {} }));
  });
const sheet = (page: Page, k: string) => page.locator(`[data-aftershock="${k}"]`);
const lastLog = (page: Page) => page.evaluate(() => JSON.parse(localStorage.getItem("uh.session.log")!).at(-1));

test("check-ins: +30, +90 and bedtime, one tap each; pulling again opens the same plan", async ({ page }) => {
  await page.clock.install({ time: at9pm });
  await onboard(page);
  await seed(page);
  await page.goto(u("/app/course"));
  await expect(sheet(page, "c30")).toHaveCount(0);
  // Not asked about the same session twice.
  await expect(page.getByText("Quick check on last time.")).toHaveCount(0);
  await page.clock.fastForward(31 * MIN);
  await expect(sheet(page, "c30")).toBeVisible();
  await expect(sheet(page, "c30")).toContainText("Quick check-in. How’s it going?");
  await sheet(page, "c30").getByRole("button", { name: "All good" }).click();
  await expect(page.getByText("Good. Keep the plan going.")).toBeVisible();
  await page.getByRole("button", { name: "Okay" }).click();
  // Reload doesn't ask again.
  await page.reload();
  await expect(sheet(page, "c30")).toHaveCount(0);

  await page.clock.fastForward(60 * MIN);
  await expect(sheet(page, "c90")).toBeVisible();
  await sheet(page, "c90").getByRole("button", { name: "It’s pulling again" }).click();
  await expect(page).toHaveURL(/\/urge\?back=1/);
  const s = page.locator("[data-urge-session]");
  await expect(s).toHaveAttribute("data-step", "reentry");
  await expect(page.getByText("It’s back. Same plan.")).toBeVisible();
  await expect(page.locator("[data-reentry]")).toContainText("in another room");
  await expect(page.locator("[data-reentry]")).toContainText("read");
  // No "picked up where you left off" and no re-rating: straight to moving.
  await expect(page.getByText("Picked up where you left off.")).toHaveCount(0);
  await page.getByRole("button", { name: "Stand up and move" }).click();
  await expect(s).toHaveAttribute("data-step", "quickStep");

  // Bedtime: 23:00. Clear at bedtime counts as clear 90 minutes later.
  await page.goto(u("/app/course"));
  await page.clock.fastForward(35 * MIN);
  await expect(sheet(page, "bed")).toBeVisible();
  await sheet(page, "bed").getByRole("button", { name: "All good, heading to bed" }).click();
  await expect(page.getByText("Good night.")).toBeVisible();
  const a = await page.evaluate(() => JSON.parse(localStorage.getItem("uh.session.aftershock")!));
  expect(a.answers).toEqual({ c30: "clear", c90: "back", bed: "clear" });
  expect(await lastLog(page)).toMatchObject({ clear90: true });
  await page.getByRole("button", { name: "Okay" }).click();
  await page.clock.fastForward(60 * MIN);
  await expect(page.locator("[data-aftershock]")).toHaveCount(0);
});

test("missed check-ins don't stack: only the latest shows", async ({ page }) => {
  await page.clock.install({ time: at9pm });
  await onboard(page);
  await seed(page);
  await page.clock.fastForward(100 * MIN);
  await page.goto(u("/app/course"));
  await expect(sheet(page, "c90")).toBeVisible();
  await expect(sheet(page, "c30")).toHaveCount(0);
  await sheet(page, "c90").getByRole("button", { name: "All good" }).click();
  const a = await page.evaluate(() => JSON.parse(localStorage.getItem("uh.session.aftershock")!));
  expect(a.answers).toEqual({ c30: "missed", c90: "clear" });
  expect(await lastLog(page)).toMatchObject({ clear90: true });
});

test("I just slipped: a guided reset, no questions; the look back waits for the next day", async ({ page }) => {
  await page.clock.install({ time: at9pm });
  await onboard(page);
  await seed(page);
  await page.goto(u("/app/urge"));
  await page.getByRole("link", { name: "I already slipped" }).click();
  await expect(page).toHaveURL(/\/slipped/);
  const root = page.locator("[data-slipped]");
  await expect(root).toHaveAttribute("data-slipped", "stop");
  await expect(page.getByText("Stop here.")).toBeVisible();
  // Nothing asks what happened tonight.
  await expect(page.locator("textarea")).toHaveCount(0);
  await page.getByRole("button", { name: "Done, it’s closed" }).click();
  await expect(page.getByText("Get up and change rooms.")).toBeVisible();
  await page.getByRole("button", { name: "Done, I moved" }).click();
  await expect(root).toHaveAttribute("data-slipped", "lines");
  await expect(page.getByRole("button", { name: "Continue" })).toHaveCount(0);
  await page.clock.fastForward(50_000);
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByText("What still counts.")).toBeVisible();
  await expect(page.locator("[data-kept]")).toContainText("1");
  // No zero counters: nothing was clear 90 minutes later yet, so that tile isn't shown.
  await expect(page.locator("[data-kept]")).not.toContainText("still clear");
  await page.getByRole("button", { name: "Continue" }).click();
  // It's late: sleep is the first pick.
  await expect(page.locator("[data-slipped=next] button[aria-pressed]").first()).toHaveText("Go to sleep");
  await page.getByRole("button", { name: "Go to sleep" }).click();
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByRole("button", { name: "Charging outside the bedroom" }).click();
  await holdButton(page, "Hold to lock it in");
  await expect(page.getByText("That’s enough for tonight.")).toBeVisible();
  await expect(page.locator("[data-tonight]")).toContainText("Go to sleep");
  const st = await page.evaluate(() => ({ a: JSON.parse(localStorage.getItem("uh.session.aftershock")!), at: localStorage.getItem("uh.session.slipAt") }));
  expect(st.a).toMatchObject({ phone: "Charging outside the bedroom", next: "Go to sleep", answers: {} });
  expect(Number(st.at)).toBeGreaterThan(0);
  expect(await lastLog(page)).toMatchObject({ clear90: false });
  await page.getByRole("button", { name: "Done" }).click();
  await expect(page).toHaveURL(/\/course/);
  // The check-ins run again after the reset.
  await page.clock.fastForward(31 * MIN);
  await expect(sheet(page, "c30")).toBeVisible();
  await sheet(page, "c30").getByRole("button", { name: "All good" }).click();
  await page.getByRole("button", { name: "Okay" }).click();
  // Same night: no look back yet.
  await expect(page.locator("[data-slip-review]")).toHaveCount(0);
  // Next morning: offered once, gently, and "Not today" puts it away.
  await page.clock.fastForward(11 * 60 * MIN);
  await page.reload();
  await expect(page.locator("[data-slip-review]")).toBeVisible();
  await expect(page.getByText("Yesterday was a hard one.")).toBeVisible();
  await page.getByRole("link", { name: "Look at what happened" }).click();
  await expect(page).toHaveURL(/\/slip\?from=slipped/);
  await expect(page.getByText("You came back. That’s the part that matters.")).toBeVisible();
  await expect(page.getByRole("link", { name: "Reset the next hour first" })).toHaveCount(0);
  await page.goto(u("/app/course"));
  await expect(page.locator("[data-slip-review]")).toHaveCount(0);
});

test("a slip at a check-in opens the reset and ends the check-ins", async ({ page }) => {
  await page.clock.install({ time: at9pm });
  await onboard(page);
  await seed(page);
  await page.clock.fastForward(31 * MIN);
  await page.goto(u("/app/course"));
  await sheet(page, "c30").getByRole("button", { name: "I slipped" }).click();
  await expect(page).toHaveURL(/\/slipped/);
  expect(await lastLog(page)).toMatchObject({ clear90: false });
  await page.goto(u("/app/course"));
  await page.clock.fastForward(70 * MIN);
  await expect(page.locator("[data-aftershock]")).toHaveCount(0);
});
