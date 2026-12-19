import { expect, test, type Page } from "@playwright/test";
import { onboard, u } from "./helpers";

const shots = process.env.WATCH_SHOTS;
/** Screenshots wait out the cards' fade-in, which runs on real time. */
async function shot(page: Page, name: string) {
  if (!shots) return;
  await page.waitForTimeout(900);
  await page.screenshot({ path: `${shots}/${name}.png` });
}
const card = (page: Page) => page.locator("[data-card]:not([hidden])");
const next = (page: Page) =>
  page.getByRole("button", { name: "Next", exact: true });

async function openUnit2Day1(page: Page) {
  await page.goto(u("/app/session?unit=m2-s1"));
  const today = page.getByRole("button", { name: "Today’s lesson" });
  await expect(today.or(page.locator("article h1"))).toBeVisible();
  if (await today.isVisible()) {
    await page.locator("[data-followup] button[aria-pressed]").first().click();
    await today.click();
  }
  await expect(page.locator("article h1")).toHaveText("How habits form");
}

test("video lesson: plays scene by scene, stops for questions and a written answer, then unlocks Next", async ({
  page,
}) => {
  test.setTimeout(120_000);
  await onboard(page);
  await page.goto(u("/app/settings?tester=1"));
  await page.locator("summary", { hasText: "Program" }).click();
  await expect(page.getByRole("switch", { name: /Tester mode/ })).toBeChecked();
  await page.clock.install();
  await openUnit2Day1(page);

  const watch = card(page).locator("[data-watch]");
  await expect(watch).toBeVisible();
  await expect(
    watch.getByText(/^\d:\d\d of video · stops 5 times for you$/),
  ).toBeVisible();
  await expect(next(page)).toBeDisabled();
  await shot(page, "watch-start");

  await watch
    .getByRole("button", { name: "Play: How a habit runs itself" })
    .click();
  await page.clock.runFor(1500);
  await expect(watch.locator("[data-watch-caption]")).toContainText(
    "Most of what you do in a day",
  );
  // The voice-over: each scene has its own recorded line, served with the site.
  const clip = await watch.getAttribute("data-watch-voice");
  expect(clip).toMatch(/^[0-9a-f]{12}\.mp3$/);
  const res = await page.request.get(u(`/voice/watch/${clip}`));
  expect(res.status()).toBe(200);
  expect(res.headers()["content-type"]).toContain("audio");
  // Pausing stops the clock: the caption stays put however long you wait.
  await watch.getByRole("button", { name: "Pause" }).click();
  await page.clock.runFor(20_000);
  await expect(watch.locator("[data-watch-stop]")).toHaveCount(0);
  await watch.getByRole("button", { name: "Play", exact: true }).click();

  // First stop: a guess before the fact.
  await page.clock.runFor(10_000);
  await expect(watch.locator("[data-watch-stop]")).toHaveText("Question");
  await expect(
    watch.getByRole("button", { name: "Play", exact: true }),
  ).toBeDisabled();
  // Scenes not reached yet can't be jumped to... except in a tester preview, which this is.
  await shot(page, "watch-question");
  await card(page).getByRole("radio", { name: "About 40 percent" }).click();
  await expect(card(page).getByText("That's it.")).toBeVisible();
  await shot(page, "watch-answered");
  await card(page).getByRole("button", { name: "Keep watching" }).click();
  await page.clock.runFor(1500);
  await expect(watch.locator("[data-watch-caption]")).toContainText(
    "About 40 percent",
  );
  await shot(page, "watch-scene");

  // The rest: answer each stop, write the answer, until the video ends.
  let stops = 1;
  for (
    let k = 0;
    k < 20 && !(await card(page).locator("[data-watch-done]").count());
    k++
  ) {
    await page.clock.runFor(15_000);
    const radios = card(page).getByRole("radio");
    if ((await radios.count()) && !(await radios.first().isDisabled())) {
      stops++;
      await radios.first().click();
    }
    const think = card(page).getByRole("button", { name: "Save my answer" });
    if (await think.count()) {
      stops++;
      await card(page)
        .locator("textarea")
        .fill("In bed around midnight with the phone, lights off.");
      await shot(page, "watch-think");
      await think.click();
    }
    const keep = card(page).getByRole("button", { name: "Keep watching" });
    if (await keep.count()) await keep.click();
  }
  expect(stops).toBe(5);
  await expect(card(page).locator("[data-watch-done]")).toBeVisible();
  await expect(
    watch.getByRole("button", { name: "Watch again" }),
  ).toBeVisible();
  await expect(next(page)).toBeEnabled();
  await shot(page, "watch-done");

  // Any scene can be replayed from the bar once watched.
  await watch.getByRole("button", { name: "Scene 1", exact: true }).click();
  await page.clock.runFor(500);
  await expect(watch.locator("[data-watch-caption]")).toContainText(
    "Most of what you do in a day",
  );

  // Every scene at its last frame, for review.
  if (shots) {
    const n = await watch.getByRole("button", { name: /^Scene \d+$/ }).count();
    for (let k = 1; k <= n; k++) {
      await watch
        .getByRole("button", { name: `Scene ${k}`, exact: true })
        .click();
      await page.waitForTimeout(3200);
      await watch.screenshot({
        path: `${shots}/scene-${String(k).padStart(2, "0")}.png`,
      });
    }
  }

  // Voice off is remembered; captions carry on.
  await watch.getByRole("button", { name: "Voice on" }).click();
  await expect(watch).toHaveAttribute("data-watch-voice", "");
  expect(
    await page.evaluate(() => localStorage.getItem("uh-watch-voice")),
  ).toBe("off");
  await watch.getByRole("button", { name: "Voice off" }).click();

  // The rest of the day carries on after the video.
  await watch.getByRole("button", { name: "Pause" }).click();
  await next(page).click();
  await expect(
    card(page).getByText("Now some new ones. Cue or reward?"),
  ).toBeVisible();
});
