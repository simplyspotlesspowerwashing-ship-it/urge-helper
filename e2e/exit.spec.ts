import { expect, test, type Page } from "@playwright/test";
import { onboard, u } from "./helpers";

const store = (page: Page, name: string) =>
  page.evaluate(
    (name) =>
      new Promise<Record<string, unknown>[]>((res) => {
        const r = indexedDB.open("helper");
        r.onsuccess = () => {
          const q = r.result.transaction(name).objectStore(name).getAll();
          q.onsuccess = () => res(q.result);
        };
      }),
    name,
  );

// Urge surfing is gone; the month-2 booster (and Module 4, lesson 1) sets an exit plan instead.
test("exit plan: phone, place and the next hour make one if-then plan, then you walk it once", async ({ page }) => {
  await onboard(page);
  await page.goto(u("/app/booster?m=2"));
  await expect(page.getByRole("heading", { name: "Exit plan refresh" })).toBeVisible();
  await expect(page.getByText(/surf|ride it out|watch the urge/i)).toHaveCount(0);
  const save = page.getByRole("button", { name: "Save my exit plan" });
  await expect(save).toBeDisabled();
  await page.getByRole("radio", { name: "Late at night, in bed" }).click();
  await page.getByRole("radio", { name: "Charging outside the bedroom" }).click();
  await page.getByRole("radio", { name: "The kitchen" }).click();
  // Two of three parts is not a plan yet.
  await expect(save).toBeDisabled();
  // Your own words win over a tapped preset.
  await page.getByRole("radio", { name: "Get ready for bed" }).click();
  await page.getByLabel("Or write your own").nth(2).fill("I call my brother");
  await save.click();
  const plan = "If it's late and I'm in bed with my phone, then the phone goes on the charger outside my bedroom, I go to the kitchen, and I call my brother.";
  await expect(page.locator("[data-exit-plan]")).toHaveText(plan);
  const plans = await store(page, "plans");
  expect(plans.at(-1)).toMatchObject({
    ifText: "it's late and I'm in bed with my phone",
    thenText: "the phone goes on the charger outside my bedroom, I go to the kitchen, and I call my brother",
    source: "course",
    tags: ["Late night"],
  });
  await page.getByRole("button", { name: "I walked it" }).click();
  await expect(page.getByRole("heading", { name: "Booster done." })).toBeVisible();
  const uses = await store(page, "skillUses");
  expect(uses.at(-1)).toMatchObject({ skill: "changeScene", context: "session" });
});

test("old urge-surfing data and links don't break anything", async ({ page }) => {
  await onboard(page);
  await page.evaluate(
    () =>
      new Promise<void>((res) => {
        const r = indexedDB.open("helper");
        r.onsuccess = () => {
          const t = r.result.transaction(["skillUses", "meta"], "readwrite");
          const day = new Date().toISOString().slice(0, 10);
          t.objectStore("skillUses").add({ day, at: new Date().toISOString(), skill: "urgeSurfing", context: "review", success: true });
          t.objectStore("meta").put({ key: "favoriteSkills", value: ["urgeSurfing", "delay"] });
          t.objectStore("meta").put({ key: "startingSkillOrder", value: ["urgeSurfing"] });
          t.oncomplete = () => res();
        };
      }),
  );
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  for (const path of ["/app/progress", "/app/tools", "/app/tools?practice=urgeSurfing", "/app/explore/practice?id=urgeSurfing", "/app/course"]) {
    await page.goto(u(path));
    await expect(page.getByRole("heading").first(), path).toBeVisible();
    await expect(page.getByText(/something went wrong|application error/i)).toHaveCount(0);
  }
  await expect(page.getByText(/urge surfing/i)).toHaveCount(0);
  expect(errors).toEqual([]);
});
