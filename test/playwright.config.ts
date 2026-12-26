import { defineConfig, devices } from "@playwright/test";

const port = process.env.E2E_PORT ?? "5180";

/** Browser tests run against the production build (`npm run build` first) with an empty database. */
export default defineConfig({
  testDir: "./e2e",
  outputDir: "../test-results",
  // The tests share one database and one rate limiter, and sign-up is order dependent.
  workers: 1,
  fullyParallel: false,
  forbidOnly: Boolean(process.env.CI),
  retries: 0,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: `http://localhost:${port}`,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [
    // Signing up creates the admin account every other spec signs in with, so it always runs first.
    { name: "auth", testMatch: /auth\.spec\.ts/, use: { ...devices["Desktop Chrome"] } },
    { name: "portal", testIgnore: /auth\.spec\.ts/, dependencies: ["auth"], use: { ...devices["Desktop Chrome"] } },
  ],
  webServer: {
    command: "node scripts/e2e-server.mjs",
    // Run from the repository root, where package.json and node_modules are.
    cwd: "..",
    url: `http://localhost:${port}/api/health`,
    reuseExistingServer: false,
    timeout: 60_000,
  },
});
