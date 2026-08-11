"use server";

import { and, count, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getDb } from "@/db";
import { battles, checkIns, keyResultCheckIns, keyResults, milestones } from "@/db/schema";

function emptyToNull(value: FormDataEntryValue | null): string | null {
  const str = String(value ?? "").trim();
  return str.length === 0 ? null : str;
}

function statusOverrideFromForm(formData: FormData): string | null {
  const value = String(formData.get("statusOverride") ?? "");
  return value === "GREEN" || value === "YELLOW" || value === "RED" ? value : null;
}

function revalidateBattle(battleId: string, goalId?: string | null) {
  revalidatePath("/dashboard");
  revalidatePath("/battles");
  revalidatePath("/milestones");
  revalidatePath(`/battles/${battleId}`);
  if (goalId) {
    revalidatePath("/goals");
    revalidatePath(`/goals/${goalId}`);
  }
}

// ---------------------------------------------------------------------------
// Must-Win Battle (OKR-Objective)
// ---------------------------------------------------------------------------

export async function createBattle(formData: FormData) {
  const title = String(formData.get("title") ?? "").trim();
  if (!title) throw new Error("Titel ist ein Pflichtfeld.");
  const goalId = emptyToNull(formData.get("goalId"));

  const db = await getDb();
  const [battle] = await db
    .insert(battles)
    .values({
      title,
      goalId,
      description: emptyToNull(formData.get("description")),
      owner: emptyToNull(formData.get("owner")),
      timeframe: emptyToNull(formData.get("timeframe")),
      statusOverride: statusOverrideFromForm(formData),
    })
    .returning();

  revalidateBattle(battle.id, goalId);
  redirect(`/battles/${battle.id}`);
}

export async function updateBattle(battleId: string, formData: FormData) {
  const title = String(formData.get("title") ?? "").trim();
  if (!title) throw new Error("Titel ist ein Pflichtfeld.");
  const goalId = emptyToNull(formData.get("goalId"));

  const db = await getDb();
  await db
    .update(battles)
    .set({
      title,
      goalId,
      description: emptyToNull(formData.get("description")),
      owner: emptyToNull(formData.get("owner")),
      timeframe: emptyToNull(formData.get("timeframe")),
      statusOverride: statusOverrideFromForm(formData),
    })
    .where(eq(battles.id, battleId));

  revalidateBattle(battleId, goalId);
  redirect(`/battles/${battleId}`);
}

export async function deleteBattle(battleId: string) {
  const db = await getDb();
  await db.delete(battles).where(eq(battles.id, battleId));
  revalidateBattle(battleId);
  redirect("/battles");
}

// ---------------------------------------------------------------------------
// Key Results
// ---------------------------------------------------------------------------

export async function addKeyResult(battleId: string, formData: FormData) {
  const title = String(formData.get("title") ?? "").trim();
  if (!title) throw new Error("Titel ist ein Pflichtfeld.");
  const startValue = Number(formData.get("startValue") ?? 0);
  const targetValue = Number(formData.get("targetValue") ?? 0);
  const currentValue = Number(formData.get("currentValue") ?? startValue);
  const direction = String(formData.get("direction") ?? "increase");

  const db = await getDb();
  const [{ value: existingCount }] = await db
    .select({ value: count() })
    .from(keyResults)
    .where(eq(keyResults.battleId, battleId));

  await db.insert(keyResults).values({
    battleId,
    title,
    unit: emptyToNull(formData.get("unit")),
    startValue,
    targetValue,
    currentValue,
    direction,
    order: existingCount,
  });

  revalidateBattle(battleId);
}

export async function deleteKeyResult(battleId: string, keyResultId: string) {
  const db = await getDb();
  await db.delete(keyResults).where(eq(keyResults.id, keyResultId));
  revalidateBattle(battleId);
}

// ---------------------------------------------------------------------------
// Meilensteine
// ---------------------------------------------------------------------------

export async function addMilestone(battleId: string, formData: FormData) {
  const title = String(formData.get("title") ?? "").trim();
  const dueDateRaw = String(formData.get("dueDate") ?? "");
  if (!title || !dueDateRaw) throw new Error("Titel und Fälligkeitsdatum sind Pflichtfelder.");

  const db = await getDb();
  const [{ value: existingCount }] = await db
    .select({ value: count() })
    .from(milestones)
    .where(eq(milestones.battleId, battleId));

  await db.insert(milestones).values({
    battleId,
    title,
    dueDate: new Date(dueDateRaw),
    status: String(formData.get("status") ?? "PLANNED"),
    owner: emptyToNull(formData.get("owner")),
    order: existingCount,
  });

  revalidateBattle(battleId);
  revalidatePath("/milestones");
}

export async function updateMilestoneStatus(battleId: string, milestoneId: string, formData: FormData) {
  const status = String(formData.get("status") ?? "PLANNED");
  const db = await getDb();
  await db
    .update(milestones)
    .set({
      status,
      completedAt: status === "DONE" ? new Date() : null,
    })
    .where(eq(milestones.id, milestoneId));
  revalidateBattle(battleId);
  revalidatePath("/milestones");
}

export async function deleteMilestone(battleId: string, milestoneId: string) {
  const db = await getDb();
  await db.delete(milestones).where(eq(milestones.id, milestoneId));
  revalidateBattle(battleId);
  revalidatePath("/milestones");
}

// ---------------------------------------------------------------------------
// Monatliches Check-in (einfache Eingabemaske)
// ---------------------------------------------------------------------------

export async function submitCheckIn(battleId: string, formData: FormData) {
  const period = String(formData.get("period") ?? "").trim();
  const rag = String(formData.get("rag") ?? "YELLOW");
  if (!/^\d{4}-\d{2}$/.test(period)) throw new Error("Ungültige Periode.");

  const db = await getDb();
  const battleKeyResults = await db.select().from(keyResults).where(eq(keyResults.battleId, battleId));

  const krValues = battleKeyResults.map((kr) => ({
    keyResultId: kr.id,
    value: Number(formData.get(`kr_${kr.id}`) ?? kr.currentValue),
  }));

  const data = {
    rag,
    progressSummary: emptyToNull(formData.get("progressSummary")),
    risks: emptyToNull(formData.get("risks")),
    nextSteps: emptyToNull(formData.get("nextSteps")),
    author: emptyToNull(formData.get("author")),
  };

  const [existing] = await db
    .select()
    .from(checkIns)
    .where(and(eq(checkIns.battleId, battleId), eq(checkIns.period, period)))
    .limit(1);

  // Hinweis: D1 unterstützt keine mehrschrittigen interaktiven Transaktionen
  // wie ein klassischer Server – die Schritte laufen bewusst sequenziell. Für
  // den Anwendungsfall hier (einzelne monatliche Eingabe, geringe
  // Nebenläufigkeit) ist das unkritisch.
  let checkInId: string;
  if (existing) {
    checkInId = existing.id;
    await db.update(checkIns).set(data).where(eq(checkIns.id, existing.id));
    await db.delete(keyResultCheckIns).where(eq(keyResultCheckIns.checkInId, existing.id));
  } else {
    const [created] = await db
      .insert(checkIns)
      .values({ ...data, battleId, period })
      .returning();
    checkInId = created.id;
  }
  if (krValues.length > 0) {
    await db.insert(keyResultCheckIns).values(krValues.map((v) => ({ ...v, checkInId })));
  }
  for (const v of krValues) {
    await db.update(keyResults).set({ currentValue: v.value }).where(eq(keyResults.id, v.keyResultId));
  }

  revalidateBattle(battleId);
  redirect(`/battles/${battleId}`);
}
