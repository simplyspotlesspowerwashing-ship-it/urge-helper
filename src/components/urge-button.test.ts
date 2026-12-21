import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";

// A full prefetch broke Help now on GitHub Pages (the tap did nothing), and next start can't show it.
it("Help now has no prefetch prop", () => {
  const src = readFileSync(join(__dirname, "shell.tsx"), "utf8");
  const body = src.slice(src.indexOf("export function UrgeButton"), src.indexOf("/* ---------- App data context"));
  expect(body).toContain('href="/app/urge"');
  expect(body).not.toMatch(/\bprefetch\b(?!\s*=\s*\{false\})/);
});
