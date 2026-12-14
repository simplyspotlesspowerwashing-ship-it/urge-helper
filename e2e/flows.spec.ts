import { expect, test } from "@playwright/test";
import { onboard, u, runIntro } from "./helpers";

test("landing page explains and links to start, with no fake numbers", async ({ page }) => {
  await page.goto(u("/"));
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  const text = await page.locator("body").innerText();
  expect(text).not.toMatch(/!/);
  expect(text).not.toMatch(/\b\d{1,3},\d{3}\+? (users|people)\b/i);
  await page.getByRole("link", { name: /start/i }).first().click();
  await expect(page).toHaveURL(/\/onboarding/);
});

test("no age question: the app opens straight into onboarding", async ({ page }) => {
  await page.goto(u("/today"));
  await expect(page).toHaveURL(/\/onboarding/);
  await page.goto(u("/start"));
  await expect(page).toHaveURL(/\/onboarding/);
  await expect(page.getByText(/year you were born/i)).toHaveCount(0);
});

test("onboarding builds a plan and Learn shows the first level", async ({ page }) => {
  await onboard(page);
  await expect(page.getByRole("link", { name: /\. Start$/ })).toBeVisible();
  // The draft is cleared: reloading lands on Learn, not mid-intake.
  await page.reload();
  await expect(page).toHaveURL(/\/course/);
  // The old Today address still works.
  await page.goto(u("/today"));
  await expect(page).toHaveURL(/\/course/);
});

test("urge review: rating drops to a win and is logged", async ({ page }) => {
  await onboard(page);
  await page.clock.install();
  await page.getByRole("link", { name: "Urge" }).click();
  await expect(page.getByText("How strong is the urge right now?")).toBeVisible();
  await page.getByRole("radio", { name: "8" }).click();
  await page.getByRole("button", { name: "Yes, I can move" }).click();
  await expect(page.getByText("Squats")).toBeVisible();
  for (let i = 0; i < 4; i++) await page.getByRole("button", { name: /^(Next round|Done)$/ }).click();
  // Why step (reasons from intake), then rate again.
  await expect(page.getByText("I want to sleep before midnight").filter({ visible: true })).toBeVisible();
  await page.clock.fastForward(6_000);
  await page.getByRole("button", { name: "Done", exact: true }).click();
  await page.getByRole("radio", { name: "3" }).click();
  await expect(page.getByText("You rode it out.")).toBeVisible();
  await expect(page.getByText("That's 1 urge ridden out on this device. It went from 8 to 3.")).toBeVisible();
  await page.getByRole("radio", { name: "Bored" }).click();
  await expect(page.getByRole("radio", { name: "Bored" })).toHaveAttribute("aria-checked", "true");
  await page.getByRole("link", { name: "Done" }).click();
  // Three tabs: Learn, Explore and Me. Progress is reached from Me.
  await expect(page.getByRole("navigation", { name: "Main" }).getByRole("link")).toHaveText(["Learn", "Explore", "Me"]);
  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Me" }).click();
  await page.getByRole("navigation", { name: "Quick actions" }).getByRole("link", { name: "Progress" }).click();
  await expect(page.getByText(/urges? ridden out/).first()).toBeVisible();
  await page.getByRole("link", { name: "Me", exact: true }).first().click();
  await expect(page).toHaveURL(/\/me/);
});

test("urge review: still strong leads to escalation, second skill, then compassion and help", async ({ page }) => {
  await onboard(page);
  await page.clock.install();
  await page.goto(u("/urge"));
  await page.getByRole("radio", { name: "9" }).click();
  await page.getByRole("button", { name: "Not right now" }).click();
  // The memory grid: watch, then it waits for taps; it can be finished after a minute.
  await expect(page.getByText("Watch the pattern")).toBeVisible();
  await expect(page.getByRole("group", { name: "Memory grid" }).getByRole("button")).toHaveCount(16);
  await page.clock.fastForward(61_000);
  await page.getByRole("button", { name: "I’m done" }).click();
  await page.clock.fastForward(6_000);
  await page.getByRole("button", { name: "Done", exact: true }).click();
  await page.getByRole("radio", { name: "8" }).click();
  await expect(page.getByText("Still strong. That happens. Pick one more.")).toBeVisible();
  // The step chosen at intake ("Go outside", by default) comes first.
  await expect(page.locator("[aria-live=polite] button").first()).toContainText("Change where you are");
  await page.getByRole("button", { name: /Wait 10 minutes/ }).click();
  await page.getByRole("button", { name: "Start 10 minutes" }).click();
  await page.clock.fastForward(61_000);
  await page.getByRole("button", { name: /It.s passed/ }).click();
  await page.getByRole("radio", { name: "8" }).click();
  await expect(page.getByText("This one is hard. You stayed with it, and that counts.")).toBeVisible();
  await expect(page.getByText(/guilt|failed|start over/i)).toHaveCount(0);
  await page.getByRole("link", { name: "Help and support" }).click();
  await expect(page.getByText("988 Suicide & Crisis Lifeline").first()).toBeVisible();
});

