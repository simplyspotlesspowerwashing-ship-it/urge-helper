import { expect, test } from "@playwright/test";
import { onboard } from "./helpers";
import { PATH } from "../content/explore-path";

test("every in-app link opens a real page", async ({ page }) => {
  test.setTimeout(600_000);
  await onboard(page);
  const seen = new Set<string>();
  const queue = ["/", "/app/course", "/app/learn", "/app/explore", "/app/me", "/app/settings", "/app/help", "/science", "/app/tools", "/app/plan", "/app/progress", "/app/journal", "/app/account", "/app/notifications", "/app/urge", "/app/breathe", "/app/partner", "/app/commit", "/privacy", "/terms", "/app/feedback", "/app/checkin/morning", "/app/checkin/afternoon", "/app/checkin/evening"];
  const bad: string[] = [];
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(`${page.url()} :: ${e.message}`));
  while (queue.length) {
    const u = queue.shift()!;
    const key = u.split("#")[0];
    if (seen.has(key)) continue;
    seen.add(key);
    // Files (calendar reminders) download instead of opening: check that they're served.
    if (/\.ics$/.test(key)) {
      const f = await page.request.get(key);
      if (!f.ok()) bad.push(`${f.status()} ${key}`);
      continue;
    }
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
    const href = x.kind === "read" ? `/app/explore/read?id=${x.read.id}` : x.kind === "lesson" ? `/app/explore/lesson?id=${x.lesson.id}` : x.kind === "practice" ? `/app/explore/practice?id=${x.skill}` : null;
    if (!href) continue;
    await page.goto(href);
    await expect(page.locator("h1").first()).toBeVisible();
    if (await page.getByText(/isn't here/).count()) bad.push(href);
  }
  console.log("BAD", bad);
  expect(bad).toEqual([]);
});

test("no page spills sideways on a small phone", async ({ page }) => {
  test.setTimeout(240_000);
  await page.setViewportSize({ width: 360, height: 780 });
  await onboard(page);
  const routes = ["/", "/science", "/app/me", "/app/course", "/app/learn", "/app/explore", "/app/settings", "/app/help", "/app/tools", "/app/plan", "/app/progress", "/app/journal", "/app/account", "/app/notifications", "/app/urge", "/app/breathe", "/app/partner", "/app/commit", "/privacy", "/terms", "/app/feedback", "/app/checkin/morning", "/app/checkin/afternoon", "/app/checkin/evening", "/app/explore/read?id=testosterone", "/app/session?day=1"];
  const problems: string[] = [];
  for (const r of routes) {
    await page.goto(r);
    await page.waitForTimeout(500);
    const bad = await page.evaluate(() => {
      const w = document.documentElement.clientWidth;
      const out: string[] = [];
      document.querySelectorAll("body *").forEach((el) => {
        const b = el.getBoundingClientRect();
        if (!b.width || b.right <= w + 1 || getComputedStyle(el).position === "fixed") return;
        for (let p = el.parentElement; p; p = p.parentElement) {
          if (/(auto|scroll|hidden|clip)/.test(getComputedStyle(p).overflowX)) return;
        }
        out.push(`${el.tagName}: ${(el.textContent || "").trim().slice(0, 30)}`);
      });
      return out.slice(0, 3);
    });
    if (bad.length) problems.push(`${r} -> ${bad.join(" | ")}`);
  }
  expect(problems).toEqual([]);
});
