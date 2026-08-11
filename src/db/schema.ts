import { sql } from "drizzle-orm";
import { integer, real, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";

// Drizzle-Schema für Cloudflare D1 (SQLite-Dialekt). Ersetzt die frühere
// Prisma-Variante – Prismas WASM-Query-Compiler lässt sich in der
// Cloudflare-Workers-Sandbox nicht zur Laufzeit kompilieren (siehe README,
// Abschnitt "Deployment auf Cloudflare"), Drizzle kommt ohne eigene Engine
// aus und ist der von Cloudflare empfohlene Weg für D1.

function id() {
  return text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID());
}

function createdAt() {
  return integer("createdAt", { mode: "timestamp_ms" })
    .notNull()
    .default(sql`(unixepoch('subsecond') * 1000)`);
}

// ---------------------------------------------------------------------------
// Strategie-Ebene: 3-Jahresziele
// ---------------------------------------------------------------------------
export const goals = sqliteTable("Goal", {
  id: id(),
  title: text("title").notNull(),
  description: text("description"),
  horizonYear: integer("horizonYear").notNull(),
  owner: text("owner"),
  statusOverride: text("statusOverride"),
  order: integer("order").notNull().default(0),
  createdAt: createdAt(),
  updatedAt: integer("updatedAt", { mode: "timestamp_ms" })
    .notNull()
    .default(sql`(unixepoch('subsecond') * 1000)`)
    .$onUpdateFn(() => new Date()),
});

// ---------------------------------------------------------------------------
// "Change the Business": Must-Win Battles, geführt als OKRs
// ---------------------------------------------------------------------------
export const battles = sqliteTable("Battle", {
  id: id(),
  goalId: text("goalId").references(() => goals.id, { onDelete: "set null" }),
  title: text("title").notNull(),
  description: text("description"),
  owner: text("owner"),
  timeframe: text("timeframe"),
  statusOverride: text("statusOverride"),
  order: integer("order").notNull().default(0),
  archived: integer("archived", { mode: "boolean" }).notNull().default(false),
  createdAt: createdAt(),
  updatedAt: integer("updatedAt", { mode: "timestamp_ms" })
    .notNull()
    .default(sql`(unixepoch('subsecond') * 1000)`)
    .$onUpdateFn(() => new Date()),
});

export const keyResults = sqliteTable("KeyResult", {
  id: id(),
  battleId: text("battleId")
    .notNull()
    .references(() => battles.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  unit: text("unit"),
  startValue: real("startValue").notNull().default(0),
  targetValue: real("targetValue").notNull(),
  currentValue: real("currentValue").notNull().default(0),
  direction: text("direction").notNull().default("increase"),
  order: integer("order").notNull().default(0),
});

export const milestones = sqliteTable("Milestone", {
  id: id(),
  battleId: text("battleId")
    .notNull()
    .references(() => battles.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  dueDate: integer("dueDate", { mode: "timestamp_ms" }).notNull(),
  completedAt: integer("completedAt", { mode: "timestamp_ms" }),
  status: text("status").notNull().default("PLANNED"),
  owner: text("owner"),
  order: integer("order").notNull().default(0),
  createdAt: createdAt(),
});

// Monatliche Rückmeldung / Check-in pro Must-Win Battle (einfache Eingabemaske)
export const checkIns = sqliteTable(
  "CheckIn",
  {
    id: id(),
    battleId: text("battleId")
      .notNull()
      .references(() => battles.id, { onDelete: "cascade" }),
    period: text("period").notNull(), // "YYYY-MM"
    rag: text("rag").notNull(),
    progressSummary: text("progressSummary"),
    risks: text("risks"),
    nextSteps: text("nextSteps"),
    author: text("author"),
    createdAt: createdAt(),
  },
  (t) => [uniqueIndex("CheckIn_battleId_period_key").on(t.battleId, t.period)]
);

export const keyResultCheckIns = sqliteTable(
  "KeyResultCheckIn",
  {
    id: id(),
    checkInId: text("checkInId")
      .notNull()
      .references(() => checkIns.id, { onDelete: "cascade" }),
    keyResultId: text("keyResultId")
      .notNull()
      .references(() => keyResults.id, { onDelete: "cascade" }),
    value: real("value").notNull(),
  },
  (t) => [uniqueIndex("KeyResultCheckIn_checkInId_keyResultId_key").on(t.checkInId, t.keyResultId)]
);

// ---------------------------------------------------------------------------
// KPI-Management (operativ + finanziell)
// ---------------------------------------------------------------------------
export const kpis = sqliteTable(
  "Kpi",
  {
    id: id(),
    name: text("name").notNull(),
    category: text("category").notNull().default("Finanzen"),
    unit: text("unit"),
    direction: text("direction").notNull().default("increase"),
    target: real("target"),
    isHeadline: integer("isHeadline", { mode: "boolean" }).notNull().default(false),
    source: text("source").notNull().default("MANUAL"),
    createdAt: createdAt(),
  },
  (t) => [uniqueIndex("Kpi_name_key").on(t.name)]
);

export const kpiValues = sqliteTable(
  "KpiValue",
  {
    id: id(),
    kpiId: text("kpiId")
      .notNull()
      .references(() => kpis.id, { onDelete: "cascade" }),
    period: text("period").notNull(), // "YYYY-MM"
    actual: real("actual"),
    plan: real("plan"),
    forecast: real("forecast"),
    source: text("source").notNull().default("MANUAL"),
    uploadId: text("uploadId").references(() => financialUploads.id, { onDelete: "set null" }),
    createdAt: createdAt(),
  },
  (t) => [uniqueIndex("KpiValue_kpiId_period_key").on(t.kpiId, t.period)]
);

// ---------------------------------------------------------------------------
// Finanzdaten-Import (SAP-Export als CSV-Upload, kein Live-Interface)
// ---------------------------------------------------------------------------
export const financialUploads = sqliteTable("FinancialUpload", {
  id: id(),
  filename: text("filename").notNull(),
  uploadedBy: text("uploadedBy"),
  rowCount: integer("rowCount").notNull().default(0),
  mapping: text("mapping"), // JSON: verwendetes Spalten-Mapping
  createdAt: createdAt(),
});

export const financialLines = sqliteTable("FinancialLine", {
  id: id(),
  uploadId: text("uploadId")
    .notNull()
    .references(() => financialUploads.id, { onDelete: "cascade" }),
  kpiName: text("kpiName").notNull(),
  period: text("period").notNull(),
  actual: real("actual"),
  plan: real("plan"),
  unit: text("unit"),
  raw: text("raw"), // JSON der Originalzeile (Audit-Trail)
  createdAt: createdAt(),
});
