"use client";

import { useActionState } from "react";
import { Card, CardHeader } from "@/components/ui/card";
import { analyzeCsv, confirmImport, type AnalyzeState, type ImportState } from "@/app/finance/actions";

const initialAnalyze: AnalyzeState = { status: "idle" };
const initialImport: ImportState = { status: "idle" };

export function UploadWizard() {
  const [analyzeState, analyzeAction, analyzePending] = useActionState(analyzeCsv, initialAnalyze);
  const [importState, importAction, importPending] = useActionState(confirmImport, initialImport);

  if (analyzeState.status !== "ok") {
    return (
      <Card>
        <CardHeader
          title="1. CSV-Datei hochladen"
          subtitle="Export aus SAP (oder Excel als CSV gespeichert). Trennzeichen und Zahlenformat werden automatisch erkannt."
        />
        <form action={analyzeAction} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="file" className="text-xs font-medium text-ink-secondary">
              CSV-Datei
            </label>
            <input id="file" name="file" type="file" accept=".csv,text/csv" required className="input" />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="uploadedBy" className="text-xs font-medium text-ink-secondary">
              Hochgeladen von
            </label>
            <input id="uploadedBy" name="uploadedBy" placeholder="Name" className="input" />
          </div>
          {analyzeState.status === "error" && (
            <p className="text-sm font-medium text-status-critical">{analyzeState.message}</p>
          )}
          <div className="flex justify-end">
            <button type="submit" disabled={analyzePending} className="btn-primary">
              {analyzePending ? "Analysiere…" : "Datei analysieren"}
            </button>
          </div>
        </form>
      </Card>
    );
  }

  const { headers = [], previewRows = [], rowCount = 0, rawText = "", filename = "", uploadedBy = "", guess } = analyzeState;
  const colOptions = headers.map((h, i) => ({ value: i, label: h || `Spalte ${i + 1}` }));

  return (
    <Card>
      <CardHeader
        title="2. Spalten zuordnen & prüfen"
        subtitle={`${filename} · ${rowCount} Datenzeilen erkannt. Bitte Zuordnung prüfen, ggf. anpassen.`}
      />
      <form action={importAction} className="flex flex-col gap-5">
        <input type="hidden" name="rawText" defaultValue={rawText} />
        <input type="hidden" name="filename" defaultValue={filename} />
        <input type="hidden" name="uploadedBy" defaultValue={uploadedBy} />

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <MappingField
            label="KPI / Konto-Bezeichnung"
            name="kpiNameCol"
            options={colOptions}
            defaultValue={guess?.kpiNameCol}
            required
          />
          <MappingField label="Periode (Monat)" name="periodCol" options={colOptions} defaultValue={guess?.periodCol} required />
          <MappingField label="Ist-Wert" name="actualCol" options={colOptions} defaultValue={guess?.actualCol} required />
          <MappingField label="Plan-Wert (optional)" name="planCol" options={colOptions} defaultValue={guess?.planCol} />
          <MappingField label="Einheit (optional)" name="unitCol" options={colOptions} defaultValue={guess?.unitCol} />
        </div>

        <div>
          <p className="mb-2 text-xs font-medium text-ink-secondary">Vorschau (erste {previewRows.length} Zeilen)</p>
          <div className="overflow-x-auto rounded-lg border border-border-hairline">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-border-hairline bg-status-neutral-soft/50 text-left text-ink-muted">
                  {headers.map((h, i) => (
                    <th key={i} className="px-3 py-2 font-medium whitespace-nowrap">
                      {h || `Spalte ${i + 1}`}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {previewRows.map((row, ri) => (
                  <tr key={ri} className="border-b border-border-hairline last:border-0">
                    {row.map((cell, ci) => (
                      <td key={ci} className="px-3 py-1.5 whitespace-nowrap text-ink-secondary">
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <p className="text-[11px] text-ink-muted">
          Mehrere Zeilen mit gleicher KPI-Bezeichnung und Periode (z.B. je Kostenstelle) werden beim Import je KPI
          und Monat aufsummiert.
        </p>

        {importState.status === "error" && (
          <p className="text-sm font-medium text-status-critical">{importState.message}</p>
        )}

        <div className="flex justify-end gap-2">
          {/* Bewusst ein normaler Link mit vollem Reload, um den lokalen Wizard-Status
              (useActionState) zurückzusetzen, statt einer client-seitigen Navigation. */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href="/finance/upload" className="btn-secondary">
            Andere Datei wählen
          </a>
          <button type="submit" disabled={importPending} className="btn-primary">
            {importPending ? "Importiere…" : `Import bestätigen (${rowCount} Zeilen)`}
          </button>
        </div>
      </form>
    </Card>
  );
}

function MappingField({
  label,
  name,
  options,
  defaultValue,
  required,
}: {
  label: string;
  name: string;
  options: { value: number; label: string }[];
  defaultValue?: number;
  required?: boolean;
}) {
  const hasGuess = defaultValue != null && defaultValue >= 0;
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={name} className="text-xs font-medium text-ink-secondary">
        {label}
      </label>
      <select
        id={name}
        name={name}
        required={required}
        defaultValue={hasGuess ? defaultValue : ""}
        className="input"
      >
        <option value="" disabled={required}>
          {required ? "-- Bitte wählen --" : "Keine"}
        </option>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}
