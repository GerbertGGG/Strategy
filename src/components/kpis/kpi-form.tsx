import { Card } from "@/components/ui/card";
import { KPI_CATEGORIES } from "@/lib/domain";

interface KpiFormValues {
  name?: string;
  category?: string;
  unit?: string | null;
  direction?: string;
  target?: number | null;
  isHeadline?: boolean;
}

export function KpiForm({
  action,
  defaultValues,
  submitLabel,
}: {
  action: (formData: FormData) => void;
  defaultValues?: KpiFormValues;
  submitLabel: string;
}) {
  return (
    <Card>
      <form action={action} className="flex flex-col gap-4">
        <Field label="Name" htmlFor="name">
          <input
            id="name"
            name="name"
            required
            defaultValue={defaultValues?.name}
            placeholder="z.B. Konzernumsatz"
            className="input"
          />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Kategorie" htmlFor="category">
            <select id="category" name="category" defaultValue={defaultValues?.category ?? "Finanzen"} className="input">
              {KPI_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Einheit" htmlFor="unit">
            <input
              id="unit"
              name="unit"
              defaultValue={defaultValues?.unit ?? ""}
              placeholder="z.B. Mio €, %, Punkte"
              className="input"
            />
          </Field>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Zielrichtung" htmlFor="direction">
            <select id="direction" name="direction" defaultValue={defaultValues?.direction ?? "increase"} className="input">
              <option value="increase">steigend ist besser</option>
              <option value="decrease">sinkend ist besser</option>
            </select>
          </Field>
          <Field label="Zielwert (optional)" htmlFor="target">
            <input id="target" name="target" type="number" step="any" defaultValue={defaultValues?.target ?? ""} className="input" />
          </Field>
        </div>

        <label className="flex items-center gap-2 text-sm text-ink-primary">
          <input type="checkbox" name="isHeadline" defaultChecked={defaultValues?.isHeadline} className="h-4 w-4 rounded border-border-strong" />
          Auf dem Dashboard als Konzern-KPI hervorheben
        </label>

        <div className="mt-1 flex justify-end">
          <button type="submit" className="btn-primary">
            {submitLabel}
          </button>
        </div>
      </form>
    </Card>
  );
}

function Field({ label, htmlFor, children }: { label: string; htmlFor: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={htmlFor} className="text-xs font-medium text-ink-secondary">
        {label}
      </label>
      {children}
    </div>
  );
}
