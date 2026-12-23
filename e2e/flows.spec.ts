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
  await page.goto(u("/app/today"));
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
  await page.goto(u("/app/today"));
  await expect(page).toHaveURL(/\/course/);
});

test("slip protocol keeps clean days, saves a plan, and marks the evening", async ({ page }) => {
  // Evening, so the evening check-in is open at the end.
  await page.clock.setFixedTime(new Date(2026, 11, 23, 21, 0));
  await onboard(page);
  // The look back. Opened cold, it offers the reset first.
  await page.goto(u("/app/slip"));
  await expect(page.getByText("You came back. That’s the part that matters.")).toBeVisible();
  await expect(page.getByRole("link", { name: "Reset the next hour first" })).toHaveAttribute("href", /\/slipped/);
  await expect(page.getByText(/doesn.t erase your progress/)).toBeVisible();
  await expect(page.getByText(/mostly taps/)).toHaveCount(0);
  // Fresh user: no "0 clean days" card (no zero counters).
  await expect(page.getByText("total clean days. Still yours.")).toHaveCount(0);
  await page.getByRole("button", { name: "Continue" }).click();
  // What happened is typed first; the tiles are quick tags for the plan.
  await expect(page.getByRole("button", { name: "Continue" })).toBeDisabled();
  await page.getByLabel("Tell it start to finish, in your own words").fill("Couldn't sleep, scrolled in bed, and it went from there.");
  await page.getByRole("radio", { name: "Bedroom" }).click();
  await page.getByRole("radio", { name: "Lonely" }).click();
  await page.getByRole("radio", { name: "Phone", exact: true }).click();
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByRole("radio", { name: "No plan for this situation" }).click();
  await page.getByLabel("In your own words (optional)").fill("Phone was on the nightstand.");
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByLabel("If")).toHaveValue(/bedroom/);
  await page.getByRole("button", { name: "Save plan" }).click();
  await expect(page.getByText("Back on track.")).toBeVisible();
  const body = await page.locator("body").innerText();
  expect(body).not.toMatch(/start over|reset to 0|0 days/i);
  await page.goto(u("/app/plan"));
  await expect(page.getByText(/I'm in the bedroom/).first()).toBeVisible();
  await page.goto(u("/app/checkin/evening"));
  await expect(page.getByRole("radio", { name: "Yes, I slipped" })).toHaveAttribute("aria-checked", "true");
  const slips = await page.evaluate(
    () =>
      new Promise<{ story?: string; missingNote?: string }[]>((res) => {
        const r = indexedDB.open("helper");
        r.onsuccess = () => {
          const q = r.result.transaction("slips").objectStore("slips").getAll();
          q.onsuccess = () => res(q.result);
        };
      }),
  );
  expect(slips[0]).toMatchObject({ story: "Couldn't sleep, scrolled in bed, and it went from there.", missingNote: "Phone was on the nightstand." });
});

test("slip protocol: 'I chose to do it' asks what tipped it and plans for the moment of deciding", async ({ page }) => {
  await onboard(page);
  await page.goto(u("/app/slip"));
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByLabel("Tell it start to finish, in your own words").fill("Bored after work. Nothing was wrong, I just went for it.");
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByRole("radio", { name: "Nothing was missing. I chose to do it." }).click();
  await expect(page.getByText("That’s the honest answer, and the most useful one.")).toBeVisible();
  await page.getByLabel("What did you tell yourself right before you decided?").fill("“I deserve it.”");
  await page.getByLabel("What were you hoping it would give you?").fill("Something to do");
  await expect(page.getByText(/Did it give you that, and for how long/)).toBeVisible();
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByText("This one is for the moment of deciding.", { exact: false })).toBeVisible();
  await expect(page.getByLabel("If")).toHaveValue('I catch myself thinking "I deserve it"');
  await expect(page.getByLabel("Then")).toHaveValue(/I'm about to give in/);
  await page.getByRole("button", { name: "Save plan" }).click();
  await expect(page.getByText("Back on track.")).toBeVisible();
  await expect(page.getByText(/pushes the decision back 10 minutes/)).toBeVisible();
});

test("morning and evening check-ins complete", async ({ page }) => {
  // Check-ins open by the clock: morning 4 AM to noon, evening 6 PM to 4 AM.
  await page.clock.setFixedTime(new Date(2026, 11, 23, 8, 0));
  await onboard(page);
  // Check-ins live in Me.
  await page.getByRole("link", { name: "Me", exact: true }).first().click();
  await expect(page.getByRole("heading", { name: "Today", exact: true })).toBeVisible();
  await expect(page.locator("[data-hero]")).toBeVisible();
  await expect(page.locator('[data-step="morning"]')).toHaveAttribute("data-state", "current");
  await expect(page.locator('[data-step="evening"]')).toContainText("Opens at 6 PM");
  await page.locator('[data-step="morning"]').getByRole("link", { name: "Check in" }).click();
  await page.getByRole("radio", { name: "Good", exact: true }).click();
  await page.getByRole("radio", { name: "6 to 8 hours" }).click();
  await page.getByRole("button", { name: "Tonight, in bed with my phone" }).click();
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByLabel("If", { exact: true })).toHaveValue("it's tonight, in bed with my phone");
  await page.getByLabel("Then", { exact: true }).fill("the phone goes on the charger in the hall");
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByRole("radio", { name: "6", exact: true }).click();
  await page.getByRole("button", { name: "Check in" }).click();
  await expect(page.getByRole("heading", { name: "Your day is planned." })).toBeVisible();
  await expect(page.locator("[data-checkin-result]")).toContainText("If it's tonight, in bed with my phone, then the phone goes on the charger in the hall.");
  await page.getByRole("button", { name: "Done" }).click();
  await expect(page).toHaveURL(/\/me/, { timeout: 10_000 });
  await expect(page.locator('[data-step="morning"]')).toHaveAttribute("data-state", "done");
  await expect(page.locator('[data-step="morning"]')).toContainText("risk at 6/10");
  // Evening, at 9 PM: the morning plan comes back first.
  await page.clock.setFixedTime(new Date(2026, 11, 23, 21, 0));
  await page.goto(u("/app/checkin/evening"));
  await expect(page.getByText("the phone goes on the charger in the hall")).toBeVisible();
  await page.getByRole("radio", { name: "The moment didn't come" }).click();
  await page.getByRole("radio", { name: "No", exact: true }).click();
  await page.getByRole("radio", { name: "Good", exact: true }).click();
  await page.getByRole("radio", { name: "None" }).click();
  await expect(page.getByRole("heading", { name: /What kept it clear/ })).toBeVisible();
  await page.getByLabel("What kept it clear").fill("Gym after work");
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByRole("button", { name: "Skip" }).click();
  await page.getByRole("button", { name: "Skip" }).click();
  await page.getByLabel("One win").fill("Went to bed on time");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.locator("[data-checkin-result]")).toContainText("This morning you put the risk of a slip at 6/10, and you held.");
  await expect(page.locator("[data-checkin-result]")).toContainText("+15 light");
  await page.getByRole("button", { name: "Done" }).click();
  await expect(page).toHaveURL(/\/me/, { timeout: 10_000 });
  await expect(page.locator('[data-step="evening"]')).toHaveAttribute("data-state", "done");
  await expect(page.getByText("today's win: Went to bed on time")).toBeVisible();
  // Progress shows the clean day on the calendar.
  await page.goto(u("/app/progress"));
  await expect(page.getByRole("img", { name: /: clean$/ })).toHaveCount(1);
});

