import { defineConfig, devices } from "@playwright/test";

// Runs the e2e flows against the static GitHub Pages build (out/), served under /urge-helper like Pages does.
// Build first: STATIC_EXPORT=1 PAGES_BASE_PATH=/urge-helper npm run build (with src/app/api removed).
const PORT = 3200;
process.env.UH_STATIC = "1"; // tests that differ on the static build read this

export default defineConfig({
  testDir: "e2e",
  timeout: 60_000,
  fullyParallel: true,
  workers: 3,
  reporter: [["list"]],
  use: { baseURL: `http://localhost:${PORT}`, ...devices["Pixel 7"], trace: "off" },
  webServer: {
    command: `node scripts/serve-pages.mjs ${PORT}`,
    url: `http://localhost:${PORT}/urge-helper/`,
    reuseExistingServer: true,
    timeout: 30_000,
  },
});
