import { notFound } from "next/navigation";
import { getKpiById } from "@/lib/queries";
import { PageHeader } from "@/components/ui/card";
import { KpiForm } from "@/components/kpis/kpi-form";
import { updateKpi } from "@/app/kpis/actions";

export const dynamic = "force-dynamic";

export default async function EditKpiPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const kpi = await getKpiById(id);
  if (!kpi) notFound();

  return (
    <div className="flex max-w-xl flex-col gap-6">
      <PageHeader title="KPI bearbeiten" subtitle={kpi.name} />
      <KpiForm action={updateKpi.bind(null, kpi.id)} defaultValues={kpi} submitLabel="Änderungen speichern" />
    </div>
  );
}