test("Day 1 runs lesson cards, question, exercise, mission, reflection, rating; one a day", async ({ page }) => {
  await onboard(page);
  await page.goto(u("/app/session"));
  // The introduction comes first, on the same day, and leads straight into Day 1.
  await expect(page.getByRole("heading", { name: "Start here" })).toBeVisible();
  await expect(page.getByText(/about 10 to 15 minutes/).first()).toBeVisible();
  await runIntro(page, { startDay1: true });
  await expect(page.getByRole("heading", { name: "Your first urge plan" })).toBeVisible();
  // An honest length, and the promise that leaving keeps your place.
  await expect(page.locator("[data-day-minutes]")).toHaveText(/About 1[0-6] minutes · your place saves as you go/);
  const next = page.getByRole("button", { name: "Next", exact: true });
  // True or false: Next waits until every statement is answered; a wrong answer shows why.
  await expect(next).toBeDisabled();
  await page.getByRole("button", { name: "True", exact: true }).first().click();
  await expect(page.getByText("Not quite: false.")).toBeVisible();
  await page.getByRole("button", { name: "False", exact: true }).first().click();
  await page.getByRole("button", { name: "True", exact: true }).first().click();
  await expect(page.getByLabel("6 light earned this session")).toBeVisible();
  await next.click();
  await next.click();
  // A number from the research; sources live on The science page, not in the card.
  await expect(page.getByText(/studies with over 2,000 people/)).toBeVisible();
  await expect(page.getByText(/^Source:/)).toHaveCount(0);
  await next.click();
  // Why it's hard to stop: the relief-and-regret loop.
  await expect(page.getByText(/Why it's hard to stop is no mystery/)).toBeVisible();
  await next.click();
  // Think it through: a real written answer about their own life, then something to compare it with.
  await expect(page.locator("[data-card]:not([hidden])").getByText("Think it through")).toBeVisible();
  await expect(next).toBeDisabled();
  const save = page.getByRole("button", { name: "Save my answer" });
  await page.getByRole("textbox", { name: /What was happening in the hour before/ }).fill("in bed");
  await expect(save).toBeDisabled();
  await page.getByRole("textbox", { name: /What was happening in the hour before/ }).fill("Late, in bed, phone in hand, stressed about work.");
  await save.click();
  await expect(page.locator("[data-card]:not([hidden])").getByText("Another way to look at it")).toBeVisible();
  await expect(page.getByText(/your pattern's fingerprint/)).toBeVisible();
  await next.click();
  await next.click();
  // Three moves that work from day one: flip each.
  const flips = page.locator('[data-card]:not([hidden]) button[aria-pressed="false"]');
  while (await flips.count()) await flips.first().click();
  await expect(page.getByText(/You decide after, not now/)).toBeVisible();
  await next.click();
  // Guess first: a wrong guess shows the answer and costs nothing.
  await expect(next).toBeDisabled();
  await page.getByRole("radio", { name: "At random, with no pattern" }).click();
  await expect(page.getByText(/A hard moment you can see coming is one you can plan for/)).toBeVisible();
  await next.click();
  // Your move: nothing is scored, Next waits for one pick, and the other paths stay open to explore.
  await expect(next).toBeDisabled();
  await page.getByRole("button", { name: "Put the phone on the charger across the room and get up" }).click();
  await expect(page.getByText(/the easy path is gone/)).toBeVisible();
  await expect(page.getByText("Tap the others to see where they lead.")).toBeVisible();
  await page.getByRole("button", { name: "Wait and see how strong it gets" }).click();
  await expect(page.getByText(/Waiting hands the decision to the urge/)).toBeVisible();
  await next.click();
  // The key line is set apart.
  await expect(page.locator("[data-card]:not([hidden]) [data-key-line]")).toHaveText("A plan made now, while you're calm, beats a decision made at full strength.");
  await next.click();
  await page.getByRole("textbox", { name: /What's the first thing you physically do/ }).fill("Phone to the kitchen charger, then I get up for water.");
  await page.getByRole("button", { name: "Save my answer" }).click();
  await expect(page.getByText(/something a camera could film/)).toBeVisible();
  await next.click();
  // Day 1 closes with what the next weeks look like.
  await expect(page.getByText(/Here's what the next weeks look like/)).toBeVisible();
  await page.getByRole("button", { name: "Quick question" }).click();
  // Recall question: a wrong pick shows the right answer and why, and costs nothing.
  await page.getByRole("radio", { name: "Argue with it until it goes away" }).click();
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
  await expect(page.getByLabel("16 light")).toBeVisible();
  await expect(page.getByText("Tomorrow · Day 2")).toBeVisible();
  // The next day waits, so the end screen offers Explore for anyone who wants more today.
  await expect(page.locator("[data-end-explore]")).toContainText("Keep going in Explore");
  // Today's mission is repeated on the end screen.
  await expect(page.locator("[data-end-mission]")).toContainText("Get tonight's plan ready");
  await expect(page.getByRole("button", { name: "Open your weekly chest" })).toHaveCount(0);
  // No accounts: Day 1 says progress is kept on this phone, and offers no sign-up.
  await expect(page.locator("[data-end-saved]")).toContainText("Your progress is saved on this phone");
  await expect(page.locator("[data-end-account]")).toHaveCount(0);
  // A daily calendar reminder that opens the check-in, at the evening time (9:30 PM by default).
  const reminder = page.locator("[data-calendar-reminder]");
  await expect(reminder.getByLabel("Every day at")).toHaveValue("21:30");
  await expect(reminder.locator("[data-calendar-ics]")).toHaveAttribute("href", /\/reminders\/checkin-2130\.ics$/);
  await reminder.getByLabel("Every day at").selectOption("07:00");
  await expect(reminder.locator("[data-calendar-ics]")).toHaveAttribute("href", /\/reminders\/checkin-0700\.ics$/);
  await expect(reminder.locator("[data-calendar-google]")).toHaveAttribute("href", /calendar\.google\.com.*recur=RRULE%3AFREQ%3DDAILY/);
  const ics = await page.request.get(u("/reminders/checkin-0700.ics"));
  expect(ics.ok()).toBe(true);
  expect(await ics.text()).toContain("DTSTART:20261201T070000");
  await expect(page.getByRole("link", { name: "Continue", exact: true })).toBeVisible();
  // One session a day: the next one waits for tomorrow.
  await page.goto(u("/app/session"));
  await expect(page.getByText("Done for today.")).toBeVisible();
  // Someone ready to learn more is sent on to Explore: the next step on its path, and reads for the unit.
  await expect(page.locator("[data-keep-learning]")).toBeVisible();
  await expect(page.locator("[data-keep-next]")).toHaveAttribute("data-keep-next", "read:wanting-vs-liking");
  await expect(page.locator("[data-keep-learning] [data-unit-read]")).toHaveCount(2);
  await expect(page.getByRole("link", { name: "Keep going in Explore" })).toBeVisible();
  // The mission sits on the Me tab until ticked off; doing it earns light once.
  await page.goto(u("/app/me"));
  await expect(page.getByText("Get tonight's plan ready")).toBeVisible();
  await page.getByRole("button", { name: "Mark done" }).click();
  await expect(page.getByRole("button", { name: "Done · undo" })).toBeVisible();
  await page.getByRole("button", { name: "Done · undo" }).click();
  await page.getByRole("button", { name: "Mark done" }).click();
  // Introduction 13 (10 + one right answer), Day 1 16, mission 15.
  await expect(page.locator("dd", { hasText: /^44$/ })).toBeVisible();
  await page.goto(u("/app/learn"));
  await expect(page.getByText("Your first urge plan")).toBeVisible();
  // The plan from Day 1 is in My plan, ready for the Urge button.
  await page.goto(u("/app/plan"));
  await expect(page.getByText(/it's late and I'm in bed with my phone/).first()).toBeVisible();
});

test("settings: delete everything returns to a fresh start", async ({ page }) => {
  await onboard(page);
  await page.goto(u("/app/settings"));
  await page.getByText("Backup, import, delete").click();
  await page.getByRole("button", { name: "Delete everything" }).click();
  await page.getByLabel('Type "delete" to confirm').fill("delete");
  await page.getByRole("dialog").getByRole("button", { name: "Delete everything" }).click();
  // Exactly the landing page (with trailing slashes, "/app/me/" would also end in "/").
  await expect(page).toHaveURL((url) => url.pathname === u("/"));
  await page.goto(u("/app/today"));
  await expect(page).toHaveURL(/\/onboarding/);
});

test("PIN lock: app asks for it, urge tool and help do not", async ({ page }) => {
  await onboard(page);
  await page.goto(u("/app/settings"));
  await page.locator("summary", { hasText: "Privacy" }).click();
  await page.getByRole("switch", { name: /App lock/ }).click();
  const dialog = page.getByRole("dialog");
  for (const k of ["1", "2", "3", "4"]) await dialog.getByRole("button", { name: k, exact: true }).click();
  await expect(dialog.getByText("Type it again")).toBeVisible();
  for (const k of ["1", "2", "3", "4"]) await dialog.getByRole("button", { name: k, exact: true }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByRole("switch", { name: /App lock/ })).toBeChecked();
  await page.evaluate(() => sessionStorage.clear());
  await page.goto(u("/app/today"));
  await expect(page.getByText("Enter your PIN")).toBeVisible();
  for (const k of ["9", "9", "9", "9"]) await page.getByRole("button", { name: k, exact: true }).click();
  await expect(page.getByText("That PIN didn't match. Try again.")).toBeVisible();
  for (const k of ["1", "2", "3", "4"]) await page.getByRole("button", { name: k, exact: true }).click();
  await expect(page.getByRole("link", { name: "Learn", exact: true }).first()).toBeVisible();
  await page.evaluate(() => sessionStorage.clear());
  await page.goto(u("/app/urge"));
  await expect(page.getByText("How bad is it right now?")).toBeVisible();
  // Crisis lines are never behind the PIN.
  await page.goto(u("/app/help"));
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
  await page.goto(u("/app/urge"));
  await expect(page.getByText("How bad is it right now?")).toBeVisible();
  // Crisis lines are never behind the PIN.
  await page.goto(u("/app/help"));
  await expect(page.getByText("988 Suicide & Crisis Lifeline").first()).toBeVisible();
  await expect(page.getByText("Enter your PIN")).toHaveCount(0);
  await page.goto(u("/app/course"));
  await expect(page.getByRole("link", { name: /\. Start$/ })).toBeVisible();
  await context.setOffline(false);
});

test("Me: settings sections start closed and open from a #link", async ({ page }) => {
  await onboard(page);
  await page.goto(u("/app/me"));
  // Settings live behind the gear, not on Me itself.
  await expect(page.locator("summary", { hasText: "Program" })).toHaveCount(0);
  await page.getByRole("link", { name: "Settings", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Settings", level: 1 })).toBeVisible();
  await expect(page.getByRole("button", { name: "Delete everything" })).toBeHidden();
  await page.goto(u("/app/settings#data"));
  await expect(page.getByRole("button", { name: "Delete everything" })).toBeVisible();
  await page.locator("summary", { hasText: "Program" }).click();
  await expect(page.getByRole("switch", { name: /Pause the course/ })).toBeVisible();
});

test("Help: therapy leads normally; crisis lines lead after a distress signal", async ({ page }) => {
  await page.goto(u("/app/help"));
  const headings = page.getByRole("heading", { level: 2 });
  await expect(headings.first()).toHaveText("When to see a professional");
  await expect(page.getByRole("link", { name: "Call 988" })).toHaveAttribute("href", "tel:988");
  await expect(page.getByRole("link", { name: "Text 988" })).toHaveAttribute("href", "sms:988");
  await page.goto(u("/app/help?from=checkin"));
  await expect(headings.first()).toHaveText(/in crisis/);
});
