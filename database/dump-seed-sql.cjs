// Einmal-Hilfsskript: dumpt den Inhalt von database/local.db (nach `npm run
// db:seed`) als reine INSERT-Statements nach database/seed.sql – zum
// Einspielen der Beispieldaten in Cloudflare D1 via
// `wrangler d1 execute ... --file=database/seed.sql`.
/* eslint-disable @typescript-eslint/no-require-imports */
const { DatabaseSync } = require("node:sqlite");
const fs = require("node:fs");
const path = require("node:path");

const dbPath = path.join(__dirname, "local.db");
const outPath = path.join(__dirname, "seed.sql");

// Reihenfolge wichtig wegen Foreign Keys (Eltern vor Kindern).
const TABLES = [
  "Goal",
  "Battle",
  "KeyResult",
  "Milestone",
  "Kpi",
  "FinancialUpload",
  "FinancialLine",
  "KpiValue",
  "CheckIn",
  "KeyResultCheckIn",
];

const db = new DatabaseSync(dbPath, { readOnly: true });

function sqlLiteral(value) {
  if (value === null || value === undefined) return "NULL";
  if (typeof value === "number") return String(value);
  if (typeof value === "bigint") return String(value);
  return `'${String(value).replace(/'/g, "''")}'`;
}

const lines = [
  "-- Beispieldaten für das Strategy-to-Execution Tool (generiert aus database/seed.ts).",
  "-- Einspielen mit: npx wrangler d1 execute <DB-NAME> --remote --file=database/seed.sql",
  "",
  "PRAGMA defer_foreign_keys = TRUE;",
  "",
];

for (const table of TABLES) {
  const rows = db.prepare(`SELECT * FROM "${table}"`).all();
  if (rows.length === 0) continue;
  const columns = Object.keys(rows[0]);
  lines.push(`-- ${table} (${rows.length} Zeilen)`);
  for (const row of rows) {
    const values = columns.map((c) => sqlLiteral(row[c])).join(", ");
    lines.push(`INSERT INTO "${table}" ("${columns.join('", "')}") VALUES (${values});`);
  }
  lines.push("");
}

db.close();
fs.writeFileSync(outPath, lines.join("\n"));
console.log(`Geschrieben: ${outPath} (${lines.length} Zeilen)`);
