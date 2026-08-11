import { notFound } from "next/navigation";
import { getBattleById, getAllGoalsSlim } from "@/lib/queries";
import { PageHeader } from "@/components/ui/card";
import { BattleForm } from "@/components/battles/battle-form";
import { updateBattle } from "@/app/battles/actions";

export const dynamic = "force-dynamic";

export default async function EditBattlePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [battle, goals] = await Promise.all([getBattleById(id), getAllGoalsSlim()]);
  if (!battle) notFound();

  return (
    <div className="flex max-w-xl flex-col gap-6">
      <PageHeader title="Must-Win Battle bearbeiten" subtitle={battle.title} />
      <BattleForm action={updateBattle.bind(null, battle.id)} goals={goals} defaultValues={battle} submitLabel="Änderungen speichern" />
    </div>
  );
}
