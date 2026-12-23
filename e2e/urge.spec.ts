import { expect, test, type Page } from "@playwright/test";
import { holdButton, lockPlan, onboard, playLessonCards, rateUrge, runIntro, runProgramDay, skipTo, u } from "./helpers";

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
  await page.goto(u("/app/urge"));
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
  // The next few hours, one question a screen, then hold.
  await expect(page.getByText("Where does the phone go tonight?")).toBeVisible();
  await expect(page.getByRole("button", { name: "Continue" })).toBeDisabled();
  await page.getByRole("button", { name: "Charging outside the bedroom" }).click();
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByLabel("Your own").fill("Fold the laundry");
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByRole("button", { name: "Text my person" }).click();
  await holdButton(page, "Hold to lock it in");
  await expect(step(page)).toHaveAttribute("data-step", "finish");
  await expect(page.getByText("Session done. Now the next few hours.")).toBeVisible();
  await expect(page.locator("[data-drop]")).toHaveCount(0);
  await expect(page.locator("[data-tonight]")).toContainText("Charging outside the bedroom");
  await expect(page.locator("[data-tonight]")).toContainText("Fold the laundry");
  await expect(page.locator("[data-tonight]")).toContainText("Text my person");
  await expect(page.locator("[data-checkins]")).toContainText("bedtime");
  const a = await page.evaluate(() => JSON.parse(localStorage.getItem("uh.session.aftershock")!));
  expect(a).toMatchObject({ phone: "Charging outside the bedroom", next: "Fold the laundry", back: "Text my person", bed: "23:00", answers: {} });
  await page.getByRole("button", { name: "Stay with me" }).click();
  await expect(step(page)).toHaveAttribute("data-step", "after");
  // A stopwatch, not a countdown: nothing ends on its own.
  await expect(page.locator("[data-stay-time]")).toHaveText("0:00");
  await expect(page.locator("[data-stay-goal]")).toHaveText("First goal: 20 minutes");
  await expect(page.locator("[data-photo-backdrop]")).toHaveCount(1);
  await expect(page.getByRole("button", { name: "Close" })).toHaveCount(0);
  await page.clock.fastForward(60_000);
  await expect(page.locator("[data-stay-time]")).toHaveText("1:00");
  // Their own reason is one of the rotating lines.
  await expect(page.locator("[data-stay-line]")).toHaveText("“I want to sleep before midnight”");
  // It's coming back: same plan, one action, and the clock keeps counting.
  await page.getByRole("button", { name: "It’s coming back" }).click();
  await expect(step(page)).toHaveAttribute("data-step", "reentry");
  await expect(page.locator("[data-reentry]")).toContainText("charging outside the bedroom");
  await expect(page.locator("[data-reentry]")).toContainText("fold the laundry");
  await page.getByRole("button", { name: "Stand up and move" }).click();
  await expect(step(page)).toHaveAttribute("data-step", "quickStep");
  await skipTo(page, "after");
  // Bored: things to do away from the screen, and it stays open.
  await page.getByRole("button", { name: "I’m bored" }).click();
  await expect(page.locator("[data-bored-ideas] button").first()).toBeVisible();
  await expect(page.locator("[data-bored]")).not.toContainText(/\b(eat|snack|food)\b/i);
  await page.locator("[data-bored]").getByLabel("Something else").fill("Practice guitar");
  await page.locator("[data-bored]").getByRole("button", { name: "Go", exact: true }).click();
  await expect(page.locator("[data-stay-plan]")).toContainText("Now: practice guitar. This stays open.");
  // Saved, so next time it's listed first under "Yours".
  await page.getByRole("button", { name: "I’m bored" }).click();
  await expect(page.locator("[data-bored-own]")).toContainText("Practice guitar");
  await page.locator("[data-bored-own]").getByRole("button", { name: "Practice guitar" }).click();
  // Past the first goal it keeps counting, and "I'm done" ends it in one tap.
  await page.clock.fastForward(20 * 60_000);
  await expect(page.locator("[data-stay-goal]")).toContainText("Past your first 20 minutes");
  await expect(step(page)).toHaveAttribute("data-step", "after");
  await expect(page.locator("[data-stay-time]")).toHaveText(/^2[01]:/);
  await page.getByRole("button", { name: "I’m done" }).click();
  await expect(page.getByText("Good. You stayed with it.")).toBeVisible();
  await page.getByRole("button", { name: "Done" }).click();
  await expect(page).toHaveURL(/\/course/);
  // Logged as a win.
  await page.goto(u("/app/progress"));
  await expect(page.getByText(/urges? you got through/).first()).toBeVisible();
  const log = await page.evaluate(() => JSON.parse(localStorage.getItem("uh.session.log") ?? "[]"));
  expect(log).toHaveLength(1);
  expect(log[0]).toMatchObject({ ratingStart: 5, ratingEnd: 2, trigger: "Bored", after: { mins: 20, backs: 1, done: true } });
  expect(log[0].clear90).toBeUndefined();
});

