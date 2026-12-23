import { test } from "@playwright/test";
import { onboard, u } from "./helpers";

// Screenshot tour of the main screens. Run with: TOUR=/path/to/dir npx playwright test tour
const dir = process.env.TOUR;
test.skip(!dir, "Only when taking a screenshot tour");

test("tour", async ({ page }) => {
  test.setTimeout(120_000);
  const shot = async (name: string) => {
    await page.waitForTimeout(700);
    await page.screenshot({ path: `${dir}/${name}.png`, fullPage: true });
  };
  await page.goto(u("/"));
  await shot("01-landing");
  await page.addInitScript(() => Object.defineProperty(navigator, "standalone", { get: () => true }));
  await onboard(page);
  await page.clock.setFixedTime(new Date(2026, 11, 23, 8, 0));
  await page.goto(u("/app/checkin/morning"));
  await shot("11-morning-q1");
  await page.getByRole("radio", { name: "Good", exact: true }).click();
  await page.getByRole("radio", { name: "6 to 8 hours" }).click();
  await shot("12-morning-q3");
  await page.getByRole("button", { name: "Nothing stands out today" }).click();
  await page.getByRole("radio", { name: "2", exact: true }).click();
  await page.getByRole("button", { name: "Check in" }).click();
  await page.getByRole("button", { name: "Done" }).click();
  await page.waitForURL(/\/me/);
  await page.clock.setFixedTime(new Date(2026, 11, 23, 21, 0));
  await page.goto(u("/app/checkin/evening"));
  await page.getByRole("radio", { name: "No", exact: true }).click();
  await page.getByRole("radio", { name: "Good", exact: true }).click();
  await shot("13-evening-q2");
  await page.getByRole("radio", { name: "None" }).click();
  for (let i = 0; i < 3; i++) await page.getByRole("button", { name: /^(Skip|Continue)$/ }).click();
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await page.getByRole("button", { name: "Done" }).click();
  await page.waitForURL(/\/me/);
  for (const [n, path] of [
    ["02-learn", "/app/course"],
    ["02b-me", "/app/me"],
    ["03-urge", "/app/urge"],
    ["04-course", "/app/course"],
    ["05-tools", "/app/tools"],
    ["06-progress", "/app/progress"],
    ["07-plan", "/app/plan"],
    ["08-me", "/app/me"],
    ["09-help", "/app/help"],
    ["10-session", "/app/session"],
  ] as const) {
    await page.goto(u(path));
    await shot(n);
  }
});
