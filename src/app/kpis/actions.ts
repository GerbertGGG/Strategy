"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";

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

  const kpi = await prisma.kpi.create({
    data: {
      name,
      category: String(formData.get("category") ?? "Finanzen"),
      unit: emptyToNull(formData.get("unit")),
      direction: String(formData.get("direction") ?? "increase"),
      target: numberOrNull(formData.get("target")),
      isHeadline: formData.get("isHeadline") === "on",
    },
  });

  revalidateKpis(kpi.id);
  redirect(`/kpis/${kpi.id}`);
}

export async function updateKpi(kpiId: string, formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  if (!name) throw new Error("Name ist ein Pflichtfeld.");

  await prisma.kpi.update({
    where: { id: kpiId },
    data: {
      name,
      category: String(formData.get("category") ?? "Finanzen"),
      unit: emptyToNull(formData.get("unit")),
      direction: String(formData.get("direction") ?? "increase"),
      target: numberOrNull(formData.get("target")),
      isHeadline: formData.get("isHeadline") === "on",
    },
  });

  revalidateKpis(kpiId);
  redirect(`/kpis/${kpiId}`);
}

export async function deleteKpi(kpiId: string) {
  await prisma.kpi.delete({ where: { id: kpiId } });
  revalidateKpis();
  redirect("/kpis");
}

export async function upsertKpiValue(kpiId: string, formData: FormData) {
  const period = String(formData.get("period") ?? "").trim();
  if (!/^\d{4}-\d{2}$/.test(period)) throw new Error("Ungültige Periode.");

  await prisma.kpiValue.upsert({
    where: { kpiId_period: { kpiId, period } },
    create: {
      kpiId,
      period,
      actual: numberOrNull(formData.get("actual")),
      plan: numberOrNull(formData.get("plan")),
      forecast: numberOrNull(formData.get("forecast")),
      source: "MANUAL",
    },
    update: {
      actual: numberOrNull(formData.get("actual")),
      plan: numberOrNull(formData.get("plan")),
      forecast: numberOrNull(formData.get("forecast")),
      source: "MANUAL",
      uploadId: null,
    },
  });

  revalidateKpis(kpiId);
}

export async function deleteKpiValue(kpiId: string, valueId: string) {
  await prisma.kpiValue.delete({ where: { id: valueId } });
  revalidateKpis(kpiId);
}
