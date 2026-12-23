import { expect, test, type Page } from "@playwright/test";
import { onboard, u } from "./helpers";

const at = (day: number, h: number, m = 0) => new Date(2026, 11, day, h, m);

async function planMorning(page: Page) {
  await page.goto(u("/app/checkin/morning"));
  await page.getByRole("radio", { name: "Good", exact: true }).click();
  await page.getByRole("radio", { name: "6 to 8 hours" }).click();
  await page.getByLabel("The riskiest moment").fill("Late tonight, alone in my room");
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByLabel("If", { exact: true }).fill("I'm alone in my room after 11");
  await page.getByLabel("Then", { exact: true }).fill("I go to the kitchen and make tea");
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByRole("radio", { name: "7", exact: true }).click();
  await page.getByRole("button", { name: "Check in" }).click();
  await page.getByRole("button", { name: "Done" }).click();
  await expect(page).toHaveURL(/\/me/);
}

test("each check-in opens only in its window and says when it opens", async ({ page }) => {
  await page.clock.setFixedTime(at(23, 13));
  await onboard(page);
  await page.goto(u("/app/checkin/morning"));
  await expect(page.getByRole("heading", { name: "The morning check-in opens tomorrow at 4 AM." })).toBeVisible();
  await expect(page.getByRole("link", { name: "Do the afternoon check-in" })).toBeVisible();
  await page.goto(u("/app/checkin/evening"));
  await expect(page.getByRole("heading", { name: "The evening check-in opens at 6 PM." })).toBeVisible();
  // On Me: no morning card after noon, the afternoon one is next, the evening one waits.
  await page.goto(u("/app/me"));
  await expect(page.locator('[data-step="morning"]')).toHaveCount(0);
  await expect(page.locator('[data-step="afternoon"]')).toBeVisible();
  await expect(page.locator('[data-step="evening"]')).toContainText("Opens at 6 PM");
  await expect(page.locator('[data-step="evening"]').getByRole("link")).toHaveCount(0);
  await page.clock.setFixedTime(at(23, 9));
  await page.goto(u("/app/checkin/afternoon"));
  await expect(page.getByRole("heading", { name: "The afternoon check-in opens at noon." })).toBeVisible();
});

test("afternoon: under a minute, can change tonight's plan, strong pull points to the urge tool", async ({ page }) => {
  await page.clock.setFixedTime(at(23, 8));
  await onboard(page);
  await planMorning(page);
  await page.clock.setFixedTime(at(23, 14));
  await page.goto(u("/app/checkin/afternoon"));
  await page.getByRole("radio", { name: "Strong right now" }).click();
  await expect(page.getByText("I go to the kitchen and make tea")).toBeVisible();
  await page.getByRole("button", { name: "Change what I'll do" }).click();
  await page.getByLabel("Then, instead").fill("I call my brother");
  await page.getByRole("button", { name: "Save" }).click();
  const result = page.locator("[data-checkin-result]");
  await expect(result).toContainText("Tonight: if I'm alone in my room after 11, then I call my brother.");
  await expect(page.getByRole("link", { name: "Open the urge tool" })).toBeVisible();
  await page.getByRole("button", { name: "Done" }).click();
  await expect(page.locator('[data-step="afternoon"]')).toHaveAttribute("data-state", "done");
  // The evening asks about the plan as it stands after the change.
  await page.clock.setFixedTime(at(23, 21));
  await page.goto(u("/app/checkin/evening"));
  await expect(page.getByText("I call my brother")).toBeVisible();
});

