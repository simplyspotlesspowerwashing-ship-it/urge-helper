import { expect, test } from "@playwright/test";
import { onboard, runIntro, runProgramDay, u } from "./helpers";

test("account: offered after Day 1; encrypted backup survives a wiped device; recovery code resets the password", async ({ page, browser }) => {
  test.setTimeout(120_000);
  const username = `tester${Date.now() % 1_000_000}`;
  await onboard(page);
  await page.goto(u("/session"));
  await runIntro(page, { startDay1: true });
  await runProgramDay(page);

  // Offered at the end of Day 1.
  const prompt = page.locator("[data-account-prompt]");
  await expect(prompt.getByText("Create a free account")).toBeVisible();
  await prompt.getByRole("link", { name: "Create account" }).click();

  await page.getByLabel("Username").fill(username);
  await page.getByLabel("Password", { exact: true }).fill("short");
  await page.getByLabel("Type it again").fill("short");
  await expect(page.getByRole("button", { name: "Create account" })).toBeDisabled();
  await page.getByLabel("Password", { exact: true }).fill("a long enough password");
  await page.getByLabel("Type it again").fill("a long enough password!");
  await expect(page.getByText("The passwords don’t match.")).toBeVisible();
  await page.getByLabel("Type it again").fill("a long enough password");
  await page.getByRole("button", { name: "Create account" }).click();

  // The recovery code, shown once; Done waits for "I've saved it".
  const code = (await page.locator("[data-code]").textContent())!.trim();
  expect(code).toMatch(/^[A-Z2-9]{4}(-[A-Z2-9]{4}){4}$/);
  await expect(page.getByRole("button", { name: "Done" })).toBeDisabled();
  await page.getByLabel("I’ve saved it somewhere safe").check();
  await page.getByRole("button", { name: "Done" }).click();
  await expect(page.locator("[data-username]")).toHaveText(username);
  await expect(page.getByText(/Last backed up: (?!not yet)/)).toBeVisible();

  // The server holds no readable text from the device.
  const token = await page.evaluate(() => JSON.parse(localStorage.getItem("uh-account")!).token as string);
  const res = await page.request.get(u("/api/account/data"), { headers: { Authorization: `Bearer ${token}` } });
  const body = await res.text();
  expect(body).not.toContain("sleep before midnight");
  expect(body).not.toContain("intake");

  // The prompt doesn't come back once signed in.
  await page.goto(u("/settings#account"));
  await expect(page.getByText(`Signed in as ${username}`)).toBeVisible();

  // Wipe the device, then sign back in from the first onboarding screen.
  await page.goto(u("/settings#data"));
  await page.getByRole("button", { name: "Delete everything" }).first().click();
  await expect(page.getByText(/signs this device out/)).toBeVisible();
  await page.getByLabel('Type "delete" to confirm').fill("delete");
  await page.getByRole("button", { name: "Delete everything" }).last().click();
  await expect(page).toHaveURL(u("/").replace(/^\/?$/, "") ? /\/$/ : /\/$/);
  await page.goto(u("/onboarding"));
  await page.getByRole("link", { name: "I already have an account" }).click();
  await page.getByLabel("Username").fill(username);
  await page.getByLabel("Password", { exact: true }).fill("the wrong password");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.locator("p[role=alert]")).toHaveText("That username and password don't match.");
  await page.getByLabel("Password", { exact: true }).fill("a long enough password");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByText("Signed in. Your saved progress is on this device now.")).toBeVisible();
  await page.getByRole("link", { name: "Continue" }).click();
  await expect(page).toHaveURL(/\/course/);
  // Day 1 came back with the restore: today's session is already done.
  await page.goto(u("/session"));
  await expect(page.getByText("Done for today.")).toBeVisible();

  // A second device: the recovery code sets a new password and restores the data.
  const other = await browser.newContext({ ...test.info().project.use });
  const p2 = await other.newPage();
  await p2.goto(u("/account?mode=recover"));
  await p2.getByLabel("Username").fill(username.toUpperCase());
  await p2.getByLabel("Recovery code").fill(code.toLowerCase().replaceAll("-", " "));
  await p2.getByLabel("New password", { exact: true }).fill("my new password here");
  await p2.getByLabel("Type it again").fill("my new password here");
  await p2.getByRole("button", { name: "Reset password and sign in" }).click();
  await expect(p2.getByText("Signed in. Your saved progress is on this device now.")).toBeVisible();
  await p2.goto(u("/session"));
  await expect(p2.getByText("Done for today.")).toBeVisible();
  await other.close();

  // The old password no longer works; the new one does.
  await page.goto(u("/settings#account"));
  await page.evaluate(() => localStorage.removeItem("uh-account"));
  await page.goto(u("/account?mode=signin"));
  await page.getByLabel("Username").fill(username);
  await page.getByLabel("Password", { exact: true }).fill("a long enough password");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.locator("p[role=alert]")).toBeVisible();
  await page.getByLabel("Password", { exact: true }).fill("my new password here");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByText(/^Signed in\./)).toBeVisible();
});

