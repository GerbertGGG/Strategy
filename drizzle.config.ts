import type { Config } from "drizzle-kit";

// Nur für `drizzle-kit generate` (SQL-Migrationen aus dem Schema-Diff
// erzeugen). Die Migrationen landen direkt im Ordner, den `wrangler d1
// migrations` erwartet (siehe wrangler.jsonc, migrations_dir).
export default {
  schema: "./src/db/schema.ts",
  out: "./migrations",
  dialect: "sqlite",
  // Nur für `drizzle-kit studio` relevant (lokale Authoring-DB ansehen/bearbeiten).
  dbCredentials: {
    url: "./database/local.db",
  },
} satisfies Config;
