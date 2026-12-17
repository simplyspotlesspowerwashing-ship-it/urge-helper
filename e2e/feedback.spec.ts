import { expect, test } from "@playwright/test";
import { onboard, u } from "./helpers";

const STATIC = process.env.UH_STATIC === "1"; // set by playwright.pages.config.ts

test("feedback: from Me, a note sends and the owner can read it; nothing else from the device goes with it", async ({ page, request }) => {
  test.skip(STATIC, "the static build has no server; see the FormSubmit test");
  await onboard(page);
  await page.goto(u("/app/me"));
  await page.getByRole("link", { name: /Send feedback/ }).click();
  await expect(page.getByRole("heading", { name: "Send feedback" })).toBeVisible();
  const send = page.getByRole("button", { name: "Send", exact: true });
  await expect(send).toBeDisabled();
  await page.getByRole("radio", { name: "An idea" }).click();
  const note = `More breathing patterns please ${Date.now()}`;
  await page.getByLabel("Your note").fill(note);
  await page.getByLabel("Email (optional)").fill("not-an-email");
  await send.click();
  await expect(page.locator("[data-feedback-error]")).toHaveText("That email address doesn't look right.");
  await page.getByLabel("Email (optional)").fill("");
  let body = "";
  page.on("request", (r) => {
    if (r.url().includes("/api/feedback")) body = r.postData() ?? "";
  });
  await send.click();
  await expect(page.locator("[data-feedback-sent]")).toContainText("Your note is sent.");
  expect(JSON.parse(body)).toEqual({ kind: "idea", text: note, from: "/app/me" });
  await page.getByRole("link", { name: "Done" }).click();
  await expect(page).toHaveURL(/\/me/);

  // Owner-only read: refused without the secret, listed with it.
  expect((await request.get(u("/api/feedback"))).status()).toBe(404);
  const list = await request.get(u("/api/feedback?n=20"), { headers: { Authorization: "Bearer test-secret" } });
  const items = ((await list.json()) as { feedback: { text: string; from?: string; kind: string }[] }).feedback;
  expect(items.find((f) => f.text === note)).toMatchObject({ kind: "idea", from: "/app/me" });
});

test("feedback (static build): the note goes to the inbox form, and only the note", async ({ page }) => {
  test.skip(!STATIC, "only the GitHub Pages build sends by email form");
  let body: Record<string, string> | null = null;
  let hits = 0;
  await page.route("https://formsubmit.co/**", async (r) => {
    hits++;
    expect(r.request().url()).toBe("https://formsubmit.co/ajax/urgehelper@gmail.com");
    body = JSON.parse(r.request().postData() ?? "{}");
    // The first answer is a failure, to check the error path; the second succeeds.
    await r.fulfill(hits === 1 ? { status: 500, json: { success: "false" } } : { json: { success: "true" } });
  });
  await onboard(page);
  await page.goto(u("/app/feedback?from=/app/me"));
  await page.getByRole("radio", { name: "Something's broken" }).click();
  await page.getByLabel("Your note").fill("The breathing circle stutters");
  await page.getByLabel("Email (optional)").fill("me@example.com");
  const send = page.getByRole("button", { name: "Send", exact: true });
  await send.click();
  await expect(page.locator("[data-feedback-error]")).toBeVisible();
  await send.click();
  await expect(page.locator("[data-feedback-sent]")).toContainText("Your note is sent.");
  expect(body).toMatchObject({ kind: "Something's broken", message: "The breathing circle stutters", page: "/app/me", email: "me@example.com", _captcha: "false" });
  expect(Object.keys(body!).sort()).toEqual(["_captcha", "_subject", "_template", "email", "kind", "message", "page"]);
});

test("Day 7 question on Me: one tap and a note go to the inbox, then it's gone", async ({ page, request }) => {
  test.skip(STATIC, "reads the note back from the server");
  await page.clock.setFixedTime(new Date(2026, 11, 1, 10, 0));
  await onboard(page);
  await page.goto(u("/app/me"));
  await expect(page.locator("[data-checkpoint]")).toHaveCount(0);
  await page.clock.setFixedTime(new Date(2026, 11, 9, 10, 0));
  await page.goto(u("/app/me"));
  const card = page.locator('[data-checkpoint="7"]');
  await expect(card).toBeVisible();
  await card.getByRole("radio", { name: "Somewhat" }).click();
  const note = `More short lessons ${Date.now()}`;
  await card.getByLabel(/What would make it more helpful/).fill(note);
  await expect(card.getByLabel(/Open to a 10-minute call/)).toHaveCount(0);
  await card.getByRole("button", { name: "Send" }).click();
  await expect(page.locator("[data-checkpoint-sent]")).toBeVisible();
  const list = await request.get(u("/api/feedback?n=50"), { headers: { Authorization: "Bearer test-secret" } });
  const items = ((await list.json()) as { feedback: { text: string; from?: string }[] }).feedback;
  expect(items.find((f) => f.text.includes(note))).toMatchObject({ text: `Day 7 check: Somewhat\n\n${note}`, from: "/app/me" });
  await page.reload();
  await expect(page.locator("[data-checkpoint]")).toHaveCount(0);
});

test("feedback: linked from Settings and Help", async ({ page }) => {
  await onboard(page);
  await page.goto(u("/app/settings"));
  // Tester mode is off and its switch hidden unless turned on with ?tester=1.
  await expect(page.getByRole("switch", { name: /Tester mode/ })).toHaveCount(0);
  await page.getByRole("link", { name: "Send feedback" }).click();
  await expect(page).toHaveURL(/\/app\/feedback\/?\?from=(%2F|\/)app(%2F|\/)settings/);
  await page.getByRole("link", { name: "Back" }).click();
  await expect(page).toHaveURL(/\/settings/);
  await page.goto(u("/app/help"));
  await page.getByRole("link", { name: "Send feedback" }).click();
  await expect(page.getByRole("heading", { name: "Send feedback" })).toBeVisible();
});

test("privacy and terms: linked from the landing footer, Settings and the feedback page; no therapist-review promise", async ({ page }) => {
  await page.goto(u("/"));
  await page.locator("footer").getByRole("link", { name: "Privacy" }).click();
  await expect(page.getByRole("heading", { name: "Privacy policy", level: 1 })).toBeVisible();
  await expect(page.getByText("urgehelper@gmail.com").first()).toBeVisible();
  await page.getByRole("link", { name: "Terms of use" }).click();
  await expect(page.getByRole("heading", { name: "Terms of use", level: 1 })).toBeVisible();
  await expect(page.getByText("You must be 18 or older.")).toBeVisible();
  await page.goto(u("/science"));
  await expect(page.getByText(/reviewed by a licensed therapist before/)).toHaveCount(0);
  await onboard(page);
  await page.goto(u("/app/settings"));
  await expect(page.getByRole("link", { name: "Terms" })).toHaveAttribute("href", /\/terms/);
  await page.goto(u("/app/feedback"));
  await expect(page.getByRole("link", { name: "Privacy policy" })).toHaveAttribute("href", /\/privacy/);
});
