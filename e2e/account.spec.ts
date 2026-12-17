import { expect, test, type BrowserContext, type Page } from "@playwright/test";
import { onboard, u } from "./helpers";

/**
 * The account flow in the browser. Google's script and our account server are stood in for here
 * (Google can't be signed into from a test); the server's token checks, storage and encryption are
 * covered by src/server/__tests__/accounts.test.ts.
 */
// Sign-in is switched off (src/lib/account.ts); these run only in a build with NEXT_PUBLIC_SIGNIN=1.
test.skip(process.env.NEXT_PUBLIC_SIGNIN !== "1", "accounts are switched off");

type Store = { data: { text: string; version: number } | null; sessions: Set<string> };

async function fakeGoogle(ctx: BrowserContext, store: Store, email = "sam@example.com") {
  await ctx.route("**/api/account/config", (r) => r.fulfill({ json: { googleClientId: "test.apps.googleusercontent.com" } }));
  await ctx.route("https://accounts.google.com/gsi/client", (r) =>
    r.fulfill({
      contentType: "text/javascript",
      body: `window.google = { accounts: { id: {
        initialize(o) { window.__gsiCb = o.callback; },
        disableAutoSelect() {},
        renderButton(el) { const b = document.createElement("button"); b.type = "button"; b.textContent = "Continue with Google"; b.onclick = () => window.__gsiCb({ credential: "header.payload.sig" }); el.appendChild(b); },
      } } };`,
    }),
  );
  await ctx.route("**/api/account/google", (r) => {
    const token = `tok${Math.random().toString(36).slice(2)}aaaaaaaaaaaaaaaaaaaa`;
    store.sessions.add(token);
    return r.fulfill({ json: { ok: true, token, email, created: !store.data } });
  });
  await ctx.route("**/api/account/data", async (r) => {
    const auth = r.request().headers()["authorization"]?.replace("Bearer ", "");
    if (!auth || !store.sessions.has(auth)) return r.fulfill({ status: 401, json: { error: "Signed out. Sign in again." } });
    if (r.request().method() === "GET") return r.fulfill({ json: { ok: true, data: store.data } });
    const b = r.request().postDataJSON() as { text: string; baseVersion?: number; force?: boolean };
    const v = store.data?.version ?? 0;
    if (!b.force && b.baseVersion !== v) return r.fulfill({ status: 409, json: { error: "conflict" } });
    store.data = { text: b.text, version: v + 1 };
    return r.fulfill({ json: { ok: true, version: v + 1 } });
  });
  await ctx.route("**/api/account/logout", (r) => r.fulfill({ json: { ok: true } }));
  await ctx.route("**/api/account/delete", (r) => {
    store.data = null;
    return r.fulfill({ json: { ok: true } });
  });
}

