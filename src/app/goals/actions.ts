"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getDb } from "@/db";
import { goals } from "@/db/schema";

function statusOverrideFromForm(formData: FormData): string | null {
  const value = String(formData.get("statusOverride") ?? "");
  return value === "GREEN" || value === "YELLOW" || value === "RED" ? value : null;
}

export async function createGoal(formData: FormData) {
  const title = String(formData.get("title") ?? "").trim();
  const horizonYear = Number(formData.get("horizonYear"));
  if (!title || !horizonYear) throw new Error("Titel und Zieljahr sind Pflichtfelder.");

  const db = await getDb();
  const [goal] = await db
    .insert(goals)
    .values({
      title,
      horizonYear,
      description: emptyToNull(formData.get("description")),
      owner: emptyToNull(formData.get("owner")),
      statusOverride: statusOverrideFromForm(formData),
    })
    .returning();

  revalidatePath("/dashboard");
  revalidatePath("/goals");
  redirect(`/goals/${goal.id}`);
}

export async function updateGoal(goalId: string, formData: FormData) {
  const title = String(formData.get("title") ?? "").trim();
  const horizonYear = Number(formData.get("horizonYear"));
  if (!title || !horizonYear) throw new Error("Titel und Zieljahr sind Pflichtfelder.");

  const db = await getDb();
  await db
    .update(goals)
    .set({
      title,
      horizonYear,
      description: emptyToNull(formData.get("description")),
      owner: emptyToNull(formData.get("owner")),
      statusOverride: statusOverrideFromForm(formData),
    })
    .where(eq(goals.id, goalId));

  revalidatePath("/dashboard");
  revalidatePath("/goals");
  revalidatePath(`/goals/${goalId}`);
  redirect(`/goals/${goalId}`);
}

export async function deleteGoal(goalId: string) {
  const db = await getDb();
  await db.delete(goals).where(eq(goals.id, goalId));
  revalidatePath("/dashboard");
  revalidatePath("/goals");
  redirect("/goals");
}

function emptyToNull(value: FormDataEntryValue | null): string | null {
  const str = String(value ?? "").trim();
  return str.length === 0 ? null : str;
}
