import { defineConfig, devices } from "@playwright/test";

const PORT = 5173;
const BASE_URL = `http://localhost:${PORT}`;

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  // In CI a test that only passes on a retry still fails the run. The retries
  // stay: they record a trace (see `trace` below) and show whether the failure
  // repeats. Without this a flaky test turns the run green and nobody looks.
  failOnFlakyTests: !!process.env.CI,
  workers: process.env.CI ? 1 : undefined,
  reporter: process.env.CI ? "github" : "list",

  // Build the IIFE bundle once before running embed.spec.ts.
  globalSetup: "./e2e/global-setup.ts",

  use: {
    baseURL: BASE_URL,
    trace: "on-first-retry",
    actionTimeout: 5_000,
    navigationTimeout: 15_000,
  },

  projects: [
    {
      name: "chromium-desktop",
      use: { ...devices["Desktop Chrome"], viewport: { width: 1280, height: 800 } },
      testIgnore: ["**/mobile.spec.ts"],
    },
    {
      // iPhone 13 emulation runs on WebKit (Mobile Safari), not Chromium —
      // name it accordingly so CI installs the right browser binary.
      name: "mobile-safari",
      use: { ...devices["iPhone 13"] },
      testMatch: ["**/mobile.spec.ts"],
    },
  ],

  webServer: {
    command: "pnpm dev",
    url: BASE_URL,
    reuseExistingServer: !process.env.CI,
    stdout: "ignore",
    stderr: "pipe",
    timeout: 60_000,
  },
});