test("urge session: a strong urge locks things down first, and leaving takes a 3-second hold", async ({ page }) => {
  await onboard(page);
  await page.clock.install();
  await page.goto(u("/app/urge"));
  await rateUrge(page, 8);
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByRole("button", { name: "Done, I moved" }).click();
  await expect(page.getByText("Lock it down.")).toBeVisible();
  await page.getByRole("button", { name: "Close" }).click();
  await expect(page.getByText("Wait. Why are you leaving?")).toBeVisible();
  await page.getByRole("dialog").getByRole("button", { name: "I’m about to give in" }).click();
  await expect(page.getByText("That’s the urge talking.")).toBeVisible();
  // Staying is one tap; quitting is a deliberate hold, and letting go early cancels it.
  const quit = page.getByRole("button", { name: "Hold 3 seconds to quit" });
  await quit.focus();
  await page.keyboard.down("Enter");
  await page.clock.fastForward(2_000);
  await page.keyboard.up("Enter");
  await page.clock.fastForward(2_000);
  await expect(page).toHaveURL(/\/urge/);
  // Staying pushes the decision back 10 minutes.
  await page.getByRole("button", { name: "Decide in 10 minutes" }).click();
  await expect(page.getByText("You don’t have to decide now.")).toBeVisible();
  await page.clock.fastForward(10 * 60_000);
  await rateUrge(page, 5);
  await page.getByRole("button", { name: "Back to it" }).click();
  await expect(page.getByText("Lock it down.")).toBeVisible();
  await page.getByRole("button", { name: "Close" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "I’m about to give in" }).click();
  await holdButton(page, "Hold 3 seconds to quit", 3000);
  await expect(page).toHaveURL(/\/course/);
});

test("urge session: still strong at the end runs another round", async ({ page }) => {
  await onboard(page);
  await page.clock.install();
  await page.goto(u("/app/urge"));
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
  await lockPlan(page);
  await expect(step(page)).toHaveAttribute("data-step", "finish");
});

