import { defineConfig, devices } from "@playwright/test";

const baseURL = "http://localhost:3200";

export default defineConfig({
  testDir: "./tests/e2e",
  timeout: 30_000,
  // Os testes disputam a mesma agenda.
  workers: 1,
  use: { baseURL, trace: "retain-on-failure" },
  projects: [
    { name: "computador", use: devices["Desktop Chrome"] },
    { name: "celular", use: devices["Pixel 7"] },
  ],
  webServer: {
    command: "npm run start:e2e",
    env: {
      DATABASE_URL:
        "postgresql://barbertime:barbertime@localhost:5433/barbertime_e2e",
      RATE_LIMIT_SECRET: "teste",
    },
    timeout: 120_000,
    url: baseURL,
  },
});
