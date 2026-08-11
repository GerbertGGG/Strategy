import Link from "next/link";
import { notFound } from "next/navigation";
import { getKpiById } from "@/lib/queries";
import { Card, CardHeader, PageHeader } from "@/components/ui/card";
import { ConfirmSubmitButton } from "@/components/ui/confirm-submit-button";
import { KpiTrendChart } from "@/components/charts/kpi-trend-chart";
import { currentPeriod, deltaVsPlan, formatNumber, formatPeriod, formatSignedNumber } from "@/lib/domain";
import { deleteKpi, deleteKpiValue, upsertKpiValue } from "@/app/kpis/actions";
import { clsx } from "clsx";

export const dynamic = "force-dynamic";

export default async function KpiDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const kpi = await getKpiById(id);
  if (!kpi) notFound();

  const sortedDesc = [...kpi.values].sort((a, b) => (a.period < b.period ? 1 : -1));

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={kpi.name}
        subtitle={`${kpi.category}${kpi.unit ? ` · ${kpi.unit}` : ""} · Ziel: ${
          kpi.direction === "increase" ? "steigend" : "sinkend"
        }${kpi.target != null ? ` · Zielwert ${formatNumber(kpi.target, kpi.unit)}` : ""}`}
        action={
          <div className="flex items-center gap-2">
            <Link href={`/kpis/${kpi.id}/edit`} className="btn-secondary">
              Bearbeiten
            </Link>
            <ConfirmSubmitButton
              action={deleteKpi.bind(null, kpi.id)}
              confirmMessage={`KPI "${kpi.name}" inkl. aller Werte wirklich löschen?`}
              label="Löschen"
            />
          </div>
        }
      />

      <Card>
        <CardHeader title="Verlauf" subtitle="Ist vs. Plan" />
        {kpi.values.length === 0 ? (
          <p className="text-sm text-ink-muted">Noch keine Werte erfasst.</p>
        ) : (
          <KpiTrendChart
            data={kpi.values.map((v) => ({ period: v.period, actual: v.actual, plan: v.plan }))}
            unit={kpi.unit}
            height={240}
          />
        )}
      </Card>

      <Card>
        <CardHeader title="Wert erfassen / aktualisieren" subtitle="Manuelle Pflege je Periode (Monat)." />
        <form action={upsertKpiValue.bind(null, kpi.id)} className="grid grid-cols-2 gap-3 sm:grid-cols-5 sm:items-end">
          <div className="col-span-2 flex flex-col gap-1.5 sm:col-span-1">
            <label htmlFor="period" className="text-xs font-medium text-ink-secondary">
              Periode
            </label>
            <input id="period" name="period" type="month" required defaultValue={currentPeriod()} className="input" />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="actual" className="text-xs font-medium text-ink-secondary">
              Ist
            </label>
            <input id="actual" name="actual" type="number" step="any" className="input" />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="plan" className="text-xs font-medium text-ink-secondary">
              Plan
            </label>
            <input id="plan" name="plan" type="number" step="any" className="input" />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="forecast" className="text-xs font-medium text-ink-secondary">
              Forecast
            </label>
            <input id="forecast" name="forecast" type="number" step="any" className="input" />
          </div>
          <button type="submit" className="btn-primary">
            Speichern
          </button>
        </form>
      </Card>

      <Card padded={false} className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border-hairline text-left text-xs text-ink-muted">
                <th className="px-4 py-2.5 font-medium">Periode</th>
                <th className="px-4 py-2.5 font-medium">Ist</th>
                <th className="px-4 py-2.5 font-medium">Plan</th>
                <th className="px-4 py-2.5 font-medium">Delta</th>
                <th className="px-4 py-2.5 font-medium">Forecast</th>
                <th className="px-4 py-2.5 font-medium">Quelle</th>
                <th className="px-4 py-2.5" />
              </tr>
            </thead>
            <tbody>
              {sortedDesc.map((v) => {
                const delta = v.actual != null && v.plan != null ? deltaVsPlan(v.actual, v.plan, kpi.direction) : null;
                return (
                  <tr key={v.id} className="border-b border-border-hairline last:border-0">
                    <td className="px-4 py-2.5 font-medium text-ink-primary">{formatPeriod(v.period)}</td>
                    <td className="px-4 py-2.5 tabular-nums">{v.actual != null ? formatNumber(v.actual, kpi.unit) : "–"}</td>
                    <td className="px-4 py-2.5 tabular-nums text-ink-muted">{v.plan != null ? formatNumber(v.plan, kpi.unit) : "–"}</td>
                    <td
                      className={clsx(
                        "px-4 py-2.5 tabular-nums font-medium",
                        delta?.good === true && "text-status-good",
                        delta?.good === false && "text-status-critical"
                      )}
                    >
                      {delta ? formatSignedNumber(delta.diff, kpi.unit) : "–"}
                    </td>
                    <td className="px-4 py-2.5 tabular-nums text-ink-muted">{v.forecast != null ? formatNumber(v.forecast, kpi.unit) : "–"}</td>
                    <td className="px-4 py-2.5 text-xs text-ink-muted">{v.source === "SAP_UPLOAD" ? "SAP-Upload" : "Manuell"}</td>
                    <td className="px-4 py-2.5 text-right">
                      <ConfirmSubmitButton
                        action={deleteKpiValue.bind(null, kpi.id, v.id)}
                        confirmMessage={`Wert für ${formatPeriod(v.period)} löschen?`}
                        label="Löschen"
                        className="!px-2 !py-1 !text-[11px]"
                      />
                    </td>
                  </tr>
                );
              })}
              {sortedDesc.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-6 text-center text-sm text-ink-muted">
                    Noch keine Werte erfasst.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
