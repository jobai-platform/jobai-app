import { defineConfig, devices } from "@playwright/test";

const useBackend = process.env.PLAYWRIGHT_BACKEND === "1";
const useExternalWebServer = process.env.PLAYWRIGHT_EXTERNAL_SERVER === "1";

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: "list",
  use: {
    baseURL: "http://localhost:3001",
    trace: "on-first-retry",
  },
  expect: {
    timeout: 15_000,
  },
  webServer: useExternalWebServer
    ? undefined
    : {
        command: useBackend
          ? "NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:5001/api/v1 NEXT_PUBLIC_AUTH_REPOSITORY=http pnpm dev"
          : "PLAYWRIGHT_FAKE_AUTH=1 NEXT_PUBLIC_API_BASE_URL= NEXT_PUBLIC_AUTH_REPOSITORY=fake pnpm dev",
        url: "http://localhost:3001",
        // E2E must start with the environment declared above. Reusing a dev server
        // started with .env can silently switch the suite from fake auth to the real API.
        reuseExistingServer: process.env.PLAYWRIGHT_REUSE_SERVER === "1",
        timeout: 120_000,
      },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
    {
      name: "webkit",
      use: { ...devices["Desktop Safari"] },
    },
    {
      name: "mobile",
      use: { ...devices["Pixel 5"] },
    },
  ],
});
