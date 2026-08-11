import Link from "next/link";
import { getGoalsWithBattles } from "@/lib/queries";
import { Card, EmptyState, PageHeader } from "@/components/ui/card";
import { RagBadge } from "@/components/ui/rag-badge";
import { ProgressBar } from "@/components/ui/progress-bar";
import { formatPercent, goalProgress, goalRag } from "@/lib/domain";

export const dynamic = "force-dynamic";

export default async function GoalsPage() {
  const goals = await getGoalsWithBattles();

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Jahresziele"
        subtitle="Die 3 (oder mehr) strategischen Jahresziele, auf die alle Must-Win Battles einzahlen."
        action={
          <Link href="/goals/new" className="btn-primary">
            + Neues Jahresziel
          </Link>
        }
      />

      {goals.length === 0 ? (
        <EmptyState
          title="Noch keine Jahresziele angelegt"
          description="Lege dein erstes Jahresziel an, z.B. 'Marktführerschaft in Kernsegmenten erreichen'."
          action={
            <Link href="/goals/new" className="btn-primary mt-2">
              + Neues Jahresziel
            </Link>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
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
                  {goal.description && (
                    <p className="mt-1.5 line-clamp-2 text-xs text-ink-muted">{goal.description}</p>
                  )}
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
    </div>
  );
}
