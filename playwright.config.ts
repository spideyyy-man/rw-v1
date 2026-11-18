import { defineConfig, devices } from "@playwright/test";

/**
 * End-to-end tests for the v1 Next.js site.
 *
 * Runs against the dev server on :3000 (started if it is not already up).
 * BASE_URL points the suite at another server instead, e.g. a staging copy:
 *   BASE_URL=http://localhost:3010 npm run test:e2e
 * Uses the installed Chrome (channel "chrome"); no browser download needed.
 */
const external = process.env.BASE_URL;
const baseURL = external ?? "http://localhost:3000";

export default defineConfig({
  testDir: "./e2e",
  outputDir: "./e2e/.results",
  fullyParallel: true,
  // The dev server compiles pages on first request; more workers than this
  // made first loads time out on a busy machine.
  workers: 2,
  retries: 0,
  // Generous: the dev server compiles each page on its first request.
  timeout: 90_000,
  expect: { timeout: 10_000 },
  reporter: [["list"]],
  use: {
    baseURL,
    channel: "chrome",
    trace: "retain-on-failure",
  },
  projects: [{ name: "chrome", use: { ...devices["Desktop Chrome"], channel: "chrome" } }],
  webServer: external
    ? undefined
    : {
        command: "npm run dev",
        url: baseURL,
        reuseExistingServer: true,
        timeout: 180_000,
      },
});
