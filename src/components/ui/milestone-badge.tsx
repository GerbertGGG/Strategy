import { clsx } from "clsx";
import { MILESTONE_STATUS_LABEL } from "@/lib/domain";

const STYLES: Record<string, string> = {
  PLANNED: "bg-status-neutral-soft text-status-neutral",
  ON_TRACK: "bg-status-good-soft text-status-good",
  AT_RISK: "bg-status-warning-soft text-status-warning",
  DELAYED: "bg-status-critical-soft text-status-critical",
  DONE: "bg-accent-soft text-accent",
};

export function MilestoneStatusBadge({ status, className }: { status: string; className?: string }) {
  return (
    <span
      className={clsx(
        "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium",
        STYLES[status] ?? STYLES.PLANNED,
        className
      )}
    >
      {MILESTONE_STATUS_LABEL[status] ?? status}
    </span>
  );
}
