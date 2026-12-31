import { execSync } from "node:child_process";

export default function setup() {
  execSync("npx prisma migrate deploy", {
    env: {
      ...process.env,
      DATABASE_URL:
        "postgresql://barbertime:barbertime@localhost:5433/barbertime_test",
      DATABASE_URL_UNPOOLED: undefined,
    },
    stdio: "pipe",
  });
}
