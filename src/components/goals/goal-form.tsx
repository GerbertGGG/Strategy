import { Card } from "@/components/ui/card";

interface GoalFormValues {
  title?: string;
  description?: string | null;
  horizonYear?: number;
  owner?: string | null;
  statusOverride?: string | null;
}

export function GoalForm({
  action,
  defaultValues,
  submitLabel,
}: {
  action: (formData: FormData) => void;
  defaultValues?: GoalFormValues;
  submitLabel: string;
}) {
  const currentYear = new Date().getFullYear();
  return (
    <Card>
      <form action={action} className="flex flex-col gap-4">
        <Field label="Titel des Jahresziels" htmlFor="title">
          <input
            id="title"
            name="title"
            required
            defaultValue={defaultValues?.title}
            placeholder="z.B. Marktführerschaft in Kernsegmenten erreichen"
            className="input"
          />
        </Field>

        <Field label="Beschreibung" htmlFor="description">
          <textarea
            id="description"
            name="description"
            rows={3}
            defaultValue={defaultValues?.description ?? ""}
            placeholder="Was genau soll erreicht werden und warum ist es strategisch wichtig?"
            className="input resize-y"
          />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Zieljahr" htmlFor="horizonYear">
            <input
              id="horizonYear"
              name="horizonYear"
              type="number"
              required
              min={currentYear}
              max={currentYear + 15}
              defaultValue={defaultValues?.horizonYear ?? currentYear + 3}
              className="input"
            />
          </Field>
          <Field label="Owner" htmlFor="owner">
            <input
              id="owner"
              name="owner"
              defaultValue={defaultValues?.owner ?? ""}
              placeholder="z.B. Vorstand Vertrieb"
              className="input"
            />
          </Field>
        </div>

        <Field label="Status-Override" htmlFor="statusOverride" hint="Standard: automatisch aus den Must-Win Battles abgeleitet.">
          <select
            id="statusOverride"
            name="statusOverride"
            defaultValue={defaultValues?.statusOverride ?? ""}
            className="input"
          >
            <option value="">Automatisch</option>
            <option value="GREEN">Im Plan</option>
            <option value="YELLOW">Beobachten</option>
            <option value="RED">Kritisch</option>
          </select>
        </Field>

        <div className="mt-1 flex justify-end">
          <button type="submit" className="btn-primary">
            {submitLabel}
          </button>
        </div>
      </form>
    </Card>
  );
}



function Field({
  label,
  htmlFor,
  hint,
  children,
}: {
  label: string;
  htmlFor: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={htmlFor} className="text-xs font-medium text-ink-secondary">
        {label}
      </label>
      {children}
      {hint && <p className="text-[11px] text-ink-muted">{hint}</p>}
    </div>
  );
}