test("account: two devices that both changed get a choice instead of a silent overwrite", async ({ page, browser }) => {
  test.setTimeout(120_000);
  const username = `conflict${Date.now() % 1_000_000}`;
  await onboard(page);
  await page.goto(u("/account"));
  await page.getByLabel("Username").fill(username);
  await page.getByLabel("Password", { exact: true }).fill("two devices password");
  await page.getByLabel("Type it again").fill("two devices password");
  await page.getByRole("button", { name: "Create account" }).click();
  await page.getByLabel("I’ve saved it somewhere safe").check();
  await page.getByRole("button", { name: "Done" }).click();

  // Device B signs in and gets A's data.
  const other = await browser.newContext({ ...test.info().project.use });
  const b = await other.newPage();
  await b.goto(u("/account?mode=signin"));
  await b.getByLabel("Username").fill(username);
  await b.getByLabel("Password", { exact: true }).fill("two devices password");
  await b.getByRole("button", { name: "Sign in" }).click();
  await expect(b.getByText("Signed in. Your saved progress is on this device now.")).toBeVisible();

  const setTone = async (p: typeof page, tone: "Gentle" | "Direct") => {
    await p.goto(u("/settings"));
    await p.locator("summary", { hasText: "Content" }).click();
    await p.getByRole("radiogroup", { name: "Tone" }).getByRole("radio", { name: tone }).click();
    await expect(p.getByRole("radiogroup", { name: "Tone" }).getByRole("radio", { name: tone })).toHaveAttribute("aria-checked", "true");
  };

  // B opens Settings (syncing on load, nothing new yet). Then A changes and backs up, and B,
  // still on the page it opened before A's backup, makes its own change.
  await b.goto(u("/settings"));
  await b.locator("summary", { hasText: "Program" }).click();
  await setTone(page, "Direct");
  await page.goto(u("/account"));
  await page.getByRole("button", { name: "Back up now" }).click();
  await expect(page.locator("p[role=status]")).toHaveText(/Backed up\.|Already up to date\./);
  await b.getByRole("switch", { name: /Pause the course/ }).click();
  await expect(b.getByRole("switch", { name: /Pause the course/ })).toBeChecked();
  // Opening Account syncs: both changed, so B is asked instead of either copy being overwritten.
  await b.goto(u("/account"));
  await expect(b.getByText("This device and your account both changed since they last matched.")).toBeVisible();
  await expect(b.getByRole("button", { name: "Back up now" })).toBeDisabled();

  // B takes the account's copy: A's tone arrives, B's pause is gone.
  await b.getByRole("button", { name: "Use the account’s copy" }).click();
  await expect(b.getByText("Your account's copy is on this device now.")).toBeVisible();
  await b.goto(u("/settings"));
  await b.locator("summary", { hasText: "Content" }).click();
  await expect(b.getByRole("radiogroup", { name: "Tone" }).getByRole("radio", { name: "Direct" })).toHaveAttribute("aria-checked", "true");
  await other.close();
});
