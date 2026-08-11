import Link from "next/link";
import { notFound } from "next/navigation";
import { getFinancialUploadById } from "@/lib/queries";
import { Card, PageHeader } from "@/components/ui/card";
import { ConfirmSubmitButton } from "@/components/ui/confirm-submit-button";
import { formatDateDe, formatNumber, formatPeriod } from "@/lib/domain";
import { deleteUpload } from "@/app/finance/actions";

export const dynamic = "force-dynamic";

export default async function UploadDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const upload = await getFinancialUploadById(id);
  if (!upload) notFound();

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={upload.filename}
        subtitle={`Hochgeladen am ${formatDateDe(upload.createdAt)}${upload.uploadedBy ? ` von ${upload.uploadedBy}` : ""} · ${upload.rowCount} Zeilen`}
        action={
          <ConfirmSubmitButton
            action={deleteUpload.bind(null, upload.id)}
            confirmMessage="Upload löschen? Die daraus abgeleiteten KPI-Werte bleiben als letzter Stand erhalten, der Audit-Trail dieses Uploads geht verloren."
            label="Upload löschen"
          />
        }
      />

      <Card padded={false} className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border-hairline text-left text-xs text-ink-muted">
                <th className="px-4 py-2.5 font-medium">KPI</th>
                <th className="px-4 py-2.5 font-medium">Periode</th>
                <th className="px-4 py-2.5 font-medium">Ist</th>
                <th className="px-4 py-2.5 font-medium">Plan</th>
                <th className="px-4 py-2.5 font-medium">Einheit</th>
              </tr>
            </thead>
            <tbody>
              {upload.lines.map((line) => (
                <tr key={line.id} className="border-b border-border-hairline last:border-0">
                  <td className="px-4 py-2.5 font-medium text-ink-primary">{line.kpiName}</td>
                  <td className="px-4 py-2.5 text-ink-muted">{formatPeriod(line.period)}</td>
                  <td className="px-4 py-2.5 tabular-nums">{line.actual != null ? formatNumber(line.actual, line.unit) : "–"}</td>
                  <td className="px-4 py-2.5 tabular-nums text-ink-muted">{line.plan != null ? formatNumber(line.plan, line.unit) : "–"}</td>
                  <td className="px-4 py-2.5 text-ink-muted">{line.unit ?? "–"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Link href="/finance" className="text-xs font-medium text-accent hover:underline">
        ← Zurück zur Übersicht
      </Link>
    </div>
  );
}
