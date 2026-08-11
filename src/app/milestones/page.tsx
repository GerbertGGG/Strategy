import Link from "next/link";
import { getAllMilestones } from "@/lib/queries";
import { Card, EmptyState, PageHeader } from "@/components/ui/card";
import { MilestoneStatusBadge } from "@/components/ui/milestone-badge";
import { MilestoneStatusSelect } from "@/components/battles/milestone-status-select";
import { formatDateDe, isOverdue } from "@/lib/domain";
import { updateMilestoneStatus } from "@/app/battles/actions";

export const dynamic = "force-dynamic";

export default async function MilestonesPage() {
  const milestones = await getAllMilestones();
  const groups = groupByQuarter(milestones);
  const overdueCount = milestones.filter((m) => isOverdue(m.dueDate, m.status)).length;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Meilenstein-Roadmap"
        subtitle={`${milestones.length} Meilensteine über alle Must-Win Battles${overdueCount > 0 ? ` · ${overdueCount} überfällig` : ""}`}
      />

      {milestones.length === 0 ? (
        <EmptyState
          title="Noch keine Meilensteine erfasst"
          description="Meilensteine werden je Must-Win Battle angelegt."
        />
      ) : (
        <div className="flex flex-col gap-6">
          {groups.map(([label, items]) => (
            <section key={label}>
              <h2 className="mb-3 text-sm font-semibold text-ink-secondary">{label}</h2>
              <Card padded={false} className="overflow-hidden">
                <ul className="flex flex-col divide-y divide-border-hairline">
                  {items.map((m) => {
                    const overdue = isOverdue(m.dueDate, m.status);
                    return (
                      <li key={m.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-ink-primary">{m.title}</p>
                          <p className="text-xs text-ink-muted">
                            <Link href={`/battles/${m.battleId}`} className="hover:underline">
                              {m.battle.title}
                            </Link>
                            {m.battle.goal ? ` · ${m.battle.goal.title}` : ""}
                          </p>
                        </div>
                        <div className="flex shrink-0 items-center gap-3">
                          <span className={`text-xs ${overdue ? "font-medium text-status-critical" : "text-ink-muted"}`}>
                            {formatDateDe(m.dueDate)}
                            {overdue ? " · überfällig" : ""}
                          </span>
                          <MilestoneStatusSelect
                            action={updateMilestoneStatus.bind(null, m.battleId, m.id)}
                            currentStatus={m.status}
                          />
                          <MilestoneStatusBadge status={m.status} className="hidden sm:inline-flex" />
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </Card>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}

function groupByQuarter<T extends { dueDate: Date }>(items: T[]): [string, T[]][] {
  const map = new Map<string, T[]>();
  for (const item of items) {
    const q = Math.floor(item.dueDate.getMonth() / 3) + 1;
    const label = `Q${q} ${item.dueDate.getFullYear()}`;
    const group = map.get(label);
    if (group) group.push(item);
    else map.set(label, [item]);
  }
  return [...map.entries()].sort(([a], [b]) => {
    const [qa, ya] = a.split(" ");
    const [qb, yb] = b.split(" ");
    return ya === yb ? qa.localeCompare(qb) : Number(ya) - Number(yb);
  });
}
