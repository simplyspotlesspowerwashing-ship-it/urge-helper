import { expect, test } from "@playwright/test";
import { onboard } from "./helpers";
import { PATH } from "../content/explore-path";

test("every in-app link opens a real page", async ({ page }) => {
  test.setTimeout(600_000);
  await onboard(page);
  const seen = new Set<string>();
  const queue = ["/", "/course", "/learn", "/explore", "/me", "/settings", "/help", "/science", "/tools", "/plan", "/progress", "/journal", "/account", "/notifications", "/urge", "/breathe", "/partner", "/commit", "/checkin/morning", "/checkin/evening"];
  const bad: string[] = [];
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(`${page.url()} :: ${e.message}`));
  while (queue.length) {
    const u = queue.shift()!;
    const key = u.split("#")[0];
    if (seen.has(key)) continue;
    seen.add(key);
    const r = await page.goto(key, { waitUntil: "networkidle" }).catch(() => null);
    if (!r || r.status() >= 400) { bad.push(`${r?.status()} ${key}`); continue; }
    const body = (await page.locator("body").innerText()).slice(0, 4000);
    if (/This page could not be found|404/.test(body)) bad.push(`notfound ${key}`);
    const hrefs = await page.locator("a[href^='/']").evaluateAll((as) => as.map((a) => a.getAttribute("href")!));
    for (const h of hrefs) if (!seen.has(h.split("#")[0]) && !h.startsWith("/api")) queue.push(h);
  }
  console.log(`visited ${seen.size}`);
  console.log("BAD", JSON.stringify(bad, null, 1));
  console.log("ERRORS", JSON.stringify(errors.slice(0, 20), null, 1));
  expect(bad).toEqual([]);
});

test("every Explore read, lesson and practice opens", async ({ page }) => {
  test.setTimeout(600_000);
  await onboard(page);
  const bad: string[] = [];
  for (const x of PATH) {
    const href = x.kind === "read" ? `/explore/read?id=${x.read.id}` : x.kind === "lesson" ? `/explore/lesson?id=${x.lesson.id}` : x.kind === "practice" ? `/explore/practice?id=${x.skill}` : null;
    if (!href) continue;
    await page.goto(href);
    await expect(page.locator("h1").first()).toBeVisible();
    if (await page.getByText(/isn't here/).count()) bad.push(href);
  }
  console.log("BAD", bad);
  expect(bad).toEqual([]);
});
