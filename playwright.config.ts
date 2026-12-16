import { defineConfig, devices } from "@playwright/test";

const PORT = 3100;

export default defineConfig({
  testDir: "e2e",
  timeout: 60_000,
  fullyParallel: true,
  workers: 3,
  reporter: [["list"]],
  use: { baseURL: `http://localhost:${PORT}`, ...devices["Pixel 7"], trace: "off" },
  webServer: {
    // Production build: the service worker is only registered there.
    command: `npx next start -p ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: true,
    // The partner tests read invites from the in-memory outbox and run the scheduler's tick.
    env: { PARTNER_TEST_OUTBOX: "1", CRON_SECRET: "test-secret" },
    timeout: 60_000,
  },
});