test("evening: plan review, the hardest moment step by step, a reframe, and one change saved as a plan", async ({ page }) => {
  await page.clock.setFixedTime(at(23, 8));
  await onboard(page);
  await planMorning(page);
  await page.clock.setFixedTime(at(23, 22));
  await page.goto(u("/app/checkin/evening"));
  await page.getByRole("radio", { name: "Partly" }).click();
  await page.getByRole("radio", { name: "No", exact: true }).click();
  await page.getByRole("radio", { name: "Good", exact: true }).click();
  await page.getByRole("radio", { name: "1 or 2" }).click();
  await page.getByRole("radio", { name: "6", exact: true }).click();
  await page.getByRole("button", { name: "Skip" }).click();
  await page.getByLabel("What was happening").fill("11 PM, in bed, scrolling");
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByLabel("The thought").fill("Just a quick look");
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByRole("button", { name: "Tired" }).click();
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByLabel("What you did").fill("Made tea in the kitchen");
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByLabel("What happened after").fill("It faded in ten minutes");
  await page.getByRole("button", { name: "Continue" }).click();
  // The reframe quotes their own thought back.
  await expect(page.getByText("“Just a quick look”")).toBeVisible();
  await page.getByLabel("What you'd tell them").fill("A quick look never stays quick");
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByRole("button", { name: "Phone out of reach" }).click();
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByLabel("If", { exact: true }).fill("I'm in bed with my phone");
  await page.getByLabel("Then", { exact: true }).fill("it charges in the hall from 10 PM");
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByRole("button", { name: "Save", exact: true }).click();
  const result = page.locator("[data-checkin-result]");
  await expect(result).toContainText("you held");
  await expect(result).toContainText("Worth keeping: “A quick look never stays quick”");
  await expect(result).toContainText("Tomorrow: if I'm in bed with my phone, then it charges in the hall from 10 PM. Saved to My plan.");
  await expect(result).toContainText("+15 light");
  await expect(result).toContainText("Evenings looked back on: 1 of the last 7 days.");
  await page.getByRole("button", { name: "Done" }).click();
  const row = await page.evaluate(
    () =>
      new Promise<Record<string, unknown>>((res) => {
        const r = indexedDB.open("helper");
        r.onsuccess = () => {
          const q = r.result.transaction("checkins").objectStore("checkins").getAll();
          q.onsuccess = () => res(q.result.find((c: { kind: string }) => c.kind === "evening"));
        };
      }),
  );
  expect(row).toMatchObject({
    planResult: "partly",
    chain: { situation: "11 PM, in bed, scrolling", thought: "Just a quick look", feeling: "Tired", action: "Made tea in the kitchen", after: "It faded in ten minutes" },
    reframe: "A quick look never stays quick",
    helped: ["Phone out of reach"],
  });
  await page.goto(u("/app/plan"));
  await expect(page.getByText("it charges in the hall from 10 PM").first()).toBeVisible();
});

test("a missed evening can be filled in the next morning, until noon", async ({ page }) => {
  await page.clock.setFixedTime(at(23, 20));
  await onboard(page);
  await page.clock.setFixedTime(at(24, 9));
  await page.goto(u("/app/me"));
  await expect(page.getByText("Missed last night's check-in?")).toBeVisible();
  await page.goto(u("/app/checkin/evening"));
  await expect(page.getByRole("heading", { name: /Did you slip on/ })).toBeVisible();
  await page.clock.setFixedTime(at(24, 12, 5));
  await page.goto(u("/app/checkin/evening"));
  await expect(page.getByRole("heading", { name: "The evening check-in opens at 6 PM." })).toBeVisible();
  await page.goto(u("/app/me"));
  await expect(page.getByText("Missed last night's check-in?")).toHaveCount(0);
});

test("diary and patterns: mood next to urges on Progress, and everything written in My answers", async ({ page }) => {
  await page.clock.setFixedTime(at(23, 21));
  await onboard(page);
  await page.goto(u("/app/checkin/evening"));
  await page.getByRole("radio", { name: "No", exact: true }).click();
  await page.getByRole("radio", { name: "Low", exact: true }).click();
  await page.getByRole("radio", { name: "1 or 2" }).click();
  await page.getByRole("radio", { name: "7", exact: true }).click();
  await page.getByRole("button", { name: "Skip" }).click();
  await page.getByLabel("What was happening").fill("Midnight, in bed with my phone");
  await page.getByRole("button", { name: "Continue" }).click();
  for (let i = 0; i < 6; i++) await page.getByRole("button", { name: /^(Skip|Continue)$/ }).click();
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await page.getByRole("button", { name: "Done" }).click();
  await page.goto(u("/app/progress"));
  const diary = page.locator("[data-diary-card]");
  await expect(diary).toContainText("1 of the last 14 days logged");
  await diary.getByText("Show as a table").click();
  await expect(diary.getByRole("row").last()).toContainText("Low");
  await expect(diary.getByRole("row").last()).toContainText("7");
  await expect(page.locator("[data-patterns]")).toContainText("After 5 evening check-ins");
  await page.getByRole("link", { name: "Read everything you've written" }).click();
  await expect(page.getByRole("heading", { name: "My answers" })).toBeVisible();
  await expect(page.getByText("Midnight, in bed with my phone")).toBeVisible();
});
