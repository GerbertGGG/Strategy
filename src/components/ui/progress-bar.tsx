import { clsx } from "clsx";
import type { Rag } from "@/lib/domain";

const FILL: Record<Rag, string> = {
  GREEN: "bg-status-good",
  YELLOW: "bg-status-warning",
  RED: "bg-status-critical",
};

export function ProgressBar({
  fraction,
  rag,
  className,
}: {
  fraction: number;
  rag?: Rag;
  className?: string;
}) {
  const pct = Math.round(Math.max(0, Math.min(1, fraction)) * 100);
  return (
    <div
      className={clsx("h-2 w-full overflow-hidden rounded-full bg-status-neutral-soft", className)}
      role="progressbar"
      aria-valuenow={pct}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className={clsx("h-full rounded-full transition-[width]", rag ? FILL[rag] : "bg-accent")}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}
