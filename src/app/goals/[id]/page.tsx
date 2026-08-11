import Link from "next/link";
import { notFound } from "next/navigation";
import { getGoalById } from "@/lib/queries";
import { Card, EmptyState, PageHeader } from "@/components/ui/card";
import { RagBadge } from "@/components/ui/rag-badge";
import { ProgressBar } from "@/components/ui/progress-bar";
import { ConfirmSubmitButton } from "@/components/ui/confirm-submit-button";
import { battleProgress, battleRag, formatPercent, goalProgress, goalRag } from "@/lib/domain";
import { deleteGoal } from "@/app/goals/actions";

export const dynamic = "force-dynamic";

export default async function GoalDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const goal = await getGoalById(id);
  if (!goal) notFound();

  const progress = goalProgress(goal);
  const rag = goalRag(goal);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={
          <div className="flex items-center gap-3">
            {goal.title}
            <RagBadge rag={rag} />
          </div>
        }
        subtitle={`Zieljahr ${goal.horizonYear}${goal.owner ? ` · Owner: ${goal.owner}` : ""}`}
        action={
          <div className="flex items-center gap-2">
            <Link href={`/goals/${goal.id}/edit`} className="btn-secondary">
              Bearbeiten
            </Link>
            <ConfirmSubmitButton
              action={deleteGoal.bind(null, goal.id)}
              confirmMessage="Jahresziel wirklich löschen? Verknüpfte Must-Win Battles bleiben erhalten, verlieren aber die Zuordnung."
              label="Löschen"
            />
          </div>
        }
      />

      {goal.description && (
        <Card>
          <p className="text-sm text-ink-secondary">{goal.description}</p>
        </Card>
      )}

      <Card>
        <div className="mb-1.5 flex justify-between text-xs text-ink-muted">
          <span>Gesamtfortschritt (Ø Key Results der Must-Win Battles)</span>
          <span>{formatPercent(progress)}</span>
        </div>
        <ProgressBar fraction={progress} rag={rag} />
      </Card>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-ink-secondary">Must-Win Battles zu diesem Ziel</h2>
          <Link href={`/battles/new?goalId=${goal.id}`} className="text-xs font-medium text-accent hover:underline">
            + Battle hinzufügen
          </Link>
        </div>
        {goal.battles.length === 0 ? (
          <EmptyState
            title="Noch keine Must-Win Battles zugeordnet"
            action={
              <Link href={`/battles/new?goalId=${goal.id}`} className="btn-primary mt-2">
                + Battle hinzufügen
              </Link>
            }
          />
        ) : (
          <div className="grid gap-3">
            {goal.battles.map((battle) => {
              const bProgress = battleProgress(battle);
              const bRag = battleRag(battle);
              return (
                <Link key={battle.id} href={`/battles/${battle.id}`}>
                  <Card className="transition-colors hover:border-border-strong">
                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-ink-primary">{battle.title}</p>
                        <p className="mt-0.5 text-xs text-ink-muted">
                          {battle.owner ?? "kein Owner"} · {battle.keyResults.length} Key Results ·{" "}
                          {battle.milestones.length} Meilensteine
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-3">
                        <ProgressBar fraction={bProgress} rag={bRag} className="w-24" />
                        <RagBadge rag={bRag} />
                      </div>
                    </div>
                  </Card>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
