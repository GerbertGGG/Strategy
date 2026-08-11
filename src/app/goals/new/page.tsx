import { PageHeader } from "@/components/ui/card";
import { GoalForm } from "@/components/goals/goal-form";
import { createGoal } from "@/app/goals/actions";

export default function NewGoalPage() {
  return (
    <div className="flex max-w-xl flex-col gap-6">
      <PageHeader title="Neues Jahresziel" subtitle="Definiere eines der 3 strategischen Jahresziele." />
      <GoalForm action={createGoal} submitLabel="Jahresziel anlegen" />
    </div>
  );
}
