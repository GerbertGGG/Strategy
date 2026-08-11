import Link from "next/link";
import { getBattlesWithDetail } from "@/lib/queries";
import { Card, EmptyState, PageHeader } from "@/components/ui/card";
import { RagBadge } from "@/components/ui/rag-badge";
import { ProgressBar } from "@/components/ui/progress-bar";
import { battleProgress, battleRag, formatPercent, formatPeriod } from "@/lib/domain";

export const dynamic = "force-dynamic";

export default async function BattlesPage() {
  const battles = await getBattlesWithDetail();

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Must-Win Battles"
        subtitle="Die entscheidenden 'Change the Business'-Initiativen, geführt als OKRs mit monatlichem Check-in."
        action={
          <Link href="/battles/new" className="btn-primary">
            + Neue Battle
          </Link>
        }
      />

      {battles.length === 0 ? (
        <EmptyState
          title="Noch keine Must-Win Battles angelegt"
          action={
            <Link href="/battles/new" className="btn-primary mt-2">
              + Neue Battle
            </Link>
          }
        />
      ) : (
        <Card padded={false} className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border-hairline text-left text-xs text-ink-muted">
                  <th className="px-4 py-2.5 font-medium">Battle</th>
                  <th className="px-4 py-2.5 font-medium">Jahresziel</th>
                  <th className="px-4 py-2.5 font-medium">Owner</th>
                  <th className="px-4 py-2.5 font-medium">Zeitraum</th>
                  <th className="px-4 py-2.5 font-medium">Status</th>
                  <th className="px-4 py-2.5 font-medium">Fortschritt</th>
                  <th className="px-4 py-2.5 font-medium">Letztes Check-in</th>
                </tr>
              </thead>
              <tbody>
                {battles.map((battle) => {
                  const progress = battleProgress(battle);
                  const rag = battleRag(battle);
                  const latest = battle.checkIns[0];
                  return (
                    <tr
                      key={battle.id}
                      className="border-b border-border-hairline last:border-0 hover:bg-status-neutral-soft/40"
                    >
                      <td className="px-4 py-3">
                        <Link href={`/battles/${battle.id}`} className="font-medium text-ink-primary hover:underline">
                          {battle.title}
                        </Link>
                      </td>
                      <td className="px-4 py-3 text-ink-muted">{battle.goal?.title ?? "–"}</td>
                      <td className="px-4 py-3 text-ink-muted">{battle.owner ?? "–"}</td>
                      <td className="px-4 py-3 text-ink-muted">{battle.timeframe ?? "–"}</td>
                      <td className="px-4 py-3">
                        <RagBadge rag={rag} />
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <ProgressBar fraction={progress} rag={rag} className="w-20" />
                          <span className="text-xs tabular-nums text-ink-muted">{formatPercent(progress)}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs text-ink-muted">
                        {latest ? formatPeriod(latest.period) : "noch kein Check-in"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
