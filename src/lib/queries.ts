import { getDb } from "@/db";

// Zentrale Lese-Queries für die Seiten. Bewusst simpel gehalten (kein
// Repository-Overhead) – Next.js Server Components dürfen direkt lesen.
// Jede Funktion holt sich ihre eigene DB-Instanz (D1-Bindung), siehe
// src/db/index.ts.

export async function getGoalsWithBattles() {
  const db = await getDb();
  return db.query.goals.findMany({
    orderBy: (goals, { asc }) => [asc(goals.order)],
    with: {
      battles: {
        where: (battles, { eq }) => eq(battles.archived, false),
        orderBy: (battles, { asc }) => [asc(battles.order)],
        with: {
          keyResults: { orderBy: (kr, { asc }) => [asc(kr.order)] },
          checkIns: { orderBy: (ci, { desc }) => [desc(ci.period)], limit: 3 },
          milestones: true,
        },
      },
    },
  });
}

export async function getGoalById(id: string) {
  const db = await getDb();
  return db.query.goals.findFirst({
    where: (goals, { eq }) => eq(goals.id, id),
    with: {
      battles: {
        where: (battles, { eq }) => eq(battles.archived, false),
        orderBy: (battles, { asc }) => [asc(battles.order)],
        with: {
          keyResults: { orderBy: (kr, { asc }) => [asc(kr.order)] },
          checkIns: { orderBy: (ci, { desc }) => [desc(ci.period)] },
          milestones: { orderBy: (m, { asc }) => [asc(m.dueDate)] },
        },
      },
    },
  });
}

export async function getAllGoalsSlim() {
  const db = await getDb();
  return db.query.goals.findMany({ orderBy: (goals, { asc }) => [asc(goals.order)] });
}

export async function getBattlesWithDetail() {
  const db = await getDb();
  return db.query.battles.findMany({
    where: (battles, { eq }) => eq(battles.archived, false),
    orderBy: (battles, { asc }) => [asc(battles.order)],
    with: {
      goal: true,
      keyResults: { orderBy: (kr, { asc }) => [asc(kr.order)] },
      checkIns: { orderBy: (ci, { desc }) => [desc(ci.period)] },
      milestones: { orderBy: (m, { asc }) => [asc(m.dueDate)] },
    },
  });
}

export async function getBattleById(id: string) {
  const db = await getDb();
  return db.query.battles.findFirst({
    where: (battles, { eq }) => eq(battles.id, id),
    with: {
      goal: true,
      keyResults: { orderBy: (kr, { asc }) => [asc(kr.order)] },
      checkIns: {
        orderBy: (ci, { desc }) => [desc(ci.period)],
        with: { keyResultValues: { with: { keyResult: true } } },
      },
      milestones: { orderBy: (m, { asc }) => [asc(m.dueDate)] },
    },
  });
}

export async function getKpis() {
  const db = await getDb();
  return db.query.kpis.findMany({
    orderBy: (kpis, { asc, desc }) => [desc(kpis.isHeadline), asc(kpis.name)],
    with: { values: { orderBy: (v, { asc }) => [asc(v.period)] } },
  });
}

export async function getHeadlineKpis() {
  const db = await getDb();
  return db.query.kpis.findMany({
    where: (kpis, { eq }) => eq(kpis.isHeadline, true),
    orderBy: (kpis, { asc }) => [asc(kpis.name)],
    with: { values: { orderBy: (v, { asc }) => [asc(v.period)], limit: 24 } },
  });
}

export async function getKpiById(id: string) {
  const db = await getDb();
  return db.query.kpis.findFirst({
    where: (kpis, { eq }) => eq(kpis.id, id),
    with: { values: { orderBy: (v, { asc }) => [asc(v.period)] } },
  });
}

export async function getAllMilestones() {
  const db = await getDb();
  return db.query.milestones.findMany({
    orderBy: (m, { asc }) => [asc(m.dueDate)],
    with: { battle: { with: { goal: true } } },
  });
}

export async function getFinancialUploads() {
  const db = await getDb();
  const uploads = await db.query.financialUploads.findMany({
    orderBy: (u, { desc }) => [desc(u.createdAt)],
    with: { lines: { columns: { id: true } } },
  });
  return uploads.map(({ lines, ...upload }) => ({ ...upload, _count: { lines: lines.length } }));
}

export async function getFinancialUploadById(id: string) {
  const db = await getDb();
  return db.query.financialUploads.findFirst({
    where: (u, { eq }) => eq(u.id, id),
    with: {
      lines: { orderBy: (l, { asc }) => [asc(l.kpiName), asc(l.period)] },
    },
  });
}
