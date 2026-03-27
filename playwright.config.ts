import path from "node:path";
import { defineConfig } from "@playwright/test";

const rootDir = path.resolve(__dirname);

export default defineConfig({
  testDir: "./tests/e2e",
  timeout: 90_000,
  use: {
    baseURL: "http://localhost:3200",
    trace: "on-first-retry",
  },
  webServer: {
    command: "npm run dev:e2e",
    cwd: rootDir,
    env: {
      ...process.env,
      DATABASE_URL: "file:./prisma/e2e.db",
      NEXT_PUBLIC_SITE_URL: "http://localhost:3200",
    },
    port: 3200,
    reuseExistingServer: false,
  },
});
