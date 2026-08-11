import { clsx } from "clsx";
import { formatNumber } from "@/lib/domain";

export function StatTile({
  label,
  value,
  unit,
  deltaLabel,
  deltaGood,
  hint,
}: {
  label: string;
  value: number | null;
  unit?: string | null;
  deltaLabel?: string;
  deltaGood?: boolean | null;
  hint?: string;
}) {
  return (
    <div className="rounded-xl border border-border-hairline bg-surface p-4">
      <p className="text-xs font-medium text-ink-muted">{label}</p>
      <p className="mt-1.5 text-2xl font-semibold tabular-nums text-ink-primary">
        {value === null ? "–" : formatNumber(value, unit)}
      </p>
      <div className="mt-1.5 flex items-center gap-1.5 text-xs">
        {deltaLabel && (
          <span
            className={clsx(
              "font-medium",
              deltaGood === true && "text-status-good",
              deltaGood === false && "text-status-critical",
              deltaGood == null && "text-ink-muted"
            )}
          >
            {deltaLabel}
          </span>
        )}
        {hint && <span className="text-ink-muted">{hint}</span>}
      </div>
    </div>
  );
}
