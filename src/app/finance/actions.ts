"use server";

import { eq, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getDb } from "@/db";
import { financialLines, financialUploads, kpiValues, kpis } from "@/db/schema";
import { parseCsv, parseLocaleNumber, parsePeriod, guessColumn } from "@/lib/csv";

const MAX_FILE_SIZE = 8 * 1024 * 1024; // 8 MB – reicht für monatliche SAP-Exporte
const PREVIEW_ROWS = 15;

export interface AnalyzeState {
  status: "idle" | "error" | "ok";
  message?: string;
  headers?: string[];
  previewRows?: string[][];
  rowCount?: number;
  delimiter?: string;
  rawText?: string;
  filename?: string;
  uploadedBy?: string;
  guess?: { kpiNameCol: number; periodCol: number; actualCol: number; planCol: number; unitCol: number };
}

export async function analyzeCsv(_prevState: AnalyzeState, formData: FormData): Promise<AnalyzeState> {
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return { status: "error", message: "Bitte eine CSV-Datei auswählen." };
  }
  if (file.size > MAX_FILE_SIZE) {
    return { status: "error", message: "Datei ist zu groß (max. 8 MB). Bitte den Export ggf. filtern." };
  }

  const text = await file.text();
  const { headers, rows, delimiter } = parseCsv(text);

  if (headers.length < 2 || rows.length === 0) {
    return {
      status: "error",
      message: "Konnte keine Tabellenstruktur erkennen. Ist die Datei wirklich eine CSV mit Kopfzeile?",
    };
  }

  return {
    status: "ok",
    headers,
    previewRows: rows.slice(0, PREVIEW_ROWS),
    rowCount: rows.length,
    delimiter,
    rawText: text,
    filename: file.name,
    uploadedBy: String(formData.get("uploadedBy") ?? "").trim(),
    guess: {
      kpiNameCol: guessColumn(headers, ["kpi", "konto", "bezeichnung", "kennzahl", "name"]),
      periodCol: guessColumn(headers, ["periode", "monat", "period", "datum"]),
      actualCol: guessColumn(headers, ["ist", "actual", "wert"]),
      planCol: guessColumn(headers, ["plan", "budget", "soll"]),
      unitCol: guessColumn(headers, ["einheit", "unit"]),
    },
  };
}

export interface ImportState {
  status: "idle" | "error";
  message?: string;
}

export async function confirmImport(_prevState: ImportState, formData: FormData): Promise<ImportState> {
  const rawText = String(formData.get("rawText") ?? "");
  const filename = String(formData.get("filename") ?? "import.csv");
  const uploadedBy = String(formData.get("uploadedBy") ?? "").trim() || null;
  const kpiNameCol = Number(formData.get("kpiNameCol"));
  const periodCol = Number(formData.get("periodCol"));
  const actualCol = Number(formData.get("actualCol"));
  const planColRaw = String(formData.get("planCol") ?? "");
  const unitColRaw = String(formData.get("unitCol") ?? "");
  const planCol = planColRaw === "" ? -1 : Number(planColRaw);
  const unitCol = unitColRaw === "" ? -1 : Number(unitColRaw);

  if (!rawText || Number.isNaN(kpiNameCol) || Number.isNaN(periodCol) || Number.isNaN(actualCol)) {
    return { status: "error", message: "Zuordnung unvollständig. Bitte alle Pflichtfelder auswählen." };
  }

  const { rows } = parseCsv(rawText);

  type Line = { kpiName: string; period: string; actual: number | null; plan: number | null; unit: string | null; raw: string[] };
  const lines: Line[] = [];
  let skipped = 0;

  for (const row of rows) {
    const kpiName = (row[kpiNameCol] ?? "").trim();
    const period = parsePeriod(row[periodCol]);
    const actual = parseLocaleNumber(row[actualCol]);
    if (!kpiName || !period) {
      skipped++;
      continue;
    }
    lines.push({
      kpiName,
      period,
      actual,
      plan: planCol >= 0 ? parseLocaleNumber(row[planCol]) : null,
      unit: unitCol >= 0 ? (row[unitCol] ?? "").trim() || null : null,
      raw: row,
    });
  }

  if (lines.length === 0) {
    return {
      status: "error",
      message: "Keine gültigen Zeilen gefunden. Bitte Spaltenzuordnung und Zahlen-/Periodenformat prüfen.",
    };
  }

  // Hinweis: Cloudflare D1 unterstützt keine mehrschrittigen interaktiven
  // Transaktionen – die Schritte laufen bewusst sequenziell. Bei einem
  // Abbruch mitten im Import bliebe der Upload-Datensatz stehen, ohne
  // vollständige Zeilen/KPI-Werte – für den Anwendungsfall (manueller
  // Monats-Upload durch eine Person) ein akzeptables Restrisiko.
  const db = await getDb();
  const [upload] = await db
    .insert(financialUploads)
    .values({
      filename,
      uploadedBy,
      rowCount: lines.length,
      mapping: JSON.stringify({ kpiNameCol, periodCol, actualCol, planCol, unitCol, skipped }),
    })
    .returning();

  await db.insert(financialLines).values(
    lines.map((l) => ({
      uploadId: upload.id,
      kpiName: l.kpiName,
      period: l.period,
      actual: l.actual,
      plan: l.plan,
      unit: l.unit,
      raw: JSON.stringify(l.raw),
    }))
  );

  // Auf KPI-Ebene aggregieren (mehrere Zeilen je KPI+Periode, z.B. je Kostenstelle, werden summiert)
  const aggregated = new Map<string, { kpiName: string; period: string; actual: number; plan: number; unit: string | null }>();
  for (const l of lines) {
    const key = `${l.kpiName}__${l.period}`;
    const entry = aggregated.get(key) ?? { kpiName: l.kpiName, period: l.period, actual: 0, plan: 0, unit: l.unit };
    entry.actual += l.actual ?? 0;
    entry.plan += l.plan ?? 0;
    entry.unit = entry.unit ?? l.unit;
    aggregated.set(key, entry);
  }

  for (const entry of aggregated.values()) {
    const [kpi] = await db
      .insert(kpis)
      .values({
        name: entry.kpiName,
        category: "Finanzen",
        unit: entry.unit,
        source: "SAP_UPLOAD",
      })
      .onConflictDoUpdate({
        target: kpis.name,
        // Nur die Einheit auffrischen, sonst den bestehenden Datensatz unangetastet lassen
        // (z.B. eine manuell gesetzte Kategorie oder isHeadline-Markierung nicht überschreiben).
        set: { unit: entry.unit ?? sql`${kpis.unit}` },
      })
      .returning();

    await db
      .insert(kpiValues)
      .values({
        kpiId: kpi.id,
        period: entry.period,
        actual: entry.actual,
        plan: entry.plan || null,
        source: "SAP_UPLOAD",
        uploadId: upload.id,
      })
      .onConflictDoUpdate({
        target: [kpiValues.kpiId, kpiValues.period],
        set: {
          actual: entry.actual,
          plan: entry.plan || null,
          source: "SAP_UPLOAD",
          uploadId: upload.id,
        },
      });
  }

  revalidatePath("/dashboard");
  revalidatePath("/kpis");
  revalidatePath("/finance");
  redirect(`/finance/${upload.id}`);
}

export async function deleteUpload(uploadId: string) {
  const db = await getDb();
  await db.delete(financialUploads).where(eq(financialUploads.id, uploadId));
  revalidatePath("/finance");
  revalidatePath("/kpis");
  revalidatePath("/dashboard");
  redirect("/finance");
}
