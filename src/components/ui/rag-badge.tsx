import type { Rag } from "@/lib/domain";
import { RAG_LABEL } from "@/lib/domain";
import { clsx } from "clsx";

const STYLES: Record<Rag, string> = {
  GREEN: "bg-status-good-soft text-status-good",
  YELLOW: "bg-status-warning-soft text-status-warning",
  RED: "bg-status-critical-soft text-status-critical",
};

const DOT: Record<Rag, string> = {
  GREEN: "bg-status-good",
  YELLOW: "bg-status-warning",
  RED: "bg-status-critical",
};

export function RagBadge({ rag, className }: { rag: Rag; className?: string }) {
  return (
    <span
      className={clsx(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium",
        STYLES[rag],
        className
      )}
    >
      <span className={clsx("h-1.5 w-1.5 rounded-full", DOT[rag])} aria-hidden />
      {RAG_LABEL[rag]}
    </span>
  );
}

export function RagDot({ rag }: { rag: Rag }) {
  return <span className={clsx("inline-block h-2.5 w-2.5 rounded-full", DOT[rag])} aria-hidden />;
}
