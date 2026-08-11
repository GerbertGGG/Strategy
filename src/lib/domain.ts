// Gemeinsame Domain-Logik: Status-Ampeln, Fortschrittsberechnung, Perioden-Helfer.
// Zentral gehalten, damit Dashboard, Listen- und Detailseiten konsistent rechnen.

export type Rag = "GREEN" | "YELLOW" | "RED";

export const KPI_CATEGORIES = ["Finanzen", "Kunde", "Prozess", "Mitarbeiter", "Sonstiges"] as const;

export const RAG_LABEL: Record<Rag, string> = {
  GREEN: "Im Plan",
  YELLOW: "Beobachten",
  RED: "Kritisch",
};

export const RAG_ORDER: Record<Rag, number> = { RED: 0, YELLOW: 1, GREEN: 2 };

export const MILESTONE_STATUS_LABEL: Record<string, string> = {
  PLANNED: "Geplant",
  ON_TRACK: "Im Plan",
  AT_RISK: "Gefährdet",
  DELAYED: "Verzögert",
  DONE: "Erledigt",
};

export interface KeyResultLike {
  startValue: number;
  targetValue: number;
  currentValue: number;
  direction: string; // "increase" | "decrease"
}

/** Fortschritt eines Key Results als Anteil 0..1 (geklammert), unabhängig von Zielrichtung. */
export function keyResultProgress(kr: KeyResultLike): number {
  const span = kr.targetValue - kr.startValue;
  if (span === 0) return kr.currentValue >= kr.targetValue ? 1 : 0;
  const raw = (kr.currentValue - kr.startValue) / span;
  return Math.max(0, Math.min(1, raw));
}

/** Durchschnittlicher Fortschritt mehrerer Key Results (0..1). */
export function averageProgress(items: KeyResultLike[]): number {
  if (items.length === 0) return 0;
  const sum = items.reduce((acc, kr) => acc + keyResultProgress(kr), 0);
  return sum / items.length;
}

/** Leitet eine RAG-Ampel aus einem Fortschrittswert ab, wenn kein manueller Status vorliegt. */
export function ragFromProgress(progress: number): Rag {
  if (progress >= 0.7) return "GREEN";
  if (progress >= 0.4) return "YELLOW";
  return "RED";
}

export interface BattleLike {
  statusOverride?: string | null;
  keyResults: KeyResultLike[];
  checkIns?: { rag: string; period: string }[];
}

/** Ermittelt die aktuell gültige RAG-Ampel einer Must-Win Battle:
 * 1. manuelles Override, 2. letztes Check-in, 3. abgeleitet aus Key-Result-Fortschritt. */
export function battleRag(battle: BattleLike): Rag {
  if (isRag(battle.statusOverride)) return battle.statusOverride;
  const latest = latestCheckIn(battle.checkIns ?? []);
  if (latest && isRag(latest.rag)) return latest.rag;
  return ragFromProgress(averageProgress(battle.keyResults));
}

export function battleProgress(battle: BattleLike): number {
  return averageProgress(battle.keyResults);
}

export function latestCheckIn<T extends { period: string }>(checkIns: T[]): T | undefined {
  if (checkIns.length === 0) return undefined;
  return [...checkIns].sort((a, b) => (a.period < b.period ? 1 : -1))[0];
}

function isRag(value: string | null | undefined): value is Rag {
  return value === "GREEN" || value === "YELLOW" || value === "RED";
}

export interface GoalLike {
  statusOverride?: string | null;
  battles: BattleLike[];
}

export function goalProgress(goal: GoalLike): number {
  if (goal.battles.length === 0) return 0;
  const sum = goal.battles.reduce((acc, b) => acc + battleProgress(b), 0);
  return sum / goal.battles.length;
}

/** Goal-Ampel: schlechteste Ampel der zugehörigen Battles (konservativ), sonst Override. */
export function goalRag(goal: GoalLike): Rag {
  if (isRag(goal.statusOverride)) return goal.statusOverride;
  if (goal.battles.length === 0) return "YELLOW";
  const rags = goal.battles.map(battleRag);
  return rags.reduce((worst, r) => (RAG_ORDER[r] < RAG_ORDER[worst] ? r : worst), "GREEN" as Rag);
}

// ---------------------------------------------------------------------------
// Perioden-Helfer (Monate im Format "YYYY-MM")
// ---------------------------------------------------------------------------

export function currentPeriod(date: Date = new Date()): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

const MONTH_NAMES_DE = [
  "Januar",
  "Februar",
  "März",
  "April",
  "Mai",
  "Juni",
  "Juli",
  "August",
  "September",
  "Oktober",
  "November",
  "Dezember",
];

export function formatPeriod(period: string): string {
  const [y, m] = period.split("-").map(Number);
  if (!y || !m || m < 1 || m > 12) return period;
  return `${MONTH_NAMES_DE[m - 1]} ${y}`;
}

export function formatPeriodShort(period: string): string {
  const [y, m] = period.split("-").map(Number);
  if (!y || !m) return period;
  return `${MONTH_NAMES_DE[m - 1].slice(0, 3)} ${String(y).slice(2)}`;
}

/** Letzte n Monate inkl. aktuellem Monat, aufsteigend sortiert. */
export function lastPeriods(n: number, from: Date = new Date()): string[] {
  const periods: string[] = [];
  const d = new Date(from.getFullYear(), from.getMonth(), 1);
  for (let i = n - 1; i >= 0; i--) {
    const dt = new Date(d.getFullYear(), d.getMonth() - i, 1);
    periods.push(currentPeriod(dt));
  }
  return periods;
}

export function isOverdue(dueDate: Date, status: string): boolean {
  return status !== "DONE" && dueDate.getTime() < Date.now();
}

// ---------------------------------------------------------------------------
// Zahlen-/Währungsformatierung (de-DE)
// ---------------------------------------------------------------------------

export function formatNumber(value: number, unit?: string | null): string {
  const formatted = new Intl.NumberFormat("de-DE", {
    maximumFractionDigits: Math.abs(value) < 10 ? 2 : 1,
  }).format(value);
  if (!unit) return formatted;
  if (unit === "%") return `${formatted}%`;
  if (unit === "€" || unit.toLowerCase().includes("eur")) return `${formatted} ${unit}`;
  return `${formatted} ${unit}`;
}

export function formatPercent(fraction: number): string {
  return new Intl.NumberFormat("de-DE", { style: "percent", maximumFractionDigits: 0 }).format(
    fraction
  );
}

/** Vergleicht Ist- mit Plan-Wert unter Berücksichtigung der Zielrichtung. */
export function deltaVsPlan(
  actual: number,
  plan: number,
  direction: string
): { diff: number; good: boolean } {
  const diff = actual - plan;
  const good = direction === "decrease" ? diff <= 0 : diff >= 0;
  return { diff, good };
}

export function formatSignedNumber(value: number, unit?: string | null): string {
  const sign = value > 0 ? "+" : "";
  return `${sign}${formatNumber(value, unit)}`;
}

export function formatDateDe(date: Date): string {
  return new Intl.DateTimeFormat("de-DE", { day: "2-digit", month: "2-digit", year: "numeric" }).format(
    date
  );
}
