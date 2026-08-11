import { notFound } from "next/navigation";
import { getBattleById } from "@/lib/queries";
import { Card, PageHeader } from "@/components/ui/card";
import { currentPeriod, formatNumber, RAG_LABEL, type Rag } from "@/lib/domain";
import { submitCheckIn } from "@/app/battles/actions";

export const dynamic = "force-dynamic";

const RAG_OPTIONS: { value: Rag; hint: string }[] = [
  { value: "GREEN", hint: "Fortschritt wie geplant" },
  { value: "YELLOW", hint: "Aufmerksamkeit nötig" },
  { value: "RED", hint: "Ziel akut gefährdet" },
];

export default async function CheckInPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const battle = await getBattleById(id);
  if (!battle) notFound();

  const period = currentPeriod();
  const existing = battle.checkIns.find((c) => c.period === period);
  const existingValueByKr = new Map(existing?.keyResultValues.map((v) => [v.keyResultId, v.value]) ?? []);

  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <PageHeader
        title="Monatliches Check-in"
        subtitle={`${battle.title} — kurze Rückmeldung zum aktuellen Stand, ca. 2 Minuten.`}
      />

      <Card>
        <form action={submitCheckIn.bind(null, battle.id)} className="flex flex-col gap-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="period" className="text-xs font-medium text-ink-secondary">
                Berichtsmonat
              </label>
              <input id="period" name="period" type="month" required defaultValue={period} className="input" />
              {existing && (
                <p className="text-[11px] text-ink-muted">
                  Für diesen Monat liegt bereits ein Check-in vor – es wird aktualisiert.
                </p>
              )}
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="author" className="text-xs font-medium text-ink-secondary">
                Rückmeldung von
              </label>
              <input
                id="author"
                name="author"
                defaultValue={existing?.author ?? battle.owner ?? ""}
                placeholder="Name"
                className="input"
              />
            </div>
          </div>

          <div>
            <p className="mb-2 text-xs font-medium text-ink-secondary">Gesamtstatus</p>
            <div className="grid grid-cols-3 gap-2">
              {RAG_OPTIONS.map((opt) => (
                <label key={opt.value} className="cursor-pointer">
                  <input
                    type="radio"
                    name="rag"
                    value={opt.value}
                    defaultChecked={(existing?.rag ?? "YELLOW") === opt.value}
                    className="peer sr-only"
                  />
                  <div className="rounded-lg border border-border-hairline px-3 py-2.5 text-center transition-colors peer-checked:border-accent peer-checked:bg-accent-soft peer-checked:text-accent peer-focus-visible:ring-2 peer-focus-visible:ring-accent/30">
                    <p className="text-xs font-semibold">{RAG_LABEL[opt.value]}</p>
                    <p className="mt-0.5 text-[10px] text-ink-muted peer-checked:text-accent">{opt.hint}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>

          {battle.keyResults.length > 0 && (
            <div>
              <p className="mb-2 text-xs font-medium text-ink-secondary">Aktuelle Werte der Key Results</p>
              <div className="flex flex-col gap-3">
                {battle.keyResults.map((kr) => (
                  <div key={kr.id} className="grid grid-cols-3 items-center gap-3">
                    <label htmlFor={`kr_${kr.id}`} className="col-span-2 text-sm text-ink-primary">
                      {kr.title}
                      <span className="block text-[11px] text-ink-muted">
                        Ziel {formatNumber(kr.targetValue, kr.unit)}
                      </span>
                    </label>
                    <input
                      id={`kr_${kr.id}`}
                      name={`kr_${kr.id}`}
                      type="number"
                      step="any"
                      defaultValue={existingValueByKr.get(kr.id) ?? kr.currentValue}
                      className="input"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="grid gap-4">
            <Field label="Fortschritt & Highlights" name="progressSummary" defaultValue={existing?.progressSummary} />
            <Field label="Risiken / Blocker" name="risks" defaultValue={existing?.risks} />
            <Field label="Nächste Schritte" name="nextSteps" defaultValue={existing?.nextSteps} />
          </div>

          <div className="flex justify-end">
            <button type="submit" className="btn-primary">
              Check-in speichern
            </button>
          </div>
        </form>
      </Card>
    </div>
  );
}

function Field({ label, name, defaultValue }: { label: string; name: string; defaultValue?: string | null }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={name} className="text-xs font-medium text-ink-secondary">
        {label}
      </label>
      <textarea id={name} name={name} rows={2} defaultValue={defaultValue ?? ""} className="input resize-y" />
    </div>
  );
}
