import { expect, test, type Page } from "@playwright/test";
import { holdButton, onboard, rateUrge, skipTo, u } from "./helpers";

const step = (page: Page) => page.locator("[data-urge-session]");

test("Help now button: bottom right on the site and the app, never inside the session", async ({ page }) => {
  for (const path of ["/", "/science"]) {
    await page.goto(u(path));
    const b = page.getByRole("link", { name: "Having an urge? Help now" });
    await expect(b).toBeVisible();
    const box = (await b.boundingBox())!;
    const vp = page.viewportSize()!;
    expect(box.x + box.width).toBeGreaterThan(vp.width - 40);
    expect(box.y + box.height).toBeGreaterThan(vp.height - 120);
  }
  await onboard(page);
  await page.getByRole("link", { name: "Having an urge? Help now" }).click();
  await expect(page.getByText("How bad is it right now?")).toBeVisible();
  await expect(page.getByRole("link", { name: "Having an urge? Help now" })).toHaveCount(0);
});

test("urge session: low urge runs the whole path, drops to a win, then the minutes after", async ({ page }) => {
  await onboard(page);
  await page.clock.install();
  await page.goto(u("/urge"));
  await expect(page.getByRole("button", { name: "Continue" })).toBeDisabled();
  await rateUrge(page, 5);
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(step(page)).toHaveAttribute("data-step", "away");
  await page.getByRole("button", { name: "Done, I moved" }).click();
  // Why: trigger, then the thoughts the urge brings, then what's true.
  await page.getByRole("button", { name: "Bored", exact: true }).click();
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByRole("button", { name: "Just this once" }).click();
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByText("That’s the urge talking, and it isn’t true.")).toBeVisible();
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByText("Get up. Drop and do pushups.")).toBeVisible();
  await skipTo(page, "plan");
  await rateUrge(page, 2);
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByText("Decide now, not mid-urge.")).toBeVisible();
  // The trigger picked earlier fills in the if-then.
  await expect(page.getByRole("button", { name: /bored/i, pressed: true }).first()).toBeVisible();
  await page.getByRole("button", { name: "Go for a walk" }).click();
  await holdButton(page, "Hold to finish");
  await expect(step(page)).toHaveAttribute("data-step", "finish");
  await expect(page.locator("[data-drop]")).toContainText("5");
  await expect(page.locator("[data-drop]")).toContainText("2");
  await page.getByRole("button", { name: "Next: the 20 minutes after" }).click();
  await expect(step(page)).toHaveAttribute("data-step", "after");
  await expect(page.locator("[data-after-time]")).toHaveText("20:00");
  await page.clock.fastForward(60_000);
  await expect(page.locator("[data-after-time]")).toHaveText("19:00");
  // It's coming back: one quick round, and the countdown keeps running.
  await page.getByRole("button", { name: "It’s coming back" }).click();
  await expect(page.getByText("Quick round. Pick one.")).toBeVisible();
  await page.getByRole("button", { name: "Back to the countdown" }).click();
  await page.clock.fastForward(20 * 60_000);
  await expect(page.getByText("You made it through.")).toBeVisible();
  await page.getByRole("button", { name: "Done" }).click();
  await expect(page).toHaveURL(/\/course/);
  // Logged as a win.
  await page.goto(u("/progress"));
  await expect(page.getByText(/urges? ridden out/).first()).toBeVisible();
  const log = await page.evaluate(() => JSON.parse(localStorage.getItem("uh.session.log") ?? "[]"));
  expect(log).toHaveLength(1);
  expect(log[0]).toMatchObject({ ratingStart: 5, ratingEnd: 2, trigger: "Bored", after: { mins: 20, backs: 1, done: true } });
});

test("urge session: a strong urge locks things down first, and leaving takes a 3-second hold", async ({ page }) => {
  await onboard(page);
  await page.clock.install();
  await page.goto(u("/urge"));
  await rateUrge(page, 8);
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByRole("button", { name: "Done, I moved" }).click();
  await expect(page.getByText("Lock it down.")).toBeVisible();
  await page.getByRole("button", { name: "Close" }).click();
  await expect(page.getByText("Wait. Why are you leaving?")).toBeVisible();
  await page.getByRole("button", { name: "I’m about to give in" }).click();
  await expect(page.getByText("That’s the urge talking.")).toBeVisible();
  // Staying is one tap; quitting is a deliberate hold, and letting go early cancels it.
  const quit = page.getByRole("button", { name: "Hold 3 seconds to quit" });
  await quit.focus();
  await page.keyboard.down("Enter");
  await page.clock.fastForward(2_000);
  await page.keyboard.up("Enter");
  await page.clock.fastForward(2_000);
  await expect(page).toHaveURL(/\/urge/);
  await page.getByRole("button", { name: "Okay, one more minute" }).click();
  await expect(page.getByText("Lock it down.")).toBeVisible();
  await page.getByRole("button", { name: "Close" }).click();
  await page.getByRole("button", { name: "I’m about to give in" }).click();
  await holdButton(page, "Hold 3 seconds to quit", 3000);
  await expect(page).toHaveURL(/\/course/);
});