test("leaving the urge review asks one optional tap", async ({ page }) => {
  await onboard(page);
  await page.goto(u("/urge"));
  await page.getByRole("radio", { name: "6" }).click();
  await page.getByRole("button", { name: "Leave" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByRole("button", { name: "It passed" }).click();
  await expect(page).toHaveURL(/\/course/);
});

test("slip protocol keeps clean days, saves a plan, and marks the evening", async ({ page }) => {
  await onboard(page);
  await page.goto(u("/urge"));
  await page.getByRole("link", { name: "I already slipped" }).click();
  await expect(page.getByText("A slip is part of most recoveries.")).toBeVisible();
  await expect(page.getByText(/doesn.t erase your progress/)).toBeVisible();
  // Fresh user: no "0 clean days" card (no zero counters).
  await expect(page.getByText("total clean days. Still yours.")).toHaveCount(0);
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByRole("radio", { name: "Bedroom" }).click();
  await page.getByRole("radio", { name: "Lonely" }).click();
  await page.getByRole("radio", { name: "Phone", exact: true }).click();
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByRole("radio", { name: "No plan for this situation" }).click();
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByLabel("If")).toHaveValue(/bedroom/);
  await page.getByRole("button", { name: "Save plan" }).click();
  await expect(page.getByText("Back on track.")).toBeVisible();
  const body = await page.locator("body").innerText();
  expect(body).not.toMatch(/start over|reset to 0|0 days/i);
  await page.goto(u("/plan"));
  await expect(page.getByText(/I'm in the bedroom/).first()).toBeVisible();
  await page.goto(u("/checkin/evening"));
  await expect(page.getByRole("radio", { name: "Yes, I slipped" })).toHaveAttribute("aria-checked", "true");
});

test("morning and evening check-ins complete", async ({ page }) => {
  await onboard(page);
  // Check-ins live in Me.
  await page.getByRole("link", { name: "Me", exact: true }).first().click();
  await expect(page.getByRole("heading", { name: "Today", exact: true })).toBeVisible();
  await expect(page.locator("[data-hero]")).toBeVisible();
  await expect(page.locator('[data-step="morning"]')).toHaveAttribute("data-state", "current");
  // Morning: one question per screen, then the plan and Check in.
  await page.locator('[data-step="morning"]').getByRole("link", { name: "Check in" }).click();
  await page.getByRole("radio", { name: "Good", exact: true }).click();
  await page.getByRole("radio", { name: "6 to 8 hours" }).click();
  await page.getByRole("radio", { name: /A few risky moments/ }).click();
  await page.getByRole("button", { name: "Check in" }).click();
  await expect(page).toHaveURL(/\/me/, { timeout: 10_000 });
  await expect(page.locator('[data-step="morning"]')).toHaveAttribute("data-state", "done");
  // Next up is today's lesson, or the evening check-in once the lesson is done.
  await expect(page.locator('[data-state="current"]')).toHaveAttribute("data-step", /^(lesson|evening)$/);
  // Evening.
  await page.goto(u("/checkin/evening"));
  await page.getByRole("radio", { name: "No", exact: true }).click();
  await page.getByRole("radio", { name: "None" }).click();
  await page.getByLabel("One win").fill("Went to bed on time");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page).toHaveURL(/\/me/, { timeout: 10_000 });
  await expect(page.locator('[data-step="evening"]')).toHaveAttribute("data-state", "done");
  await expect(page.getByText("today's win: Went to bed on time")).toBeVisible();
  // Progress shows the clean day on the calendar.
  await page.goto(u("/progress"));
  await expect(page.getByRole("img", { name: /: clean$/ })).toHaveCount(1);
});

test("Day 1 runs lesson cards, question, exercise, mission, reflection, rating; one a day", async ({ page }) => {
  await onboard(page);
  await page.goto(u("/session"));
  // The introduction comes first, on the same day, and leads straight into Day 1.
  await expect(page.getByRole("heading", { name: "Start here" })).toBeVisible();
  await expect(page.getByText(/about three minutes/)).toBeVisible();
  await runIntro(page, { startDay1: true });
  await expect(page.getByRole("heading", { name: "Your first urge plan" })).toBeVisible();
  const next = page.getByRole("button", { name: "Next", exact: true });
  // True or false: Next waits until every statement is answered; a wrong answer shows why.
  await expect(next).toBeDisabled();
  await page.getByRole("button", { name: "True", exact: true }).first().click();
  await expect(page.getByText("Not quite: false.")).toBeVisible();
  await page.getByRole("button", { name: "False", exact: true }).first().click();
  await page.getByRole("button", { name: "True", exact: true }).first().click();
  await expect(page.getByLabel("10 light earned this session")).toBeVisible();
  await next.click();
  await next.click();
  // A number from the research; sources live on The science page, not in the card.
  await expect(page.getByText(/studies with over 2,000 people/)).toBeVisible();
  await expect(page.getByText(/^Source:/)).toHaveCount(0);
  await next.click();
  await next.click();
  // Three moves that work from day one: flip each.
  const flips = page.locator('[data-card]:not([hidden]) button[aria-pressed="false"]');
  while (await flips.count()) await flips.first().click();
  await expect(page.getByText(/Most urges have weakened or passed by then/)).toBeVisible();
  await next.click();
  // The key line is set apart.
  await expect(page.locator("[data-card]:not([hidden]) [data-key-line]")).toHaveText("A plan made now, while you're calm, beats a decision made at full strength.");
  await page.getByRole("button", { name: "Quick question" }).click();
  // Recall question: a wrong pick shows the right answer and why, and costs nothing.
  await page.getByRole("radio", { name: "Make it go away" }).click();
  await expect(page.getByText("Not quite.")).toBeVisible();
  await page.getByRole("button", { name: "To the exercise" }).click();
  // The first if-then plan: riskiest moment plus first move, saved for the Urge button.
  await expect(page.getByRole("button", { name: "Save my plan" })).toBeDisabled();
  await page.getByRole("radio", { name: "Late at night, in bed" }).click();
  await page.getByRole("radio", { name: "Phone goes in another room" }).click();
  await expect(page.locator("[data-first-plan]")).toHaveText("If it's late and I'm in bed with my phone, then I put the phone in another room.");
  await page.getByRole("button", { name: "Save my plan" }).click();
  // The default plan is 10 minutes a day: one practice block, which can be skipped.
  await expect(page.locator('[data-step="practice"]')).toBeVisible();
  await page.getByRole("button", { name: "Skip this one" }).click();
  // Today's mission, then the reflection and rating.
  await expect(page.getByRole("heading", { name: "Get tonight's plan ready" })).toBeVisible();
  await page.getByRole("button", { name: "Got it" }).click();
  await page.getByLabel("One line is enough").fill("Sleep before midnight");
  await page.getByRole("button", { name: "Save" }).click();
  await page.getByRole("radio", { name: "Useful" }).click();
  await expect(page.getByText("Day 1 done.")).toBeVisible();
  await expect(page.getByLabel("20 light")).toBeVisible();
  await expect(page.getByText("Tomorrow · Day 2")).toBeVisible();
  // Today's mission is repeated on the end screen.
  await expect(page.locator("[data-end-mission]")).toContainText("Get tonight's plan ready");
  await expect(page.getByRole("button", { name: "Open your weekly chest" })).toHaveCount(0);
  // One session a day: the next one waits for tomorrow.
  await page.goto(u("/session"));
  await expect(page.getByText("Done for today.")).toBeVisible();
  // The mission sits on the Me tab until ticked off; doing it earns light once.
  await page.goto(u("/me"));
  await expect(page.getByText("Get tonight's plan ready")).toBeVisible();
  await page.getByRole("button", { name: "Mark done" }).click();
  await expect(page.getByRole("button", { name: "Done · undo" })).toBeVisible();
  await page.getByRole("button", { name: "Done · undo" }).click();
  await page.getByRole("button", { name: "Mark done" }).click();
  // Introduction 15 (10 + one right answer), Day 1 20, mission 5.
  await expect(page.locator("dd", { hasText: /^40$/ })).toBeVisible();
  await page.goto(u("/learn"));
  await expect(page.getByText("Your first urge plan")).toBeVisible();
  // The plan from Day 1 is in My plan, ready for the Urge button.
  await page.goto(u("/plan"));
  await expect(page.getByText(/it's late and I'm in bed with my phone/).first()).toBeVisible();
});

test("settings: delete everything returns to a fresh start", async ({ page }) => {
  await onboard(page);
  await page.goto(u("/settings"));
  await page.getByText("Backup, import, delete").click();
  await page.getByRole("button", { name: "Delete everything" }).click();
  await page.getByLabel('Type "delete" to confirm').fill("delete");
  await page.getByRole("dialog").getByRole("button", { name: "Delete everything" }).click();
  // Exactly the landing page (with trailing slashes, "/me/" would also end in "/").
  await expect(page).toHaveURL((url) => url.pathname === u("/"));
  await page.goto(u("/today"));
  await expect(page).toHaveURL(/\/onboarding/);
});

test("PIN lock: app asks for it, urge tool and help do not", async ({ page }) => {
  await onboard(page);
  await page.goto(u("/settings"));
  await page.locator("summary", { hasText: "Privacy" }).click();
  await page.getByRole("switch", { name: /App lock/ }).click();
  const dialog = page.getByRole("dialog");
  for (const k of ["1", "2", "3", "4"]) await dialog.getByRole("button", { name: k, exact: true }).click();
  await expect(dialog.getByText("Type it again")).toBeVisible();
  for (const k of ["1", "2", "3", "4"]) await dialog.getByRole("button", { name: k, exact: true }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByRole("switch", { name: /App lock/ })).toBeChecked();
  await page.evaluate(() => sessionStorage.clear());
  await page.goto(u("/today"));
  await expect(page.getByText("Enter your PIN")).toBeVisible();
  for (const k of ["9", "9", "9", "9"]) await page.getByRole("button", { name: k, exact: true }).click();
  await expect(page.getByText("That PIN didn't match. Try again.")).toBeVisible();
  for (const k of ["1", "2", "3", "4"]) await page.getByRole("button", { name: k, exact: true }).click();
  await expect(page.getByRole("link", { name: "Learn", exact: true }).first()).toBeVisible();
  await page.evaluate(() => sessionStorage.clear());
  await page.goto(u("/urge"));
  await expect(page.getByText("How strong is the urge right now?")).toBeVisible();
  // Crisis lines are never behind the PIN.
  await page.goto(u("/help"));
  await expect(page.getByText("988 Suicide & Crisis Lifeline").first()).toBeVisible();
  await expect(page.getByText("Enter your PIN")).toHaveCount(0);
});

test("works offline once loaded: urge tool and learn", async ({ page, context }) => {
  await onboard(page);
  await page.evaluate(async () => {
    const reg = await navigator.serviceWorker.ready;
    // Wait for the precache to finish.
    for (let i = 0; i < 50 && !reg.active; i++) await new Promise((r) => setTimeout(r, 100));
  });
  await page.waitForTimeout(1500);
  await context.setOffline(true);
  await page.goto(u("/urge"));
  await expect(page.getByText("How strong is the urge right now?")).toBeVisible();
  // Crisis lines are never behind the PIN.
  await page.goto(u("/help"));
  await expect(page.getByText("988 Suicide & Crisis Lifeline").first()).toBeVisible();
  await expect(page.getByText("Enter your PIN")).toHaveCount(0);
  await page.goto(u("/course"));
  await expect(page.getByRole("link", { name: /\. Start$/ })).toBeVisible();
  await context.setOffline(false);
});

test("Me: settings sections start closed and open from a #link", async ({ page }) => {
  await onboard(page);
  await page.goto(u("/me"));
  // Settings live behind the gear, not on Me itself.
  await expect(page.locator("summary", { hasText: "Program" })).toHaveCount(0);
  await page.getByRole("link", { name: "Settings", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Settings", level: 1 })).toBeVisible();
  await expect(page.getByRole("button", { name: "Delete everything" })).toBeHidden();
  await page.goto(u("/settings#data"));
  await expect(page.getByRole("button", { name: "Delete everything" })).toBeVisible();
  await page.locator("summary", { hasText: "Program" }).click();
  await expect(page.getByRole("switch", { name: /Pause the course/ })).toBeVisible();
});

test("Help: therapy leads normally; crisis lines lead after a distress signal", async ({ page }) => {
  await page.goto(u("/help"));
  const headings = page.getByRole("heading", { level: 2 });
  await expect(headings.first()).toHaveText("When to see a professional");
  await expect(page.getByRole("link", { name: "Call 988" })).toHaveAttribute("href", "tel:988");
  await expect(page.getByRole("link", { name: "Text 988" })).toHaveAttribute("href", "sms:988");
  await page.goto(u("/help?from=checkin"));
  await expect(headings.first()).toHaveText(/in crisis/);
});
