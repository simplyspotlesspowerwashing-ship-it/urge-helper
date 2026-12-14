// Writes public/sw.js from scripts/sw.template.js with a fresh version and the route list.
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const ROUTES = [
  "/",
  "/science",
  "/start",
  "/onboarding",
  "/today",
  "/course",
  "/tools",
  "/progress",
  "/me",
  "/plan",
  "/learn",
  "/session",
  "/booster",
  "/catchup",
  "/checkin/morning",
  "/checkin/evening",
  "/checkin/weekly",
  "/rescore",
  "/urge",
  "/breathe",
  "/journal",
  "/slip",
  "/help",
  "/p",
  "/n",
];
// Wording comes from content/notifications.ts (SPEC.md "Notifications"), the single source.
const { NOTIFICATION_TEXT, NOTIFICATION_URL } = await import("../content/notifications.ts");
const { BUDDY_NOTIFICATION_TEXT } = await import("../content/buddy.ts");
const TEXT = { ...NOTIFICATION_TEXT, fallback: "Your plan is ready." };
void NOTIFICATION_URL;
const version = process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 12) || Date.now().toString(36);
const out = readFileSync(join(root, "scripts/sw.template.js"), "utf8")
  .replace("__VERSION__", version)
  .replace("__BASE__", process.env.STATIC_EXPORT === "1" ? process.env.PAGES_BASE_PATH ?? "" : "")
  // The static export uses trailing slashes; caching "/today" there would store a redirect.
  .replace("__ROUTES__", JSON.stringify(process.env.STATIC_EXPORT === "1" ? ROUTES.map((r) => (r === "/" ? r : r + "/")) : ROUTES))
  .replace("__TEXT__", JSON.stringify(TEXT, null, 2))
  .replace("__BUDDY_TEXT__", JSON.stringify(BUDDY_NOTIFICATION_TEXT, null, 2));
writeFileSync(join(root, "public/sw.js"), out);
console.log(`Wrote public/sw.js (version ${version}, ${ROUTES.length} routes)`);
