import { prisma } from "@/lib/prisma";

// Zentrale Lese-Queries für die Seiten. Bewusst simpel gehalten (kein
// Repository-Overhead) – Next.js Server Components dürfen direkt lesen.

export function getGoalsWithBattles() {
  return prisma.goal.findMany({
    orderBy: { order: "asc" },
    include: {
      battles: {
        where: { archived: false },
        orderBy: { order: "asc" },
        include: {
          keyResults: { orderBy: { order: "asc" } },
          checkIns: { orderBy: { period: "desc" }, take: 3 },
          milestones: true,
        },
      },
    },
  });
}

export function getGoalById(id: string) {
  return prisma.goal.findUnique({
    where: { id },
    include: {
      battles: {
        where: { archived: false },
        orderBy: { order: "asc" },
        include: {
          keyResults: { orderBy: { order: "asc" } },
          checkIns: { orderBy: { period: "desc" } },
          milestones: { orderBy: { dueDate: "asc" } },
        },
      },
    },
  });
}

export function getAllGoalsSlim() {
  return prisma.goal.findMany({ orderBy: { order: "asc" } });
}

export function getBattlesWithDetail() {
  return prisma.battle.findMany({
    where: { archived: false },
    orderBy: { order: "asc" },
    include: {
      goal: true,
      keyResults: { orderBy: { order: "asc" } },
      checkIns: { orderBy: { period: "desc" } },
      milestones: { orderBy: { dueDate: "asc" } },
    },
  });
}

export function getBattleById(id: string) {
  return prisma.battle.findUnique({
    where: { id },
    include: {
      goal: true,
      keyResults: { orderBy: { order: "asc" } },
      checkIns: {
        orderBy: { period: "desc" },
        include: { keyResultValues: { include: { keyResult: true } } },
      },
      milestones: { orderBy: { dueDate: "asc" } },
    },
  });
}

export function getKpis() {
  return prisma.kpi.findMany({
    orderBy: [{ isHeadline: "desc" }, { name: "asc" }],
    include: { values: { orderBy: { period: "asc" } } },
  });
}

export function getHeadlineKpis() {
  return prisma.kpi.findMany({
    where: { isHeadline: true },
    orderBy: { name: "asc" },
    include: { values: { orderBy: { period: "asc" }, take: 24 } },
  });
}

export function getKpiById(id: string) {
  return prisma.kpi.findUnique({
    where: { id },
    include: { values: { orderBy: { period: "asc" } } },
  });
}

export function getAllMilestones() {
  return prisma.milestone.findMany({
    orderBy: { dueDate: "asc" },
    include: { battle: { include: { goal: true } } },
  });
}

export function getFinancialUploads() {
  return prisma.financialUpload.findMany({
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { lines: true } } },
  });
}

export function getFinancialUploadById(id: string) {
  return prisma.financialUpload.findUnique({
    where: { id },
    include: { lines: { orderBy: [{ kpiName: "asc" }, { period: "asc" }] } },
  });
}
