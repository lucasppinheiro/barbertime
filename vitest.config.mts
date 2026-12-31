import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const rootDir = fileURLToPath(new URL(".", import.meta.url));

export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve(rootDir),
    },
  },
  test: {
    env: {
      // Banco só dos testes, criado no primeiro uso.
      DATABASE_URL:
        "postgresql://barbertime:barbertime@localhost:5433/barbertime_test",
      RATE_LIMIT_SECRET: "teste",
    },
    environment: "node",
    globalSetup: "tests/setup.ts",
    include: ["tests/**/*.test.ts"],
  },
});