test("urge session: lonely with no one to text talks it through, and self-harm points to 988", async ({ page }) => {
  await onboard(page);
  await page.clock.install();
  await page.goto(u("/app/urge"));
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
  await page.goto(u("/app/course"));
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

test("give in: the button is on every screen, and pushes the decision back 10 minutes", async ({ page }) => {
  await onboard(page);
  await page.clock.install();
  await page.goto(u("/app/urge"));
  const giveIn = page.getByRole("button", { name: "I’m about to give in" });
  await expect(giveIn).toBeVisible();
  await rateUrge(page, 8);
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByRole("button", { name: "Done, I moved" }).click();
  await expect(step(page)).toHaveAttribute("data-step", "lock");
  await giveIn.click();
  await expect(step(page)).toHaveAttribute("data-step", "decide");
  await expect(giveIn).toHaveCount(0);
  await expect(page.locator("[data-decide-time]")).toHaveText("10:00");
  // Their own reason comes first, then lines about what to do with the 10 minutes.
  await expect(page.getByText("You said: “I want to sleep before midnight”")).toBeVisible();
  await page.clock.fastForward(9_500);
  await expect(page.getByText("You don’t have to argue with it. Just don’t decide yet.")).toBeVisible();
  // No "how will you feel" question: one action, the rest behind "Something else".
  await expect(page.getByRole("button", { name: "Worse than now" })).toHaveCount(0);
  await expect(page.locator("[data-decide-more]")).toHaveCount(0);
  await page.getByRole("button", { name: "Something else" }).click();
  await expect(page.locator("[data-decide-more]")).toBeVisible();
  await expect(page.locator("[data-decide-more]").getByRole("button", { name: /^Walk it off/ })).toHaveCount(0);
  // Something to do while waiting; the timer keeps running and it comes back here.
  await page.getByRole("button", { name: /^Breathe/ }).click();
  await expect(page.getByText("Just breathe with the circle.")).toBeVisible();
  await page.clock.fastForward(60_000);
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(step(page)).toHaveAttribute("data-step", "decide");
  await expect(page.locator("[data-decide-time]")).toHaveText(/^8:/);
  // Give in mid quick round returns to the same timer instead of starting a new one.
  await expect(page.getByRole("button", { name: /^Ride it out/ })).toHaveCount(0);
  await page.getByRole("button", { name: "Walk it off while the timer runs" }).click();
  await giveIn.click();
  await expect(page.locator("[data-decide-time]")).toHaveText(/^8:/);
  // Time's up: rate it; another 10 restarts the timer, back returns to the same step.
  await page.clock.fastForward(9 * 60_000);
  await expect(page.getByText("Ten minutes. Where’s it at now?")).toBeVisible();
  await expect(page.getByRole("button", { name: "Back to it" })).toBeDisabled();
  await rateUrge(page, 6);
  await page.getByRole("button", { name: "Give me another 10 minutes" }).click();
  await expect(page.locator("[data-decide-time]")).toHaveText("10:00");
  await page.clock.fastForward(10 * 60_000);
  await rateUrge(page, 2);
  await page.getByRole("button", { name: "It eased. Back to it" }).click();
  await expect(step(page)).toHaveAttribute("data-step", "lock");
  // Also from Stay with me: back to the same clock, which kept counting.
  await skipTo(page, "plan");
  await rateUrge(page, 1);
  await page.getByRole("button", { name: "Continue" }).click();
  await lockPlan(page);
  await expect(giveIn).toBeVisible();
  await page.getByRole("button", { name: "Stay with me" }).click();
  await giveIn.click();
  await page.clock.fastForward(10 * 60_000);
  await rateUrge(page, 1);
  await page.getByRole("button", { name: /Back to it/ }).click();
  await expect(step(page)).toHaveAttribute("data-step", "after");
  await expect(page.locator("[data-stay-time]")).toHaveText(/^1[01]:/);
  // Done before the first goal: three checks, and "bored" or "stay" are always there.
  await page.getByRole("button", { name: "I’m done" }).click();
  await expect(page.locator("[data-stay-check='1']")).toContainText("more minutes to your first goal");
  await page.getByRole("button", { name: "Yeah, I’m bored" }).click();
  await expect(page.locator("[data-bored]")).toBeVisible();
  await page.locator("[data-bored]").getByRole("button", { name: /^Stack blocks/ }).click();
  await expect(step(page)).toHaveAttribute("data-step", "quickStep");
  await skipTo(page, "after");
  await page.getByRole("button", { name: "I’m done" }).click();
  await page.getByRole("button", { name: "No, I’m done" }).click();
  await expect(page.locator("[data-stay-check='2']")).toContainText("Where’s the phone going");
  await page.getByRole("button", { name: "Yes, it’s there" }).click();
  await expect(page.locator("[data-stay-check='3']")).toContainText("I want to sleep before midnight");
  await page.getByRole("button", { name: "I’ll stay" }).click();
  await expect(page.locator("[data-stay-check]")).toHaveCount(0);
  await page.getByRole("button", { name: "I’m done" }).click();
  await page.getByRole("button", { name: "No, I’m done" }).click();
  await page.getByRole("button", { name: "Yes, it’s there" }).click();
  await holdButton(page, "Hold 3 seconds to close", 3000);
  await expect(page).toHaveURL(/\/course/);
  const log = await page.evaluate(() => JSON.parse(localStorage.getItem("uh.session.log") ?? "[]"));
  expect(log.at(-1)).toMatchObject({ decides: 3, after: { endedEarly: true } });
  expect(await page.evaluate(() => localStorage.getItem("uh.session.live"))).toBeNull();
});

test("resume: leaving to turn on a blocker and coming back picks up on the same step", async ({ page }) => {
  await onboard(page);
  await page.goto(u("/app/urge"));
  await rateUrge(page, 7);
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByRole("button", { name: "Done, I moved" }).click();
  await expect(page.getByText("Lock it down.")).toBeVisible();
  // The app is closed (off to Settings) and opened again.
  await page.reload();
  await expect(step(page)).toHaveAttribute("data-step", "lock");
  await expect(page.getByText("Picked up where you left off.")).toBeVisible();
  await page.getByRole("button", { name: "It’s already on" }).click();
  await page.getByRole("button", { name: "Done" }).click();
  await expect(step(page)).toHaveAttribute("data-step", "why");
  // Back via the app's Help now button: same place.
  await page.goto(u("/app/course"));
  await page.getByRole("link", { name: "Having an urge? Help now" }).click();
  await expect(step(page)).toHaveAttribute("data-step", "why");
  // A decide timer in progress survives too.
  await page.getByRole("button", { name: "I’m about to give in" }).click();
  await page.reload();
  await expect(step(page)).toHaveAttribute("data-step", "decide");
  // Start over is one tap.
  await page.getByRole("button", { name: "Start over" }).click();
  await expect(page.getByText("How bad is it right now?")).toBeVisible();
  // Nothing rated yet: nothing to come back to.
  await page.reload();
  await expect(page.getByText("Picked up where you left off.")).toHaveCount(0);
  // An old session isn't picked up.
  await rateUrge(page, 4);
  await page.getByRole("button", { name: "Continue" }).click();
  await page.evaluate(() => {
    const l = JSON.parse(localStorage.getItem("uh.session.live")!);
    localStorage.setItem("uh.session.live", JSON.stringify({ ...l, at: Date.now() - 3 * 3600_000 }));
  });
  await page.reload();
  await expect(page.getByText("How bad is it right now?")).toBeVisible();
  // Practice runs don't pick up a real session, and vice versa.
  await rateUrge(page, 4);
  await page.getByRole("button", { name: "Continue" }).click();
  await page.goto(u("/app/urge?practice=1"));
  await expect(page.getByText("How bad is it right now?")).toBeVisible();
});

test("I'm bored: picks from Day 2 and the Plan page come first, ideas fit the time of day", async ({ page }) => {
  test.setTimeout(90_000);
  await onboard(page);
  await page.goto(u("/app/settings?tester=1"));
  await page.locator("summary", { hasText: "Program" }).click();
  await expect(page.getByRole("switch", { name: /Tester mode/ })).toBeChecked();
  await page.goto(u("/app/session"));
  await runIntro(page);
  await page.goto(u("/app/session"));
  await runProgramDay(page);
  await expect(page.getByText("Tomorrow · Day 2")).toBeVisible();
  // Day 2: jobs, top 3, then what to do instead when boredom is the job.
  await page.goto(u("/app/session"));
  await expect(page.locator("article h1")).toHaveText("What it does for you");
  await playLessonCards(page);
  await page.getByRole("radiogroup").getByRole("radio").first().click();
  await page.getByRole("button", { name: "To the exercise" }).click();
  const ex = page.locator('[data-step="exercise"]');
  for (let k = 0; k < 4; k++) await ex.locator('button[aria-pressed="false"]').first().click();
  await ex.getByRole("button", { name: "Continue" }).click();
  for (let k = 0; k < 3; k++) await ex.locator('button[aria-pressed="false"]').first().click();
  await ex.getByRole("button", { name: "Continue" }).click();
  await expect(ex.getByText("When boredom is the job, what will you do instead?")).toBeVisible();
  await ex.getByRole("button", { name: "Go for a walk" }).click();
  await expect(ex.getByRole("button", { name: "Save and continue" })).toBeDisabled();
  await ex.getByLabel("Your own (optional)").fill("Practice guitar");
  await ex.getByRole("button", { name: "Add", exact: true }).click();
  await ex.getByRole("button", { name: "Save and continue" }).click();
  await expect(ex).toHaveCount(0);
  // The Plan page shows and edits them.
  await page.goto(u("/app/plan"));
  const bored = page.locator("#bored");
  await expect(bored.getByRole("button", { name: "Go for a walk" })).toHaveAttribute("aria-pressed", "true");
  await expect(bored).toContainText("Practice guitar");
  await bored.getByRole("button", { name: "Call or text a friend" }).click();
  // Wait for the pick to be saved before leaving the page.
  await expect(bored.getByRole("button", { name: "Call or text a friend" })).toHaveAttribute("aria-pressed", "true");
  await page.waitForTimeout(300);
  // Midday: their picks first, then daytime ideas, nothing about bed.
  await page.clock.install({ time: new Date("2026-06-01T13:00:00") });
  await page.goto(u("/app/urge"));
  await rateUrge(page, 3);
  await page.getByRole("button", { name: "Continue" }).click();
  await skipTo(page, "plan");
  await rateUrge(page, 2);
  await page.getByRole("button", { name: "Continue" }).click();
  await lockPlan(page);
  await page.getByRole("button", { name: "Stay with me" }).click();
  await page.getByRole("button", { name: "I’m bored" }).click();
  const own = page.locator("[data-bored-own] button");
  await expect(own).toHaveText(["Go for a walk", "Call or text a friend", "Practice guitar"]);
  await expect(page.locator("[data-bored-ideas]")).not.toContainText(/bed|lights out|Go for a walk/);
  await own.filter({ hasText: "Practice guitar" }).click();
  await expect(page.locator("[data-stay-plan]")).toContainText("Now: practice guitar. This stays open.");
});

test("give in: leaving mid-walk or closing mid-delay comes back to the same place", async ({ page }) => {
  await onboard(page);
  await page.clock.install();
  await page.goto(u("/app/urge"));
  // Give in before rating anything, then Close: it asks why instead of throwing the session away.
  await page.getByRole("button", { name: "I’m about to give in" }).click();
  await expect(step(page)).toHaveAttribute("data-step", "decide");
  await page.getByRole("button", { name: "Close" }).click();
  await expect(page.getByText("Wait. Why are you leaving?")).toBeVisible();
  await page.getByRole("button", { name: "Never mind, I’ll stay" }).click();
  await expect(step(page)).toHaveAttribute("data-step", "decide");
  // Walk it off, then the phone locks and the page reloads two minutes in.
  await page.getByRole("button", { name: "Walk it off while the timer runs" }).click();
  await page.getByRole("button", { name: "Start walking" }).click();
  await page.clock.fastForward(120_000);
  await page.reload();
  await expect(page.getByText("Picked up where you left off.")).toBeVisible();
  await expect(page.getByText("Keep walking. Glance at the screen whenever you like.")).toBeVisible();
  await expect(page.getByText(/^[78]:\d\d$/)).toBeVisible();
  // Leaving through the site and tapping Help now lands on the same walk too.
  await page.goto(u("/"));
  await page.getByRole("link", { name: "Having an urge? Help now" }).click();
  await expect(page.getByText("Keep walking. Glance at the screen whenever you like.")).toBeVisible();
  // Back from the walk: the delay timer kept running the whole time.
  await page.clock.fastForward(150_000);
  await page.getByRole("button", { name: "I’m back" }).click();
  await expect(step(page)).toHaveAttribute("data-step", "decide");
  await expect(page.locator("[data-decide-time]")).toHaveText(/^[56]:/);
  // A new walk starts from the beginning, not from the old clock.
  await page.getByRole("button", { name: "Walk it off while the timer runs" }).click();
  await page.getByRole("button", { name: "Start walking" }).click();
  await expect(page.getByText(/^(10:00|9:5\d)$/)).toBeVisible();
});
