import Link from "next/link";
import { getBattlesWithDetail, getGoalsWithBattles, getHeadlineKpis, getAllMilestones } from "@/lib/queries";
import { Card, EmptyState, PageHeader } from "@/components/ui/card";
import { RagBadge, RagDot } from "@/components/ui/rag-badge";
import { ProgressBar } from "@/components/ui/progress-bar";
import { StatTile } from "@/components/ui/stat-tile";
import { MilestoneStatusBadge } from "@/components/ui/milestone-badge";
import { KpiTrendChart } from "@/components/charts/kpi-trend-chart";
import {
  battleProgress,
  battleRag,
  currentPeriod,
  deltaVsPlan,
  formatDateDe,
  formatPercent,
  formatPeriod,
  formatSignedNumber,
  goalProgress,
  goalRag,
  isOverdue,
  type Rag,
} from "@/lib/domain";

export const dynamic = "force-dynamic";

const DAY_MS = 1000 * 60 * 60 * 24;

export default async function DashboardPage() {
  const [goals, battles, headlineKpis, milestones] = await Promise.all([
    getGoalsWithBattles(),
    getBattlesWithDetail(),
    getHeadlineKpis(),
    getAllMilestones(),
  ]);

  const today = new Date();

  const overdue = milestones.filter((m) => isOverdue(m.dueDate, m.status)).slice(0, 6);
  const upcoming = milestones
    .filter((m) => m.status !== "DONE" && !isOverdue(m.dueDate, m.status))
    .filter((m) => m.dueDate.getTime() - today.getTime() < DAY_MS * 60)
    .slice(0, 6);

  const ragCounts: Record<Rag, number> = { RED: 0, YELLOW: 0, GREEN: 0 };
  for (const b of battles) ragCounts[battleRag(b)]++;

  const headlineKpi = headlineKpis[0];

  return (
    <div className="flex flex-col gap-9">
      <PageHeader
        title="Dashboard"
        subtitle={`Stand: ${formatDateDe(today)} · Berichtsperiode ${formatPeriod(currentPeriod())}`}
      />

      {/* Konzern-KPIs */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-ink-secondary">Konzern-KPIs</h2>
          <Link href="/kpis" className="text-xs font-medium text-accent hover:underline">
            Alle KPIs →
          </Link>
        </div>
        {headlineKpis.length === 0 ? (
          <EmptyState
            title="Noch keine KPIs erfasst"
            description="Lege KPIs manuell an oder importiere Finanzdaten aus einem SAP-Export."
          />
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {headlineKpis.map((kpi) => {
              const latest = kpi.values[kpi.values.length - 1];
              const delta =
                latest?.actual != null && latest?.plan != null
                  ? deltaVsPlan(latest.actual, latest.plan, kpi.direction)
                  : null;
              return (
                <StatTile
                  key={kpi.id}
                  label={kpi.name}
                  value={latest?.actual ?? null}
                  unit={kpi.unit}
                  deltaLabel={delta ? `${formatSignedNumber(delta.diff, kpi.unit)} vs. Plan` : undefined}
                  deltaGood={delta?.good}
                  hint={latest ? formatPeriod(latest.period) : undefined}
                />
              );
            })}
          </div>
        )}
      </section>

      {/* Jahresziele */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-ink-secondary">Jahresziele</h2>
          <Link href="/goals" className="text-xs font-medium text-accent hover:underline">
            Alle Jahresziele →
          </Link>
        </div>
        {goals.length === 0 ? (
          <EmptyState title="Noch keine Jahresziele angelegt" />
        ) : (
          <div className="grid gap-4 sm:grid-cols-3">
            {goals.map((goal) => {
              const progress = goalProgress(goal);
              const rag = goalRag(goal);
              return (
                <Link key={goal.id} href={`/goals/${goal.id}`}>
                  <Card className="h-full transition-colors hover:border-border-strong">
                    <div className="mb-2 flex items-start justify-between gap-2">
                      <span className="text-xs font-medium text-ink-muted">Ziel {goal.horizonYear}</span>
                      <RagBadge rag={rag} />
                    </div>
                    <h3 className="text-sm leading-snug font-semibold text-ink-primary">{goal.title}</h3>
                    <div className="mt-4">
                      <div className="mb-1 flex justify-between text-xs text-ink-muted">
                        <span>Fortschritt</span>
                        <span>{formatPercent(progress)}</span>
                      </div>
                      <ProgressBar fraction={progress} rag={rag} />
                    </div>
                    <p className="mt-3 text-xs text-ink-muted">
                      {goal.battles.length} Must-Win Battle{goal.battles.length === 1 ? "" : "s"} ·{" "}
                      {goal.owner ?? "kein Owner"}
                    </p>
                  </Card>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      {/* Must-Win Battles */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-ink-secondary">Must-Win Battles</h2>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2.5 text-xs text-ink-muted">
              <span className="inline-flex items-center gap-1">
                <RagDot rag="RED" /> {ragCounts.RED}
              </span>
              <span className="inline-flex items-center gap-1">
                <RagDot rag="YELLOW" /> {ragCounts.YELLOW}
              </span>
              <span className="inline-flex items-center gap-1">
                <RagDot rag="GREEN" /> {ragCounts.GREEN}
              </span>
            </div>
            <Link href="/battles" className="text-xs font-medium text-accent hover:underline">
              Alle Battles →
            </Link>
          </div>
        </div>
        {battles.length === 0 ? (
          <EmptyState title="Noch keine Must-Win Battles angelegt" />
        ) : (
          <Card padded={false} className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border-hairline text-left text-xs text-ink-muted">
                    <th className="px-4 py-2.5 font-medium">Battle</th>
                    <th className="px-4 py-2.5 font-medium">Jahresziel</th>
                    <th className="px-4 py-2.5 font-medium">Owner</th>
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
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Meilensteine */}
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-ink-secondary">Meilensteine</h2>
            <Link href="/milestones" className="text-xs font-medium text-accent hover:underline">
              Roadmap →
            </Link>
          </div>
          <Card>
            {overdue.length > 0 && (
              <div className="mb-4">
                <p className="mb-2 text-xs font-semibold text-status-critical">Überfällig</p>
                <ul className="flex flex-col gap-2">
                  {overdue.map((m) => (
                    <MilestoneRow key={m.id} milestone={m} />
                  ))}
                </ul>
              </div>
            )}
            <div>
              <p className="mb-2 text-xs font-semibold text-ink-muted">Nächste 60 Tage</p>
              {upcoming.length === 0 ? (
                <p className="text-sm text-ink-muted">Keine anstehenden Meilensteine.</p>
              ) : (
                <ul className="flex flex-col gap-2">
                  {upcoming.map((m) => (
                    <MilestoneRow key={m.id} milestone={m} />
                  ))}
                </ul>
              )}
            </div>
          </Card>
        </section>

        {/* Finanzen */}
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-ink-secondary">Finanzen</h2>
            <Link href="/finance" className="text-xs font-medium text-accent hover:underline">
              SAP-Upload →
            </Link>
          </div>
          <Card>
            {headlineKpi ? (
              <>
                <p className="mb-1 text-xs font-medium text-ink-muted">
                  {headlineKpi.name} {headlineKpi.unit ? `(${headlineKpi.unit})` : ""} · Ist vs. Plan
                </p>
                <KpiTrendChart
                  data={headlineKpi.values.map((v) => ({ period: v.period, actual: v.actual, plan: v.plan }))}
                  unit={headlineKpi.unit}
                />
              </>
            ) : (
              <EmptyState
                title="Keine Finanz-KPIs vorhanden"
                description="Lade einen SAP-Export hoch, um Finanzdaten zu übernehmen."
              />
            )}
          </Card>
        </section>
      </div>
    </div>
  );
}

function MilestoneRow({
  milestone,
}: {
  milestone: {
    id: string;
    battleId: string;
    title: string;
    dueDate: Date;
    status: string;
    battle: { title: string };
  };
}) {
  return (
    <li className="flex items-center justify-between gap-3 text-sm">
      <div className="min-w-0">
        <Link href={`/battles/${milestone.battleId}`} className="block truncate font-medium text-ink-primary hover:underline">
          {milestone.title}
        </Link>
        <p className="truncate text-xs text-ink-muted">
          {milestone.battle.title} · fällig {formatDateDe(milestone.dueDate)}
        </p>
      </div>
      <MilestoneStatusBadge status={milestone.status} className="shrink-0" />
    </li>
  );
}