test("urge session: still strong at the end runs another round", async ({ page }) => {
  await onboard(page);
  await page.clock.install();
  await page.goto(u("/urge"));
  await rateUrge(page, 4);
  await page.getByRole("button", { name: "Continue" }).click();
  await skipTo(page, "plan");
  await rateUrge(page, 6);
  await page.getByRole("button", { name: "Not good yet, keep going" }).click();
  await expect(page.getByText("Walk it off.")).toBeVisible();
  await skipTo(page, "plan");
  await rateUrge(page, 6);
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByText("Still pulling at you?")).toBeVisible();
  await page.getByRole("button", { name: "Keep going" }).click();
  await expect(step(page)).not.toHaveAttribute("data-step", "plan");
  await skipTo(page, "plan");
  await rateUrge(page, 6);
  await page.getByRole("button", { name: "Continue" }).click();
  // After two extra rounds, it points to real help instead of another round.
  await expect(page.getByText(/therapist who does CBT or ACT/)).toBeVisible();
  await page.getByRole("button", { name: "I’m good, lock it in" }).click();
  await holdButton(page, "Hold to finish");
  await expect(step(page)).toHaveAttribute("data-step", "finish");
});

test("urge session: lonely with no one to text talks it through, and self-harm points to 988", async ({ page }) => {
  await onboard(page);
  await page.clock.install();
  await page.goto(u("/urge"));
  await rateUrge(page, 3);
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByRole("button", { name: "Done, I moved" }).click();
  await page.getByRole("button", { name: "Lonely", exact: true }).click();
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByRole("button", { name: "None of these" }).click();
  await skipTo(page, "reach");
  await page.getByRole("button", { name: "I don’t have anyone right now" }).click();
  await expect(page.getByText("Let’s talk it through.")).toBeVisible();
  const reply = async (name: string) => {
    for (let i = 0; i < 20 && !(await page.getByRole("button", { name }).isVisible()); i++) await page.clock.fastForward(1_000);
    await page.getByRole("button", { name }).click();
  };
  await reply("Everyone’s busy or asleep");
  await reply("Feel a little less alone");
  await reply("I’ve had thoughts of hurting myself");
  await page.clock.fastForward(10_000);
  await expect(page.getByText(/call or text 988/)).toBeVisible();
  await page.getByRole("button", { name: "Keep going" }).click();
  await expect(step(page)).not.toHaveAttribute("data-step", "reach");
  await expect(page.locator("body")).not.toContainText(/Milo/);
});

test("slip check: asks about the last session later, and a slip right after lengthens the minutes after", async ({ page }) => {
  await onboard(page);
  await page.evaluate(() => {
    const end = Date.now() - 2 * 3600_000;
    localStorage.setItem("uh.session.log", JSON.stringify([{ start: end - 600_000, end, ratingStart: 7, ratingEnd: 2, trigger: "Bored", tags: [], steps: 10, practice: false }]));
  });
  await page.goto(u("/course"));
  await expect(page.getByText("Quick check on last time.")).toBeVisible();
  await page.getByRole("button", { name: "No, I slipped" }).click();
  await expect(page.getByRole("button", { name: "Save" })).toBeDisabled();
  await page.getByRole("button", { name: "Right after it ended" }).click();
  await page.getByRole("button", { name: "Bored" }).click();
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByText("30 minutes")).toBeVisible();
  await page.getByRole("button", { name: "Okay" }).click();
  await page.reload();
  await expect(page.getByText("Your plan is ready.").or(page.getByRole("link", { name: /\. Start$/ })).first()).toBeVisible();
  await expect(page.getByText("Quick check on last time.")).toHaveCount(0);
  expect(await page.evaluate(() => localStorage.getItem("uh.session.afterMins"))).toBe("30");
  // Held on: no change.
  await page.evaluate(() => {
    const end = Date.now() - 3600_000;
    localStorage.setItem("uh.session.log", JSON.stringify([{ start: end - 600_000, end, ratingStart: 7, ratingEnd: 2, trigger: null, tags: [], steps: 10, practice: false }]));
  });
  await page.reload();
  await page.getByRole("button", { name: "Yes, I held on" }).click();
  await expect(page.getByText("That’s huge.")).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem("uh.session.afterMins"))).toBe("30");
});
