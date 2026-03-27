import fs from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";

const projectRoot = process.cwd();
const databaseUrl = process.env.DATABASE_URL ?? "file:./prisma/dev.db";

if (!databaseUrl.startsWith("file:")) {
  throw new Error(`Unsupported DATABASE_URL: ${databaseUrl}`);
}

const databasePath = path.resolve(projectRoot, databaseUrl.slice("file:".length));
const migrationsDir = path.resolve(projectRoot, "prisma", "migrations");

fs.mkdirSync(path.dirname(databasePath), { recursive: true });

const db = new Database(databasePath);

db.exec(`
  CREATE TABLE IF NOT EXISTS __barbertime_migrations (
    id TEXT PRIMARY KEY,
    appliedAt TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
`);

const appliedMigrations = new Set(
  db
    .prepare("SELECT id FROM __barbertime_migrations")
    .all()
    .map((row) => row.id),
);

const migrationDirectories = fs
  .readdirSync(migrationsDir, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
  .sort();

for (const migrationId of migrationDirectories) {
  if (appliedMigrations.has(migrationId)) {
    continue;
  }

  const migrationPath = path.join(migrationsDir, migrationId, "migration.sql");
  const migrationSql = fs.readFileSync(migrationPath, "utf8");

  const applyMigration = db.transaction(() => {
    db.exec(migrationSql);
    db.prepare("INSERT INTO __barbertime_migrations (id) VALUES (?)").run(
      migrationId,
    );
  });

  applyMigration();
  console.log(`Applied migration ${migrationId}`);
}

db.close();
console.log(`Database ready at ${databasePath}`);
