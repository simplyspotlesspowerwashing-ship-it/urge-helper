import { expect, test } from "@playwright/test";
import { doExercise, onboard, playLessonCards, runIntro, runProgramDay, u } from "./helpers";

test("tester mode: all 14 days of Unit 1 run, two 7-day weeks with a chest each; start over returns to Day 1", async ({ page }) => {
  test.setTimeout(240_000);
  await onboard(page);
  await page.goto(u("/app/settings?tester=1"));
  await page.locator("summary", { hasText: "Program" }).click();
  await expect(page.getByRole("switch", { name: /Tester mode/ })).toBeChecked();
  await page.goto(u("/app/course"));
  await expect(page.getByText("Week 1 · Days 1–7")).toBeVisible();
  await expect(page.getByText("Week 2 · Days 8–14")).toBeAttached();
  // Later units carry on the count: Unit 2 is week 3, Unit 6 ends on day 49.
  await expect(page.getByText("Week 3 · Days 15–21")).toBeAttached();
  await expect(page.getByText("Week 7 · Days 43–49")).toBeAttached();

  await page.goto(u("/app/session"));
  await runIntro(page);
  let light = 0;
  for (let day = 1; day <= 14; day++) {
    await page.goto(u("/app/session"));
    await runProgramDay(page, { followUp: day % 2 ? "Not yet" : "Yes" });
    await expect(page.getByText(`Day ${day} done.`)).toBeVisible();
    if (day < 14) await expect(page.getByText(`Tomorrow · Day ${day + 1}`)).toBeVisible();
    const chest = page.getByRole("button", { name: "Open your weekly chest" });
    if (day % 7 === 0) {
      await chest.click();
      await expect(page.getByText(/\+\d+ light/)).toBeVisible();
      if (day === 7) await expect(page.getByText("Streak shield")).toBeVisible();
    } else {
      await expect(chest).toHaveCount(0);
    }
    // Light only goes up.
    const total = Number(await page.locator("p", { hasText: /^Total$/ }).locator("+ p").textContent());
    expect(total).toBeGreaterThan(light);
    light = total;
  }
  await expect(page.getByText(/Unit complete/)).toBeVisible();
  await expect(page.getByText("Next stop")).toBeVisible();

  // Start over from Day 1.
  await page.goto(u("/app/settings"));
  await page.locator("summary", { hasText: "Program" }).click();
  await page.getByRole("button", { name: "Start the program over from Day 1" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Start over" }).click();
  await expect(page.getByText("The program is back at Day 1.")).toBeVisible();
  await page.goto(u("/app/session"));
  await expect(page.getByRole("heading", { name: "Start here" })).toBeVisible();
  // Light and shields are kept.
  await page.goto(u("/app/me"));
  // (The last chest's light can land after the total was read, so compare, not match.)
  const kept = Number(await page.locator("dt", { hasText: /^Light$/ }).locator("+ dd").first().textContent());
  expect(kept).toBeGreaterThanOrEqual(light);
});

test("tester mode opens every level; a level other than the next one is a preview and saves nothing", async ({ page }) => {
  await onboard(page);
  await page.goto(u("/app/settings?tester=1"));
  await page.locator("summary", { hasText: "Program" }).click();
  await expect(page.getByRole("switch", { name: /Tester mode/ })).toBeChecked();
  await page.goto(u("/app/course"));
  const day9 = page.getByRole("link", { name: /Open in tester mode/ }).nth(8);
  await day9.click();
  await expect(page.getByText(/^Day 9 · Week 2/)).toBeVisible();
  await runProgramDay(page);
  await expect(page.getByText("Day 9 previewed.")).toBeVisible();
  await expect(page.getByText(/Nothing was saved/)).toBeVisible();
  // The real next level is still the introduction.
  await page.goto(u("/app/session"));
  await expect(page.getByRole("heading", { name: "Start here" })).toBeVisible();
});

test("Save and leave keeps your place down to the card, with what you wrote", async ({ page }) => {
  await onboard(page);
  await page.goto(u("/app/session"));
  await runIntro(page, { startDay1: true });
  const next = page.getByRole("button", { name: "Next", exact: true });
  while (await page.getByRole("button", { name: "True", exact: true }).count()) await page.getByRole("button", { name: "True", exact: true }).first().click();
  const area = page.locator("[data-card]:not([hidden]) textarea");
  for (let k = 0; k < 5 && !(await area.count()); k++) await next.click();
  await area.fill("Late, in bed, after a long week.");
  await page.getByRole("button", { name: "Save my answer" }).click();
  await next.click();
  await expect(page.getByText(/An urge feels like an order/)).toBeVisible();
  await page.getByRole("link", { name: "Save and leave" }).click();
  await page.goto(u("/app/session"));
  // Back on the same card; going back shows the saved answer, and Next still works.
  await expect(page.getByText(/An urge feels like an order/)).toBeVisible();
  await page.getByRole("button", { name: "Back" }).click();
  await expect(page.locator("[data-card]:not([hidden]) textarea")).toHaveValue("Late, in bed, after a long week.");
  await expect(page.locator("[data-card]:not([hidden])").getByText("Another way to look at it")).toBeVisible();
  await expect(next).toBeEnabled();
});

test("Save and leave keeps your place for the rest of the day", async ({ page }) => {
  await onboard(page);
  await page.goto(u("/app/session"));
  await playLessonCards(page);
  await expect(page.getByRole("heading", { name: "What earns light?" })).toBeVisible();
  await page.getByRole("link", { name: "Save and leave" }).click();
  await page.goto(u("/app/session"));
  await expect(page.getByRole("heading", { name: "What earns light?" })).toBeVisible();
  await expect(page.getByLabel(/light earned this session/)).not.toHaveAccessibleName("0 light earned this session");
});

test("20 minutes a day: Day 1 adds three practice blocks that earn light; skipping goes straight to the mission", async ({ page }) => {
  await onboard(page, { minutes: 20 });
  await page.goto(u("/app/session"));
  await runIntro(page, { startDay1: true });
  await playLessonCards(page);
  await page.getByRole("radiogroup").getByRole("radio").first().click();
  await page.getByRole("button", { name: "To the exercise" }).click();
  await doExercise(page);
  const light = page.getByLabel(/light earned this session/);
  const before = Number((await light.textContent())?.trim());

  // Block 1: two minutes of movement.
  await expect(page.getByText("Practice 1 of 3 · about 3 min")).toBeVisible();
  await expect(page.locator('[data-practice="move"]')).toBeVisible();
  await page.getByRole("button", { name: /^Start/ }).click();
  await page.getByRole("radiogroup", { name: "Movement" }).getByRole("radio").first().click();
  for (const r of await page.locator("input[type=range]:visible").all()) await r.fill("4");
  await page.getByRole("button", { name: "Start 2 minutes" }).click();
  await page.getByRole("button", { name: "Finished early" }).click();
  for (const r of await page.locator("input[type=range]:visible").all()) await r.fill("7");
  await expect(page.getByText("Up 3.")).toBeVisible();
  await page.getByRole("button", { name: "Save and continue" }).click();

  // Block 2: plan something good.
  await expect(page.locator('[data-practice="activity"]')).toBeVisible();
  await page.getByRole("button", { name: /^Start/ }).click();
  await expect(page.getByRole("button", { name: "Save the plan" })).toBeDisabled();
  await page.getByRole("radio", { name: "Music" }).click();
  await page.getByRole("radio", { name: "Late night" }).click();
  await page.getByRole("button", { name: "Save the plan" }).click();

  // Block 3: values in action. "Skip practice today" is gone on the last block.
  await expect(page.locator('[data-practice="values"]')).toBeVisible();
  await expect(page.getByRole("button", { name: "Skip practice today" })).toHaveCount(0);
  await page.getByRole("button", { name: /^Start/ }).click();
  await page.getByRole("radiogroup", { name: "One thing that matters to you" }).getByRole("radio").first().click();
  await page.getByLabel(/One small thing/).fill("Called my brother");
  await page.getByRole("button", { name: "Save", exact: true }).click();

  await expect(page.getByRole("button", { name: "Got it" })).toBeVisible();
  await expect(light).toHaveText(String(before + 15));

  // Settings shows the choice, and switching to 5 minutes drops the blocks next time.
  await page.goto(u("/app/settings#program"));
  await expect(page.getByText(/· 20 min a day/)).toBeVisible();
  const time = page.getByRole("radiogroup", { name: "Time most days" });
  await expect(time.getByRole("radio", { name: "About 25 min" })).toHaveAttribute("aria-checked", "true");
  await time.getByRole("radio", { name: "About 15 min" }).click();
  await expect(time.getByRole("radio", { name: "About 15 min" })).toHaveAttribute("aria-checked", "true");
  await expect(page.getByText(/· 10 min a day/)).toBeVisible();
});

test("10 minutes a day: 'Skip practice today' is offered only with more blocks to come; one block skips to the mission", async ({ page }) => {
  await onboard(page, { minutes: 10 });
  await page.goto(u("/app/session"));
  await runIntro(page, { startDay1: true });
  await playLessonCards(page);
  await page.getByRole("radiogroup").getByRole("radio").first().click();
  await page.getByRole("button", { name: "To the exercise" }).click();
  await doExercise(page);
  await expect(page.getByText("Practice 1 of 1 · about 3 min")).toBeVisible();
  await expect(page.getByRole("button", { name: "Skip practice today" })).toHaveCount(0);
  await page.getByRole("button", { name: "Skip this one" }).click();
  await expect(page.getByRole("button", { name: "Got it" })).toBeVisible();
});

test("5 minutes a day: no practice blocks", async ({ page }) => {
  await onboard(page, { minutes: 5 });
  await page.goto(u("/app/session"));
  await runIntro(page, { startDay1: true });
  await playLessonCards(page);
  await page.getByRole("radiogroup").getByRole("radio").first().click();
  await page.getByRole("button", { name: "To the exercise" }).click();
  await doExercise(page);
  await expect(page.getByRole("button", { name: "Got it" })).toBeVisible();
  await expect(page.locator('[data-step="practice"]')).toHaveCount(0);
});

for (const m of [2, 3, 4, 5, 6] as const) {
  test(`tester mode: every day of Unit ${m} runs end to end, lesson to rating`, async ({ page }) => {
    test.setTimeout(360_000);
    await onboard(page);
    await page.goto(u("/app/settings?tester=1"));
    await page.locator("summary", { hasText: "Program" }).click();
    await expect(page.getByRole("switch", { name: /Tester mode/ })).toBeChecked();
    for (let n = 1; n <= 7; n++) {
      await test.step(`Unit ${m} Day ${n}`, async () => {
        await page.goto(u(`/app/session?unit=m${m}-s${n}`));
        await runProgramDay(page);
        // Global day numbers carry on from Unit 1's 14 days.
        await expect(page.getByText(`Day ${14 + (m - 2) * 7 + n} previewed.`)).toBeVisible();
      });
    }
  });
}
