import { Card } from "@/components/ui/card";

interface Goal {
  id: string;
  title: string;
  horizonYear: number;
}

interface BattleFormValues {
  title?: string;
  description?: string | null;
  owner?: string | null;
  timeframe?: string | null;
  goalId?: string | null;
  statusOverride?: string | null;
}

export function BattleForm({
  action,
  goals,
  defaultValues,
  submitLabel,
}: {
  action: (formData: FormData) => void;
  goals: Goal[];
  defaultValues?: BattleFormValues;
  submitLabel: string;
}) {
  return (
    <Card>
      <form action={action} className="flex flex-col gap-4">
        <Field label="Titel der Must-Win Battle" htmlFor="title">
          <input
            id="title"
            name="title"
            required
            defaultValue={defaultValues?.title}
            placeholder="z.B. Neue Kundensegmente im Mittelstand erschließen"
            className="input"
          />
        </Field>

        <Field label="Beschreibung" htmlFor="description">
          <textarea
            id="description"
            name="description"
            rows={3}
            defaultValue={defaultValues?.description ?? ""}
            placeholder="Worum geht es, was ist der angestrebte Effekt?"
            className="input resize-y"
          />
        </Field>

        <Field label="Zugehöriges Jahresziel" htmlFor="goalId">
          <select id="goalId" name="goalId" defaultValue={defaultValues?.goalId ?? ""} className="input">
            <option value="">Ohne Zuordnung</option>
            {goals.map((g) => (
              <option key={g.id} value={g.id}>
                {g.title} ({g.horizonYear})
              </option>
            ))}
          </select>
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Owner" htmlFor="owner">
            <input
              id="owner"
              name="owner"
              defaultValue={defaultValues?.owner ?? ""}
              placeholder="z.B. Head of Sales DACH"
              className="input"
            />
          </Field>
          <Field label="Zeitraum" htmlFor="timeframe">
            <input
              id="timeframe"
              name="timeframe"
              defaultValue={defaultValues?.timeframe ?? ""}
              placeholder="z.B. 2026 oder Q3 2026"
              className="input"
            />
          </Field>
        </div>

        <Field
          label="Status-Override"
          htmlFor="statusOverride"
          hint="Standard: automatisch aus letztem Check-in bzw. Key-Result-Fortschritt abgeleitet."
        >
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
