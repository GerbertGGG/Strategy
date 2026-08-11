"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getDb } from "@/db";
import { kpiValues, kpis } from "@/db/schema";

function emptyToNull(value: FormDataEntryValue | null): string | null {
  const str = String(value ?? "").trim();
  return str.length === 0 ? null : str;
}

function numberOrNull(value: FormDataEntryValue | null): number | null {
  const str = String(value ?? "").trim();
  if (str.length === 0) return null;
  const n = Number(str);
  return Number.isFinite(n) ? n : null;
}

function revalidateKpis(kpiId?: string) {
  revalidatePath("/dashboard");
  revalidatePath("/kpis");
  if (kpiId) revalidatePath(`/kpis/${kpiId}`);
}

export async function createKpi(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  if (!name) throw new Error("Name ist ein Pflichtfeld.");

  const db = await getDb();
  const [kpi] = await db
    .insert(kpis)
    .values({
      name,
      category: String(formData.get("category") ?? "Finanzen"),
      unit: emptyToNull(formData.get("unit")),
      direction: String(formData.get("direction") ?? "increase"),
      target: numberOrNull(formData.get("target")),
      isHeadline: formData.get("isHeadline") === "on",
    })
    .returning();

  revalidateKpis(kpi.id);
  redirect(`/kpis/${kpi.id}`);
}

export async function updateKpi(kpiId: string, formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  if (!name) throw new Error("Name ist ein Pflichtfeld.");

  const db = await getDb();
  await db
    .update(kpis)
    .set({
      name,
      category: String(formData.get("category") ?? "Finanzen"),
      unit: emptyToNull(formData.get("unit")),
      direction: String(formData.get("direction") ?? "increase"),
      target: numberOrNull(formData.get("target")),
      isHeadline: formData.get("isHeadline") === "on",
    })
    .where(eq(kpis.id, kpiId));

  revalidateKpis(kpiId);
  redirect(`/kpis/${kpiId}`);
}

export async function deleteKpi(kpiId: string) {
  const db = await getDb();
  await db.delete(kpis).where(eq(kpis.id, kpiId));
  revalidateKpis();
  redirect("/kpis");
}

export async function upsertKpiValue(kpiId: string, formData: FormData) {
  const period = String(formData.get("period") ?? "").trim();
  if (!/^\d{4}-\d{2}$/.test(period)) throw new Error("Ungültige Periode.");

  const values = {
    actual: numberOrNull(formData.get("actual")),
    plan: numberOrNull(formData.get("plan")),
    forecast: numberOrNull(formData.get("forecast")),
    source: "MANUAL",
    uploadId: null,
  };

  const db = await getDb();
  await db
    .insert(kpiValues)
    .values({ kpiId, period, ...values })
    .onConflictDoUpdate({ target: [kpiValues.kpiId, kpiValues.period], set: values });

  revalidateKpis(kpiId);
}

export async function deleteKpiValue(kpiId: string, valueId: string) {
  const db = await getDb();
  await db.delete(kpiValues).where(eq(kpiValues.id, valueId));
  revalidateKpis(kpiId);
}