/** The intake, then the account page as the Day 1 offer opens it. */
async function onboardToAccountOffer(page: Page) {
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
  await page.getByLabel("Reason 1").fill("I want to sleep before midnight");
  await page.getByRole("radio", { name: "Health" }).click();
  await page.getByRole("button", { name: "See my plan" }).click();
  await page.getByRole("button", { name: "This looks right" }).click();
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByRole("button", { name: /I'll do it later|Continue/ }).click();
  await page.getByRole("button", { name: "No, thanks" }).click();
  // No account offer at the end of setup: it goes straight to the course.
  await expect(page).toHaveURL(/\/course\/?\?welcome=1/);
  await expect(page.getByText("Your plan is ready.")).toBeVisible();
  // The offer comes on the Day 1 done screen (covered in flows.spec.ts), which links here.
  await page.goto(u("/app/account?from=day1"));
}

test("account: the Day 1 offer says it's optional; Not now goes on to the course", async ({ page }) => {
  await onboardToAccountOffer(page);
  await expect(page.getByRole("heading", { name: "Save your progress?" })).toBeVisible();
  await expect(page.getByText("It's optional; the app works the same without an account.")).toBeVisible();
  // Without a client ID on the server, the page says so instead of showing a dead button.
  await expect(page.getByText("Google sign-in isn’t switched on yet.")).toBeVisible();
  await page.getByRole("button", { name: "Not now" }).click();
  await expect(page).toHaveURL(/\/course\/?$/);
});

test("account: Google sign-in from the Day 1 offer backs up; a fresh device gets it back", async ({ page, browser }) => {
  test.setTimeout(90_000);
  const store: Store = { data: null, sessions: new Set() };
  await fakeGoogle(page.context(), store);
  await onboardToAccountOffer(page);
  await page.getByRole("button", { name: "Continue with Google" }).click();
  await expect(page.getByText("Signed in. Your progress is saved to your account.")).toBeVisible();
  await expect(page.locator("[data-account-email]")).toHaveText("sam@example.com");
  expect(store.data?.text).toContain("sleep before midnight");
  await page.getByRole("link", { name: "Continue" }).click();
  await expect(page).toHaveURL(/\/course/);

  // A second, empty device: signing in brings the plan over.
  const ctx2 = await browser.newContext();
  await fakeGoogle(ctx2, store);
  const p2 = await ctx2.newPage();
  await p2.goto(u("/app/onboarding"));
  await p2.getByRole("button", { name: /No, I.m okay/ }).click();
  await p2.getByRole("link", { name: "I already have an account" }).click();
  await p2.getByRole("button", { name: "Continue with Google" }).click();
  await expect(p2.getByText("Signed in. Your saved progress is on this device now.")).toBeVisible();
  await p2.goto(u("/app/me"));
  await expect(p2.getByText("I want to sleep before midnight")).toBeVisible();

  // Sign out keeps the data here.
  await p2.goto(u("/app/account"));
  await p2.getByRole("button", { name: "Sign out on this device" }).click();
  await expect(p2.getByRole("button", { name: "Continue with Google" })).toBeVisible();
  await ctx2.close();
});

test("account: two devices with different progress get a choice instead of a silent overwrite", async ({ page, browser }) => {
  test.setTimeout(120_000);
  const store: Store = { data: null, sessions: new Set() };
  await fakeGoogle(page.context(), store);
  await onboardToAccountOffer(page);
  await page.getByRole("button", { name: "Continue with Google" }).click();
  await expect(page.getByText("Signed in. Your progress is saved to your account.")).toBeVisible();
  const saved = store.data!.text;

  // Another device that made its own plan, then signs in to the same account.
  const ctx2 = await browser.newContext();
  await fakeGoogle(ctx2, store);
  const p2 = await ctx2.newPage();
  await onboard(p2, { reasons: "Be present with my kids" });
  await p2.goto(u("/app/account"));
  await p2.getByRole("button", { name: "Continue with Google" }).click();
  await expect(p2.locator("[data-account-conflict]")).toBeVisible();
  expect(store.data!.text).toBe(saved); // nothing overwritten yet
  await p2.getByRole("button", { name: "Keep this device’s copy" }).click();
  await expect(p2.getByText("This device's copy is saved to your account.")).toBeVisible();
  expect(store.data!.text).toContain("Be present with my kids");
  await ctx2.close();
});

test("account: delete removes the backup and signs out", async ({ page }) => {
  const store: Store = { data: null, sessions: new Set() };
  await fakeGoogle(page.context(), store);
  await onboard(page);
  await page.goto(u("/app/account"));
  await page.getByRole("button", { name: "Continue with Google" }).click();
  await expect(page.locator("[data-account-email]")).toBeVisible();
  await page.getByRole("button", { name: "Delete my account" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Delete account" }).click();
  await expect(page.getByRole("button", { name: "Continue with Google" })).toBeVisible();
  expect(store.data).toBeNull();
  expect(await page.evaluate(() => localStorage.getItem("uh-account"))).toBeNull();
});
