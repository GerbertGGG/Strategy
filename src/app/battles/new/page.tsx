import { PageHeader } from "@/components/ui/card";
import { BattleForm } from "@/components/battles/battle-form";
import { getAllGoalsSlim } from "@/lib/queries";
import { createBattle } from "@/app/battles/actions";

export const dynamic = "force-dynamic";

export default async function NewBattlePage({
  searchParams,
}: {
  searchParams: Promise<{ goalId?: string }>;
}) {
  const { goalId } = await searchParams;
  const goals = await getAllGoalsSlim();

  return (
    <div className="flex max-w-xl flex-col gap-6">
      <PageHeader title="Neue Must-Win Battle" subtitle="Als OKR geführte 'Change the Business'-Initiative." />
      <BattleForm action={createBattle} goals={goals} defaultValues={{ goalId }} submitLabel="Battle anlegen" />
    </div>
  );
}
