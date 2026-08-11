import Link from "next/link";
import { getFinancialUploads } from "@/lib/queries";
import { Card, EmptyState, PageHeader } from "@/components/ui/card";
import { formatDateDe } from "@/lib/domain";

export const dynamic = "force-dynamic";

export default async function FinancePage() {
  const uploads = await getFinancialUploads();

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Finanzen"
        subtitle="Finanzdaten aus SAP werden per CSV-Export hochgeladen und den KPIs zugeordnet."
        action={
          <Link href="/finance/upload" className="btn-primary">
            + SAP-Export hochladen
          </Link>
        }
      />

      {uploads.length === 0 ? (
        <EmptyState
          title="Noch keine Finanzdaten importiert"
          description="Lade einen CSV-Export aus SAP hoch, um Ist- und Plan-Werte als KPIs verfügbar zu machen."
          action={
            <Link href="/finance/upload" className="btn-primary mt-2">
              + SAP-Export hochladen
            </Link>
          }
        />
      ) : (
        <Card padded={false} className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border-hairline text-left text-xs text-ink-muted">
                  <th className="px-4 py-2.5 font-medium">Datei</th>
                  <th className="px-4 py-2.5 font-medium">Hochgeladen</th>
                  <th className="px-4 py-2.5 font-medium">Von</th>
                  <th className="px-4 py-2.5 font-medium">Zeilen</th>
                </tr>
              </thead>
              <tbody>
                {uploads.map((u) => (
                  <tr key={u.id} className="border-b border-border-hairline last:border-0 hover:bg-status-neutral-soft/40">
                    <td className="px-4 py-3">
                      <Link href={`/finance/${u.id}`} className="font-medium text-ink-primary hover:underline">
                        {u.filename}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-ink-muted">{formatDateDe(u.createdAt)}</td>
                    <td className="px-4 py-3 text-ink-muted">{u.uploadedBy ?? "–"}</td>
                    <td className="px-4 py-3 text-ink-muted">{u._count.lines}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
