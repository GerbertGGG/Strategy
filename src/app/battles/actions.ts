"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";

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

  const battle = await prisma.battle.create({
    data: {
      title,
      goalId,
      description: emptyToNull(formData.get("description")),
      owner: emptyToNull(formData.get("owner")),
      timeframe: emptyToNull(formData.get("timeframe")),
      statusOverride: statusOverrideFromForm(formData),
    },
  });

  revalidateBattle(battle.id, goalId);
  redirect(`/battles/${battle.id}`);
}

export async function updateBattle(battleId: string, formData: FormData) {
  const title = String(formData.get("title") ?? "").trim();
  if (!title) throw new Error("Titel ist ein Pflichtfeld.");
  const goalId = emptyToNull(formData.get("goalId"));

  await prisma.battle.update({
    where: { id: battleId },
    data: {
      title,
      goalId,
      description: emptyToNull(formData.get("description")),
      owner: emptyToNull(formData.get("owner")),
      timeframe: emptyToNull(formData.get("timeframe")),
      statusOverride: statusOverrideFromForm(formData),
    },
  });

  revalidateBattle(battleId, goalId);
  redirect(`/battles/${battleId}`);
}

export async function deleteBattle(battleId: string) {
  await prisma.battle.delete({ where: { id: battleId } });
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
  const count = await prisma.keyResult.count({ where: { battleId } });

  await prisma.keyResult.create({
    data: {
      battleId,
      title,
      unit: emptyToNull(formData.get("unit")),
      startValue,
      targetValue,
      currentValue,
      direction,
      order: count,
    },
  });

  revalidateBattle(battleId);
}

export async function deleteKeyResult(battleId: string, keyResultId: string) {
  await prisma.keyResult.delete({ where: { id: keyResultId } });
  revalidateBattle(battleId);
}

// ---------------------------------------------------------------------------
// Meilensteine
// ---------------------------------------------------------------------------

export async function addMilestone(battleId: string, formData: FormData) {
  const title = String(formData.get("title") ?? "").trim();
  const dueDateRaw = String(formData.get("dueDate") ?? "");
  if (!title || !dueDateRaw) throw new Error("Titel und Fälligkeitsdatum sind Pflichtfelder.");
  const count = await prisma.milestone.count({ where: { battleId } });

  await prisma.milestone.create({
    data: {
      battleId,
      title,
      dueDate: new Date(dueDateRaw),
      status: String(formData.get("status") ?? "PLANNED"),
      owner: emptyToNull(formData.get("owner")),
      order: count,
    },
  });

  revalidateBattle(battleId);
  revalidatePath("/milestones");
}

export async function updateMilestoneStatus(battleId: string, milestoneId: string, formData: FormData) {
  const status = String(formData.get("status") ?? "PLANNED");
  await prisma.milestone.update({
    where: { id: milestoneId },
    data: {
      status,
      completedAt: status === "DONE" ? new Date() : null,
    },
  });
  revalidateBattle(battleId);
  revalidatePath("/milestones");
}

export async function deleteMilestone(battleId: string, milestoneId: string) {
  await prisma.milestone.delete({ where: { id: milestoneId } });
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

  const keyResults = await prisma.keyResult.findMany({ where: { battleId } });

  const krValues = keyResults.map((kr) => ({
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

  const existing = await prisma.checkIn.findUnique({
    where: { battleId_period: { battleId, period } },
  });

  await prisma.$transaction(async (tx) => {
    let checkInId: string;
    if (existing) {
      checkInId = existing.id;
      await tx.checkIn.update({ where: { id: existing.id }, data });
      await tx.keyResultCheckIn.deleteMany({ where: { checkInId: existing.id } });
    } else {
      const created = await tx.checkIn.create({ data: { ...data, battleId, period } });
      checkInId = created.id;
    }
    if (krValues.length > 0) {
      await tx.keyResultCheckIn.createMany({
        data: krValues.map((v) => ({ ...v, checkInId })),
      });
    }
    for (const v of krValues) {
      await tx.keyResult.update({ where: { id: v.keyResultId }, data: { currentValue: v.value } });
    }
  });

  revalidateBattle(battleId);
  redirect(`/battles/${battleId}`);
}
