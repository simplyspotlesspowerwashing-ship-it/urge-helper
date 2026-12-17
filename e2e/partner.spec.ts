import { expect, test } from "@playwright/test";
import { onboard, u } from "./helpers";

test("partner: invite, the partner confirms, then changes wait 24 hours", async ({ page, request }) => {
  await onboard(page);
  await page.goto(u("/app/plan"));
  await page.locator("#partner").getByRole("link", { name: "Set one up" }).click();
  await expect(page.getByRole("heading", { name: "Accountability partner" })).toBeVisible();
  const email = `p${Date.now()}${Math.floor(Math.random() * 1e6)}@example.com`;
  const setupForm = page.locator("[data-partner-setup]");
  await setupForm.getByLabel("Their first name").fill("Alex");
  await setupForm.getByLabel("Their email").fill(email);
  await setupForm.getByLabel("Your name, as they know you").fill("Sam");
  await setupForm.getByRole("radio", { name: "my screen-time goal" }).click();
  // The preview shows exactly what they'd read: the goal in the user's words, nothing else.
  await setupForm.getByText("See exactly what they’ll read").click();
  await expect(setupForm).toContainText("This week Sam checked in on 5 of 7 days for my screen-time goal.");
  await expect(setupForm).toContainText("Sam: haven't heard from them");
  await setupForm.getByRole("button", { name: "Send Alex the invite" }).click();
  await expect(page.locator("[data-partner-status='invited']")).toContainText("Waiting for them to say yes");

  // The invite: a confirm page first (mail scanners open links), then the button.
  const box = (await (await request.get(u("/api/partner/outbox"))).json()) as { to: string; text: string; subject: string }[];
  const invite = box.filter((m) => m.to === email).at(-1)!;
  expect(invite.subject).toBe("Sam asked you to be their accountability partner");
  expect(invite.text).not.toMatch(/urge helper|porn/i);
  const accept = invite.text.match(/https?:\/\/\S+a=accept/)![0];
  await page.goto(new URL(accept).pathname + new URL(accept).search);
  await expect(page.getByRole("heading", { name: "Be Sam's accountability partner?" })).toBeVisible();
  await page.getByRole("button", { name: "Yes, I'll do it" }).click();
  await expect(page.getByRole("heading", { name: "Thanks for saying yes" })).toBeVisible();

  // Back on the device: the app picks up the answer.
  await page.goto(u("/app/partner"));
  await expect(page.locator("[data-partner-status='active']")).toBeVisible();
  // Turning the silence note off waits 24 hours, and can be cancelled.
  await page.getByRole("switch", { name: /A heads-up if you go quiet/ }).click();
  await expect(page.locator("[data-partner-pending]")).toContainText("Changes that loosen this wait 24 hours");
  await page.getByRole("button", { name: "Cancel the change" }).click();
  await expect(page.locator("[data-partner-pending]")).toHaveCount(0);
  await page.getByRole("button", { name: "End partner notes" }).click();
  await expect(page.locator("[data-partner-pending]")).toContainText("Alex will be told it stopped");
});

test("risk-time check-in: one tap counts as checking in and earns light", async ({ page }) => {
  await onboard(page);
  await page.goto(u("/app/pulse"));
  await expect(page.getByRole("heading", { name: "Your usual time. How’s it going?" })).toBeVisible();
  await page.getByRole("button", { name: "All good" }).click();
  await expect(page.locator("[data-pulse='done']")).toContainText("Good. Checked in.");
  await expect(page.locator("[data-light-toast]")).toContainText("+5 light");
  // The notification's "All good" button lands here and records it straight away; once a day is enough for light.
  await page.goto(u("/app/pulse?a=clear"));
  await expect(page.locator("[data-pulse='done']")).toBeVisible();
});

test("notifications: step-by-step setup, with a test on this device", async ({ page }) => {
  await onboard(page);
  await page.goto(u("/app/settings"));
  await page.locator("summary", { hasText: "Check-ins and reminders" }).click();
  await page.getByRole("link", { name: "Set up notifications, step by step" }).click();
  await expect(page.getByRole("heading", { name: "Turn on notifications" })).toBeVisible();
  // No VAPID keys in the test server: it says so, and the test runs on the device.
  await expect(page.getByText("Scheduled reminders aren’t switched on yet.")).toBeVisible();
  await expect(page.locator("[data-notify-step]").first()).toContainText("Save");
  // Headless Chromium always reports notifications as blocked, so this checks the instructions shown then.
  const allowStep = page.locator("[data-notify-step]", { hasText: "Allow notifications" });
  await expect(allowStep).toContainText("They’re blocked for this app");
  await expect(allowStep.getByRole("button", { name: "I’ve done it" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Send a test" })).toBeDisabled();
  await expect(page.getByText(/At most three a day/)).toBeVisible();
});
