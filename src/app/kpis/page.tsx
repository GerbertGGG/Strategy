import Link from "next/link";
import { getKpis } from "@/lib/queries";
import { Card, EmptyState, PageHeader } from "@/components/ui/card";
import { deltaVsPlan, formatNumber, formatPeriod, formatSignedNumber } from "@/lib/domain";
import { clsx } from "clsx";

export const dynamic = "force-dynamic";

export default async function KpisPage() {
  const kpis = await getKpis();
  const groups = groupBy(kpis, (k) => k.category);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="KPIs"
        subtitle="Operative und finanzielle Kennzahlen. Finanzdaten kommen i.d.R. aus dem SAP-Upload, alles andere kann manuell gepflegt werden."
        action={
          <Link href="/kpis/new" className="btn-primary">
            + Neue KPI
          </Link>
        }
      />

      {kpis.length === 0 ? (
        <EmptyState
          title="Noch keine KPIs angelegt"
          action={
            <Link href="/kpis/new" className="btn-primary mt-2">
              + Neue KPI
            </Link>
          }
        />
      ) : (
        Object.entries(groups).map(([category, items]) => (
          <section key={category}>
            <h2 className="mb-3 text-sm font-semibold text-ink-secondary">{category}</h2>
            <Card padded={false} className="overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border-hairline text-left text-xs text-ink-muted">
                      <th className="px-4 py-2.5 font-medium">KPI</th>
                      <th className="px-4 py-2.5 font-medium">Letzte Periode</th>
                      <th className="px-4 py-2.5 font-medium">Ist</th>
                      <th className="px-4 py-2.5 font-medium">Plan</th>
                      <th className="px-4 py-2.5 font-medium">Delta</th>
                      <th className="px-4 py-2.5 font-medium">Quelle</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((kpi) => {
                      const latest = kpi.values[kpi.values.length - 1];
                      const delta =
                        latest?.actual != null && latest?.plan != null
                          ? deltaVsPlan(latest.actual, latest.plan, kpi.direction)
                          : null;
                      return (
                        <tr key={kpi.id} className="border-b border-border-hairline last:border-0 hover:bg-status-neutral-soft/40">
                          <td className="px-4 py-3">
                            <Link href={`/kpis/${kpi.id}`} className="font-medium text-ink-primary hover:underline">
                              {kpi.name}
                            </Link>
                            {kpi.isHeadline && (
                              <span className="ml-2 rounded-full bg-accent-soft px-1.5 py-0.5 text-[10px] font-medium text-accent">
                                Dashboard
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-3 text-ink-muted">{latest ? formatPeriod(latest.period) : "–"}</td>
                          <td className="px-4 py-3 tabular-nums">{latest?.actual != null ? formatNumber(latest.actual, kpi.unit) : "–"}</td>
                          <td className="px-4 py-3 tabular-nums text-ink-muted">{latest?.plan != null ? formatNumber(latest.plan, kpi.unit) : "–"}</td>
                          <td
                            className={clsx(
                              "px-4 py-3 tabular-nums font-medium",
                              delta?.good === true && "text-status-good",
                              delta?.good === false && "text-status-critical"
                            )}
                          >
                            {delta ? formatSignedNumber(delta.diff, kpi.unit) : "–"}
                          </td>
                          <td className="px-4 py-3 text-xs text-ink-muted">
                            {latest?.source === "SAP_UPLOAD" ? "SAP-Upload" : "Manuell"}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </Card>
          </section>
        ))
      )}
    </div>
  );
}

function groupBy<T, K extends string>(items: T[], key: (item: T) => K): Record<K, T[]> {
  const result = {} as Record<K, T[]>;
  for (const item of items) {
    const k = key(item);
    (result[k] ??= []).push(item);
  }
  return result;
}
