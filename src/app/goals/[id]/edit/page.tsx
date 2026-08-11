import { notFound } from "next/navigation";
import { getGoalById } from "@/lib/queries";
import { PageHeader } from "@/components/ui/card";
import { GoalForm } from "@/components/goals/goal-form";
import { updateGoal } from "@/app/goals/actions";

export const dynamic = "force-dynamic";

export default async function EditGoalPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const goal = await getGoalById(id);
  if (!goal) notFound();

  return (
    <div className="flex max-w-xl flex-col gap-6">
      <PageHeader title="Jahresziel bearbeiten" subtitle={goal.title} />
      <GoalForm action={updateGoal.bind(null, goal.id)} defaultValues={goal} submitLabel="Änderungen speichern" />
    </div>
  );
}
