import { expect, type Page } from "@playwright/test";

/** Prefixes the path the site is served under ("/urge-helper" when testing the Pages build). */
export const u = (path: string) => (process.env.E2E_BASE ?? "") + path;

/** The full intake, choosing low-distress answers. Ends on Learn. */
export async function onboard(page: Page, opts: { reasons?: string; minutes?: 5 | 10 | 20 } = {}) {
  await page.goto(u("/app/onboarding"));
  await page.getByRole("button", { name: /No, I.m okay/ }).click();
  await page.getByRole("button", { name: "Start" }).click();
  for (let q = 0; q < 6; q++) await page.getByRole("radio", { name: "Sometimes" }).click();
  for (let q = 0; q < 4; q++) await page.getByRole("radiogroup").getByRole("radio").nth(1).click();
  await page.getByRole("radio", { name: /3\s+Somewhat/ }).click();
  await page.getByRole("radio", { name: /2\s+A little/ }).click();
  await page.getByRole("radio", { name: "Quit entirely" }).click();
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByRole("button", { name: "Late night" }).click();
  await page.getByRole("button", { name: "Bedroom" }).click();
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByLabel("Reason 1").fill(opts.reasons ?? "I want to sleep before midnight");
  await page.getByRole("radio", { name: "Health" }).click();
  await page.getByRole("button", { name: "See my plan" }).click();
  if (opts.minutes) await page.getByRole("radiogroup", { name: "Time most days" }).getByRole("radio", { name: { 5: "About 12 min", 10: "About 15 min", 20: "About 25 min" }[opts.minutes] }).click();
  await page.getByRole("button", { name: "This looks right" }).click();
  await page.getByRole("button", { name: "Continue" }).click(); // discreet
  await page.getByRole("button", { name: /I'll do it later|Continue/ }).click(); // install
  await page.getByRole("button", { name: "No, thanks" }).click();
  // Setup goes straight to the course; an account is offered later, after Day 1.
  await expect(page).toHaveURL(/\/course/);
  await expect(page.getByText("Your plan is ready.")).toBeVisible();
}

/**
 * Plays one program day start to finish, whatever its cards and exercise: answers the first
 * option on guesses, true/false, and the recall question; flips every card; fills every field.
 * Returns the end-screen text.
 */
export async function runProgramDay(page: Page, opts: { followUp?: "Yes" | "Not yet" } = {}) {
  const followUp = page.getByText("Did you do it?");
  const lessonHeading = page.locator("article h1");
  await expect(followUp.or(lessonHeading)).toBeVisible();
  if (await followUp.isVisible()) {
    await page.getByRole("button", { name: opts.followUp ?? "Yes", exact: true }).click();
    await page.locator("[data-followup] button[aria-pressed]").first().click();
    await page.getByRole("button", { name: "Today’s lesson" }).click();
  }
  await playLessonCards(page);
  // Recall question.
  await page.getByRole("radiogroup").getByRole("radio").first().click();
  await page.getByRole("button", { name: "To the exercise" }).click();
  await finishExercise(page);
}

/** The introduction (done on the same day as Day 1): lesson, one question, rating, then Start Day 1. */
export async function runIntro(page: Page, opts: { startDay1?: boolean } = {}) {
  await expect(page.getByText("Introduction", { exact: true })).toBeVisible();
  await playLessonCards(page);
  await page.getByRole("radiogroup").getByRole("radio").first().click();
  await page.getByRole("button", { name: "Continue", exact: true }).click();
  await page.getByRole("radio", { name: "Useful" }).click();
  await expect(page.getByText("Introduction done.")).toBeVisible();
  await expect(page.locator("[data-end-account]")).toHaveCount(0);
  if (opts.startDay1) await page.getByRole("button", { name: "Start Day 1" }).click();
}

export async function playLessonCards(page: Page) {
  for (let i = 0; i < 20; i++) {
    const card = page.locator("[data-card]:not([hidden])");
    const guess = card.getByRole("radio");
    if ((await guess.count()) && !(await guess.first().isDisabled())) await guess.first().click();
    const tf = card.getByRole("button", { name: "True", exact: true });
    while (await tf.count()) await tf.first().click();
    const flips = card.locator('button[aria-pressed="false"]');
    while (await flips.count()) await flips.first().click();
    const scene = card.locator('button[aria-expanded="false"]');
    if (await scene.count()) await scene.first().click();
    const sort = card.locator("[data-sort-group]").first();
    while (await sort.count()) await sort.click();
    const think = card.getByRole("button", { name: "Save my answer" });
    if (await think.count()) {
      await card.locator("textarea").fill("Late at night in bed with my phone after a long day.");
      await think.click();
    }
    const skipTry = card.getByRole("button", { name: "Skip", exact: true });
    if (await skipTry.count()) await skipTry.click();
    const watch = card.locator("[data-watch]");
    if ((await watch.count()) && !(await card.locator("[data-watch-done]").count())) {
      // A tester preview can jump to the last scene; the video then finishes on its own.
      await watch.getByRole("button", { name: /^Scene \d+$/ }).last().click();
      await expect(card.locator("[data-watch-done]")).toBeVisible({ timeout: 20_000 });
    }
    const later = card.getByRole("button", { name: "Do this later" });
    if (await later.count()) await later.click();
    const quick = page.getByRole("button", { name: "Quick question" });
    if (await quick.isVisible()) {
      await quick.click();
      break;
    }
    await page.getByRole("button", { name: "Next", exact: true }).click();
  }
}

/** Fills the day's exercise until it hands over to the next step (a practice block or the mission). */
export async function doExercise(page: Page) {
  const ex = page.locator('[data-step="exercise"]');
  const mission = page.getByRole("button", { name: "Got it" });
  for (let round = 0; round < 25; round++) {
    // Let the last save settle, then stop once the exercise has handed over.
    await page.waitForTimeout(250);
    if ((await mission.isVisible()) || !(await ex.count())) break;
    // A timer with a way out (the 2-minute movement) is ended early.
    const early = ex.getByRole("button", { name: "Finished early" });
    if (await early.isVisible()) {
      await early.click();
      continue;
    }
    // Live practice timers (a minute of movement, then 30 s per plan pictured) run back to back in real time: wait them all out.
    const timer = ex.getByText(/\d+ seconds left/);
    if (await timer.isVisible()) {
      await expect(timer).toBeHidden({ timeout: 150_000 });
      continue;
    }
    const countdown = ex.getByRole("button", { name: /^Done in \d+s$/ });
    if (await countdown.isVisible()) await expect(ex.getByRole("button", { name: "Done", exact: true })).toBeVisible({ timeout: 15_000 });
    // Some exercises end on an optional live step (the 10-minute timer): leave it for later.
    const later = ex.getByRole("button", { name: /^Try it later$/ });
    if (await later.isVisible()) {
      await later.click();
      continue;
    }
    for (const f of await ex.locator("textarea:visible, input[type=text]:visible, input:not([type]):visible").all()) {
      const v = (await f.inputValue()).trim();
      // Empty, or only a starter like "Play it forward:" that still needs an answer.
      if (!v || v.endsWith(":")) await f.fill(`${v ? `${v} ` : ""}A test answer`);
      // A template with a blank still to fill ("I value ___").
      else if (v.includes("___")) await f.fill(v.replace(/_{3,}/g, "honesty"));
    }
    // A tap on a slider commits its value (as a real touch does), then set it.
    for (const r of await ex.locator("input[type=range]:visible").all()) {
      await r.click();
      await r.fill("6");
    }
    const ruler = ex.getByRole("radiogroup", { name: "0 to 10" });
    if ((await ruler.isVisible()) && !(await ruler.locator('[aria-checked="true"]').count())) {
      await ruler.getByRole("radio", { name: "6", exact: true }).click();
      continue;
    }
    for (const add of await ex.getByRole("button", { name: "Add", exact: true }).all()) if (await add.isEnabled()) await add.click();
    // Every choice group with nothing picked yet gets its first option.
    for (const group of await ex.locator('[role="radiogroup"]:visible').all()) {
      if (await group.locator('[role="radio"][aria-checked="true"]').count()) continue;
      const first = group.locator('[role="radio"]:not([disabled])').first();
      if (await first.count()) await first.click();
    }
    for (let k = 0; k < 5; k++) {
      const pressable = ex.locator('button[aria-pressed="false"]:not([disabled])');
      if (!(await pressable.count())) break;
      await pressable.first().click();
    }
    const save = ex.getByRole("button", { name: /^(Save and continue|Continue|Seal the letter|Save my plan|Save my exit plan|Next link|I walked it|Save list|Start 2 minutes|Finished early|Done, now make it sound like me|Save record|Done)$/ }).last();
    if (!(await save.count())) continue;
    // A timed "Done" (a skill run in practice mode) enables after a few seconds.
    if ((await save.textContent())?.trim() === "Done") await expect(save).toBeEnabled({ timeout: 15_000 });
    // Lists of choices as plain buttons (put your skills in order): pick the first two.
    if (!(await save.isEnabled())) {
      const items = ex.locator("li > button:not([disabled]):not([aria-label^=\"Remove \"])");
      for (let k = 0; k < Math.min(2, await items.count()); k++) await items.nth(k).click();
    }
    // Choices can reveal new fields (an answer per thought, an action for the lowest area): fill
    // them on the next round. If it never enables, the mission check after this fails.
    if (!(await save.isEnabled())) continue;
    await save.click();
  }
}

async function finishExercise(page: Page) {
  const mission = page.getByRole("button", { name: "Got it" });
  await doExercise(page);
  // Practice blocks (10 or 20 minutes a day) can each be skipped.
  const skipBlock = page.getByRole("button", { name: "Skip this one" });
  for (let k = 0; k < 3 && !(await mission.isVisible()); k++) {
    if (await skipBlock.isVisible()) await skipBlock.click();
    await page.waitForTimeout(150);
  }
  await mission.click();
  await page.getByRole("button", { name: "Skip" }).click();
  await page.getByRole("radio", { name: "Useful" }).click();
  await expect(page.getByText(/^Day \d+ (done|previewed)\.$/)).toBeVisible();
}

/** Urge session: sets the 0–10 dial with the keyboard. */
export async function rateUrge(page: Page, n: number) {
  const slider = page.getByRole("slider").filter({ visible: true });
  await slider.focus();
  for (let i = 0; i <= n; i++) await page.keyboard.press("ArrowRight");
  await expect(slider).toHaveAttribute("aria-valuenow", String(n));
}

/** Presses and holds a hold-to-confirm button. Needs page.clock.install() first. */
export async function holdButton(page: Page, name: string | RegExp, ms = 1200) {
  const b = page.getByRole("button", { name }).filter({ visible: true });
  await b.focus();
  await page.keyboard.down("Enter");
  await page.clock.fastForward(ms + 100);
  await page.clock.fastForward(600);
  await page.keyboard.up("Enter");
}

/** Urge session: taps Skip until the given step shows. */
export async function skipTo(page: Page, step: string) {
  const root = page.locator("[data-urge-session]");
  for (let i = 0; i < 30; i++) {
    const at = await root.getAttribute("data-step");
    if (at === step) return;
    const skip = page.getByRole("button", { name: "Skip", exact: true });
    if (await skip.isVisible()) await skip.click();
    else if (at === "away") await page.getByRole("button", { name: "Done, I moved" }).click();
    else if (at === "why") {
      // Trigger (first one), then thoughts (none), then truths.
      const none = page.getByRole("button", { name: "None of these" });
      if (await none.isVisible()) await none.click();
      else {
        const first = page.getByRole("group").getByRole("button").first();
        if (await first.isVisible()) await first.click();
        await page.getByRole("button", { name: "Continue" }).click();
      }
    } else await expect(skip).toBeVisible();
  }
  await expect(root).toHaveAttribute("data-step", step);
}

/** The end of a session: phone, next hour, if it comes back, then the hold. */
export async function lockPlan(page: Page, phone = "In another room", next = "Read", back = "Change rooms") {
  await page.getByRole("button", { name: phone }).click();
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByRole("button", { name: next }).click();
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByRole("button", { name: back }).click();
  await holdButton(page, "Hold to lock it in");
}
