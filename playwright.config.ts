import { defineConfig } from "@playwright/test";
import { existsSync } from "node:fs";
process.loadEnvFile(".env.local");
export default defineConfig({
  testDir: "tests/e2e",
  timeout: 180000,
  workers: 1,
  expect: { timeout: 15000 },
  use: {
    baseURL: "http://localhost:3000",
    launchOptions: {
      executablePath: existsSync("/usr/bin/chromium")
        ? "/usr/bin/chromium"
        : undefined,
    },
    screenshot: "only-on-failure",
  },
});
