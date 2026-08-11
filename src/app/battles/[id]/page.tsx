import Link from "next/link";
import { notFound } from "next/navigation";
import { getBattleById } from "@/lib/queries";
import { Card, CardHeader, EmptyState, PageHeader } from "@/components/ui/card";
import { RagBadge } from "@/components/ui/rag-badge";
import { ProgressBar } from "@/components/ui/progress-bar";
import { MilestoneStatusBadge } from "@/components/ui/milestone-badge";
import { MilestoneStatusSelect } from "@/components/battles/milestone-status-select";
import { ConfirmSubmitButton } from "@/components/ui/confirm-submit-button";
import {
  battleProgress,
  battleRag,
  formatDateDe,
  formatNumber,
  formatPercent,
  formatPeriod,
  isOverdue,
  keyResultProgress,
  type Rag,
} from "@/lib/domain";
import {
  addKeyResult,
  addMilestone,
  deleteBattle,
  deleteKeyResult,
  deleteMilestone,
  updateMilestoneStatus,
} from "@/app/battles/actions";

export const dynamic = "force-dynamic";

export default async function BattleDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const battle = await getBattleById(id);
  if (!battle) notFound();

  const progress = battleProgress(battle);
  const rag = battleRag(battle);
  const sortedMilestones = [...battle.milestones].sort(
    (a, b) => a.dueDate.getTime() - b.dueDate.getTime()
  );

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={
          <div className="flex flex-wrap items-center gap-3">
            {battle.title}
            <RagBadge rag={rag} />
          </div>
        }
        subtitle={
          <>
            {battle.goal ? (
              <Link href={`/goals/${battle.goal.id}`} className="hover:underline">
                {battle.goal.title}
              </Link>
            ) : (
              "Kein Jahresziel zugeordnet"
            )}
            {battle.owner ? ` · ${battle.owner}` : ""}
            {battle.timeframe ? ` · ${battle.timeframe}` : ""}
          </>
        }
        action={
          <div className="flex flex-wrap items-center gap-2">
            <Link href={`/battles/${battle.id}/checkin`} className="btn-primary">
              Monats-Check-in erfassen
            </Link>
            <Link href={`/battles/${battle.id}/edit`} className="btn-secondary">
              Bearbeiten
            </Link>
            <ConfirmSubmitButton
              action={deleteBattle.bind(null, battle.id)}
              confirmMessage="Must-Win Battle inkl. Key Results, Meilensteinen und Check-ins wirklich löschen?"
              label="Löschen"
            />
          </div>
        }
      />

      {battle.description && (
        <Card>
          <p className="text-sm text-ink-secondary">{battle.description}</p>
        </Card>
      )}

      <Card>
        <div className="mb-1.5 flex justify-between text-xs text-ink-muted">
          <span>Gesamtfortschritt (Ø Key Results)</span>
          <span>{formatPercent(progress)}</span>
        </div>
        <ProgressBar fraction={progress} rag={rag} />
      </Card>

      {/* Key Results */}
      <section>
        <Card>
          <CardHeader title="Key Results" subtitle="Messbare Ergebnisse, die diese Battle erfolgreich machen." />
          {battle.keyResults.length === 0 ? (
            <p className="mb-4 text-sm text-ink-muted">Noch keine Key Results definiert.</p>
          ) : (
            <div className="mb-4 flex flex-col gap-3">
              {battle.keyResults.map((kr) => {
                const krProgress = keyResultProgress(kr);
                return (
                  <div key={kr.id} className="rounded-lg border border-border-hairline p-3">
                    <div className="mb-1.5 flex items-start justify-between gap-3">
                      <p className="text-sm font-medium text-ink-primary">{kr.title}</p>
                      <ConfirmSubmitButton
                        action={deleteKeyResult.bind(null, battle.id, kr.id)}
                        confirmMessage={`Key Result "${kr.title}" wirklich löschen?`}
                        label="Entfernen"
                        className="!px-2 !py-1 !text-[11px]"
                      />
                    </div>
                    <div className="flex items-center gap-3">
                      <ProgressBar fraction={krProgress} rag={rag} className="flex-1" />
                      <span className="shrink-0 text-xs tabular-nums text-ink-muted">
                        {formatNumber(kr.currentValue, kr.unit)} / {formatNumber(kr.targetValue, kr.unit)}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-ink-muted">
                      Start {formatNumber(kr.startValue, kr.unit)} · Ziel {formatNumber(kr.targetValue, kr.unit)} ·{" "}
                      {kr.direction === "increase" ? "steigend" : "sinkend"}
                    </p>
                  </div>
                );
              })}
            </div>
          )}

          <details className="group">
            <summary className="cursor-pointer text-xs font-medium text-accent select-none">
              + Key Result hinzufügen
            </summary>
            <form action={addKeyResult.bind(null, battle.id)} className="mt-3 flex flex-col gap-3">
              <input name="title" required placeholder="Titel, z.B. Neukundenumsatz" className="input" />
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <input name="startValue" type="number" step="any" defaultValue={0} placeholder="Start" className="input" />
                <input name="targetValue" type="number" step="any" required placeholder="Ziel" className="input" />
                <input name="currentValue" type="number" step="any" placeholder="Aktuell" className="input" />
                <input name="unit" placeholder="Einheit (z.B. Mio €)" className="input" />
              </div>
              <select name="direction" defaultValue="increase" className="input">
                <option value="increase">Ziel: Wert soll steigen</option>
                <option value="decrease">Ziel: Wert soll sinken</option>
              </select>
              <div className="flex justify-end">
                <button type="submit" className="btn-primary">
                  Key Result speichern
                </button>
              </div>
            </form>
          </details>
        </Card>
      </section>

      {/* Meilensteine */}
      <section>
        <Card>
          <CardHeader title="Meilensteine" subtitle="Erfolgskritische Zwischenschritte mit Fälligkeitsdatum." />
          {sortedMilestones.length === 0 ? (
            <p className="mb-4 text-sm text-ink-muted">Noch keine Meilensteine definiert.</p>
          ) : (
            <ul className="mb-4 flex flex-col divide-y divide-border-hairline">
              {sortedMilestones.map((m) => {
                const overdue = isOverdue(m.dueDate, m.status);
                return (
                  <li key={m.id} className="flex flex-wrap items-center justify-between gap-3 py-2.5">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-ink-primary">{m.title}</p>
                      <p className={`text-xs ${overdue ? "font-medium text-status-critical" : "text-ink-muted"}`}>
                        fällig {formatDateDe(m.dueDate)}
                        {overdue ? " · überfällig" : ""}
                        {m.owner ? ` · ${m.owner}` : ""}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <MilestoneStatusSelect
                        action={updateMilestoneStatus.bind(null, battle.id, m.id)}
                        currentStatus={m.status}
                      />
                      <MilestoneStatusBadge status={m.status} className="hidden sm:inline-flex" />
                      <ConfirmSubmitButton
                        action={deleteMilestone.bind(null, battle.id, m.id)}
                        confirmMessage={`Meilenstein "${m.title}" wirklich löschen?`}
                        label="Entfernen"
                        className="!px-2 !py-1 !text-[11px]"
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}

          <details className="group">
            <summary className="cursor-pointer text-xs font-medium text-accent select-none">
              + Meilenstein hinzufügen
            </summary>
            <form action={addMilestone.bind(null, battle.id)} className="mt-3 flex flex-col gap-3">
              <input name="title" required placeholder="Titel, z.B. Vertriebsteam aufgebaut" className="input" />
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                <input name="dueDate" type="date" required className="input" />
                <select name="status" defaultValue="PLANNED" className="input">
                  <option value="PLANNED">Geplant</option>
                  <option value="ON_TRACK">Im Plan</option>
                  <option value="AT_RISK">Gefährdet</option>
                  <option value="DELAYED">Verzögert</option>
                  <option value="DONE">Erledigt</option>
                </select>
                <input name="owner" placeholder="Verantwortlich" className="input" />
              </div>
              <div className="flex justify-end">
                <button type="submit" className="btn-primary">
                  Meilenstein speichern
                </button>
              </div>
            </form>
          </details>
        </Card>
      </section>

      {/* Check-in-Historie */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-ink-secondary">Check-in-Historie</h2>
          <Link href={`/battles/${battle.id}/checkin`} className="text-xs font-medium text-accent hover:underline">
            + Neues Check-in
          </Link>
        </div>
        {battle.checkIns.length === 0 ? (
          <EmptyState
            title="Noch keine Check-ins erfasst"
            description="Erfasse einmal im Monat kurz den Status dieser Battle."
            action={
              <Link href={`/battles/${battle.id}/checkin`} className="btn-primary mt-2">
                Erstes Check-in erfassen
              </Link>
            }
          />
        ) : (
          <div className="flex flex-col gap-3">
            {battle.checkIns.map((ci) => (
              <Card key={ci.id}>
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-ink-primary">{formatPeriod(ci.period)}</span>
                    <RagBadge rag={ci.rag as Rag} />
                  </div>
                  <span className="text-xs text-ink-muted">
                    {ci.author ? `${ci.author} · ` : ""}
                    {formatDateDe(ci.createdAt)}
                  </span>
                </div>
                {ci.progressSummary && <p className="text-sm text-ink-secondary">{ci.progressSummary}</p>}
                {ci.keyResultValues.length > 0 && (
                  <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-muted">
                    {ci.keyResultValues.map((v) => (
                      <li key={v.id}>
                        {v.keyResult.title}: <span className="font-medium text-ink-primary">{formatNumber(v.value, v.keyResult.unit)}</span>
                      </li>
                    ))}
                  </ul>
                )}
                {(ci.risks || ci.nextSteps) && (
                  <div className="mt-3 grid gap-3 border-t border-border-hairline pt-3 sm:grid-cols-2">
                    {ci.risks && (
                      <div>
                        <p className="text-xs font-medium text-status-critical">Risiken / Blocker</p>
                        <p className="mt-0.5 text-xs text-ink-secondary">{ci.risks}</p>
                      </div>
                    )}
                    {ci.nextSteps && (
                      <div>
                        <p className="text-xs font-medium text-ink-secondary">Nächste Schritte</p>
                        <p className="mt-0.5 text-xs text-ink-secondary">{ci.nextSteps}</p>
                      </div>
                    )}
                  </div>
                )}
              </Card>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
