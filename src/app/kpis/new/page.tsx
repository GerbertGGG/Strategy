import { PageHeader } from "@/components/ui/card";
import { KpiForm } from "@/components/kpis/kpi-form";
import { createKpi } from "@/app/kpis/actions";

export default function NewKpiPage() {
  return (
    <div className="flex max-w-xl flex-col gap-6">
      <PageHeader title="Neue KPI" subtitle="Lege eine operative oder finanzielle Kennzahl an." />
      <KpiForm action={createKpi} submitLabel="KPI anlegen" />
    </div>
  );
}
