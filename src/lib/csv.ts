// Hilfsfunktionen für den SAP-CSV-Import: robustes Parsen deutscher
// Zahlen-/Datumsformate, ohne dass der Excel/SAP-Export ein festes
// Layout einhalten muss (Spalten werden im Upload-Wizard frei zugeordnet).

/** Erkennt "1.234,56", "1234,56", "1234.56", "8,7%", "(1.234,56)" etc. */
export function parseLocaleNumber(raw: string | undefined | null): number | null {
  if (raw == null) return null;
  let s = String(raw).trim();
  if (s.length === 0) return null;
  s = s.replace(/[€$%\s]/g, "");

  let negative = false;
  if (/^\(.*\)$/.test(s)) {
    negative = true;
    s = s.slice(1, -1);
  }
  if (s.startsWith("-")) {
    negative = true;
    s = s.slice(1);
  } else if (s.startsWith("+")) {
    s = s.slice(1);
  }

  const hasComma = s.includes(",");
  const hasDot = s.includes(".");

  if (hasComma && hasDot) {
    if (s.lastIndexOf(",") > s.lastIndexOf(".")) {
      s = s.replace(/\./g, "").replace(",", ".");
    } else {
      s = s.replace(/,/g, "");
    }
  } else if (hasComma) {
    s = s.replace(",", ".");
  } else if (hasDot) {
    const parts = s.split(".");
    if (parts.length === 2 && parts[1].length === 3 && parts[0].length <= 3) {
      // "1.234" – deutsche Tausendertrennung ohne Nachkommastellen
      s = parts.join("");
    }
  }

  const n = Number(s);
  if (!Number.isFinite(n)) return null;
  return negative ? -n : n;
}

const MONTH_NAMES_DE: Record<string, number> = {
  januar: 1,
  jan: 1,
  februar: 2,
  feb: 2,
  märz: 3,
  maerz: 3,
  mär: 3,
  april: 4,
  apr: 4,
  mai: 5,
  juni: 6,
  jun: 6,
  juli: 7,
  jul: 7,
  august: 8,
  aug: 8,
  september: 9,
  sep: 9,
  sept: 9,
  oktober: 10,
  okt: 10,
  november: 11,
  nov: 11,
  dezember: 12,
  dez: 12,
};

function pad(n: number): string {
  return String(n).padStart(2, "0");
}

/** Erkennt u.a. "2026-08", "08/2026", "8.2026", "01.08.2026", "2026-08-01", "August 2026". */
export function parsePeriod(raw: string | undefined | null): string | null {
  if (raw == null) return null;
  const s = String(raw).trim();
  if (!s) return null;
  let m: RegExpExecArray | null;

  if ((m = /^(\d{4})[-/.](\d{1,2})$/.exec(s))) return `${m[1]}-${pad(Number(m[2]))}`;
  if ((m = /^(\d{1,2})[-/.](\d{4})$/.exec(s))) return `${m[2]}-${pad(Number(m[1]))}`;
  if ((m = /^(\d{4})-(\d{1,2})-\d{1,2}$/.exec(s))) return `${m[1]}-${pad(Number(m[2]))}`;
  if ((m = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(s))) return `${m[3]}-${pad(Number(m[2]))}`;
  if ((m = /^([a-zA-ZäöüÄÖÜ]+)\s+(\d{4})$/.exec(s))) {
    const month = MONTH_NAMES_DE[m[1].toLowerCase()];
    if (month) return `${m[2]}-${pad(month)}`;
  }
  return null;
}

/** Findet den Index der ersten Spalte, deren Header eines der Stichworte enthält. */
export function guessColumn(headers: string[], keywords: string[]): number {
  const lower = headers.map((h) => h.toLowerCase());
  for (const kw of keywords) {
    const idx = lower.findIndex((h) => h.includes(kw));
    if (idx !== -1) return idx;
  }
  return -1;
}

/** Sehr simpler, robuster CSV-Parser: erkennt Trennzeichen (",", ";", Tab) automatisch,
 * unterstützt in Anführungszeichen gesetzte Felder. Kein Streaming – für Uploads bis
 * einige MB ausreichend, wie sie bei monatlichen SAP-Exporten typisch sind. */
export function parseCsv(text: string): { headers: string[]; rows: string[][]; delimiter: string } {
  const cleaned = text.replace(/^﻿/, ""); // BOM entfernen
  const firstLine = cleaned.split(/\r\n|\n/, 1)[0] ?? "";
  const candidates = [";", ",", "\t"];
  const delimiter = candidates.reduce((best, c) => (count(firstLine, c) > count(firstLine, best) ? c : best), ";");

  const rows: string[][] = [];
  let field = "";
  let row: string[] = [];
  let inQuotes = false;

  for (let i = 0; i < cleaned.length; i++) {
    const char = cleaned[i];
    const next = cleaned[i + 1];

    if (inQuotes) {
      if (char === '"' && next === '"') {
        field += '"';
        i++;
      } else if (char === '"') {
        inQuotes = false;
      } else {
        field += char;
      }
      continue;
    }

    if (char === '"') {
      inQuotes = true;
    } else if (char === delimiter) {
      row.push(field);
      field = "";
    } else if (char === "\n" || char === "\r") {
      if (char === "\r" && next === "\n") i++;
      row.push(field);
      field = "";
      if (row.some((f) => f.trim().length > 0)) rows.push(row);
      row = [];
    } else {
      field += char;
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    if (row.some((f) => f.trim().length > 0)) rows.push(row);
  }

  const [headers, ...dataRows] = rows;
  return { headers: headers ?? [], rows: dataRows, delimiter };
}

function count(s: string, char: string): number {
  return s.split(char).length - 1;
}
