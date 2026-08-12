// Demo-/Startdaten für das Strategy-to-Execution Tool.
// Ausführen mit: npm run db:seed
//
// Schreibt lokal in eine Datei-SQLite-DB (database/local.db) über
// better-sqlite3 – rein zur bequemen Datenpflege/Autorenschaft der
// Beispieldaten. Die App selbst läuft immer über Cloudflare D1 (lokale
// Miniflare-Simulation unter `next dev`, echtes D1 im Deployment). Über
// `npm run db:seed:sql` wird aus dieser Datei ein reines SQL-Skript
// (database/seed.sql) erzeugt, das per `wrangler d1 execute` in die
// D1-Simulation bzw. die echte D1-Datenbank eingespielt werden kann.
import Database from "better-sqlite3";
import { and, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { migrate } from "drizzle-orm/better-sqlite3/migrator";
import * as schema from "../src/db/schema";

const sqlite = new Database("database/local.db");
const db = drizzle(sqlite, { schema });

function period(y: number, m: number): string {
  return `${y}-${String(m).padStart(2, "0")}`;
}

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

interface KeyResultSeed {
  title: string;
  unit: string;
  startValue: number;
  targetValue: number;
  currentValue: number;
  direction: string;
}

interface MilestoneSeed {
  title: string;
  dueDate: string;
  completedAt?: string;
  status: string;
  owner?: string;
}

interface BattleSeed {
  goalId: string;
  title: string;
  description: string;
  owner: string;
  timeframe: string;
  order: number;
  keyResults: KeyResultSeed[];
  milestones: MilestoneSeed[];
}

async function createBattle(seed: BattleSeed) {
  const [battle] = await db
    .insert(schema.battles)
    .values({
      goalId: seed.goalId,
      title: seed.title,
      description: seed.description,
      owner: seed.owner,
      timeframe: seed.timeframe,
      order: seed.order,
    })
    .returning();

  const keyResultRows = seed.keyResults.length
    ? await db
        .insert(schema.keyResults)
        .values(
          seed.keyResults.map((kr, i) => ({
            battleId: battle.id,
            title: kr.title,
            unit: kr.unit,
            startValue: kr.startValue,
            targetValue: kr.targetValue,
            currentValue: kr.currentValue,
            direction: kr.direction,
            order: i + 1,
          }))
        )
        .returning()
    : [];

  if (seed.milestones.length) {
    await db.insert(schema.milestones).values(
      seed.milestones.map((m, i) => ({
        battleId: battle.id,
        title: m.title,
        dueDate: new Date(m.dueDate),
        completedAt: m.completedAt ? new Date(m.completedAt) : null,
        status: m.status,
        owner: m.owner ?? null,
        order: i + 1,
      }))
    );
  }

  return { ...battle, keyResults: keyResultRows };
}

async function main() {
  console.log("Wende Migrationen auf database/local.db an...");
  migrate(db, { migrationsFolder: "./migrations" });

  console.log("Lösche vorhandene Daten...");
  await db.delete(schema.keyResultCheckIns);
  await db.delete(schema.checkIns);
  await db.delete(schema.milestones);
  await db.delete(schema.keyResults);
  await db.delete(schema.battles);
  await db.delete(schema.goals);
  await db.delete(schema.kpiValues);
  await db.delete(schema.financialLines);
  await db.delete(schema.financialUploads);
  await db.delete(schema.kpis);

  console.log("Lege Jahresziele an...");
  const [goalMarkt] = await db
    .insert(schema.goals)
    .values({
      title: "Marktführerschaft in Kernsegmenten erreichen",
      description:
        "Ausbau der Marktanteile in bestehenden und neuen Segmenten, um bis 2028 die Nr. 1 in den Kernmärkten zu sein.",
      horizonYear: 2028,
      owner: "Dr. Julia Hoffmann (Vorstand Vertrieb)",
      order: 1,
    })
    .returning();
  const [goalDigital] = await db
    .insert(schema.goals)
    .values({
      title: "Digitale Transformation der Wertschöpfungskette",
      description:
        "End-to-End Digitalisierung von Kernprozessen und Aufbau einer modernen Dateninfrastruktur als Basis für Skalierung.",
      horizonYear: 2028,
      owner: "Markus Weller (CIO)",
      order: 2,
    })
    .returning();
  const [goalProfit] = await db
    .insert(schema.goals)
    .values({
      title: "Nachhaltige Profitabilität sichern",
      description:
        "Strukturelle Verbesserung von Kostenposition und Working Capital zur Finanzierung des Wachstums aus eigener Kraft.",
      horizonYear: 2028,
      owner: "Sophie Lindner (CFO)",
      order: 3,
    })
    .returning();

  console.log("Lege Must-Win Battles (OKRs) an...");

  const battleMittelstand = await createBattle({
    goalId: goalMarkt.id,
    title: "Neue Kundensegmente im Mittelstand erschließen",
    description: "Aufbau eines eigenen Vertriebsmotors für mittelständische Kunden.",
    owner: "Tobias Reinhardt (Head of Sales DACH)",
    timeframe: "2026",
    order: 1,
    keyResults: [
      { title: "Neukundenumsatz Mittelstand", unit: "Mio €", startValue: 0, targetValue: 12, currentValue: 7.2, direction: "increase" },
      { title: "Anzahl gewonnener Neukunden", unit: "Kunden", startValue: 0, targetValue: 40, currentValue: 22, direction: "increase" },
    ],
    milestones: [
      { title: "Vertriebsteam Mittelstand aufgebaut", dueDate: "2026-03-31", completedAt: "2026-03-22", status: "DONE", owner: "Tobias Reinhardt (Head of Sales DACH)" },
      { title: "Go-to-Market Kampagne gestartet", dueDate: "2026-06-30", completedAt: "2026-06-28", status: "DONE", owner: "Laura Fink (Marketing)" },
      { title: "Pilotkunden-Referenzen veröffentlicht", dueDate: "2026-09-30", status: "ON_TRACK", owner: "Laura Fink (Marketing)" },
    ],
  });

  const battleSuedeuropa = await createBattle({
    goalId: goalMarkt.id,
    title: "Internationalisierung Kernmarkt Südeuropa",
    description: "Markteintritt in Spanien und Italien über lokale Vertriebspartner.",
    owner: "Elena Rossi (VP International Sales)",
    timeframe: "2026",
    order: 2,
    keyResults: [
      { title: "Umsatzanteil Südeuropa", unit: "%", startValue: 3, targetValue: 10, currentValue: 5.5, direction: "increase" },
      { title: "Neue Vertriebspartner", unit: "Partner", startValue: 0, targetValue: 15, currentValue: 6, direction: "increase" },
    ],
    milestones: [
      { title: "Marktanalyse abgeschlossen", dueDate: "2026-02-28", completedAt: "2026-02-20", status: "DONE" },
      { title: "Erste Vertriebspartnerschaften unterschrieben", dueDate: "2026-07-15", status: "DELAYED", owner: "Elena Rossi (VP International Sales)" },
      { title: "Lokales Vertriebsbüro eröffnet", dueDate: "2026-11-30", status: "PLANNED" },
    ],
  });

  const battleSap = await createBattle({
    goalId: goalDigital.id,
    title: "SAP S/4HANA Rollout Kernprozesse",
    description: "Ablösung der Altsysteme und Standardisierung der Kernprozesse auf S/4HANA.",
    owner: "Daniel Kessler (Program Lead ERP)",
    timeframe: "2026-2027",
    order: 1,
    keyResults: [
      { title: "Anteil digitalisierter Kernprozesse", unit: "%", startValue: 20, targetValue: 90, currentValue: 58, direction: "increase" },
      { title: "Durchlaufzeit Order-to-Cash", unit: "Tage", startValue: 12, targetValue: 5, currentValue: 8, direction: "decrease" },
    ],
    milestones: [
      { title: "Blueprint Phase abgeschlossen", dueDate: "2026-01-31", completedAt: "2026-01-25", status: "DONE" },
      { title: "Rollout Werk 1", dueDate: "2026-05-31", completedAt: "2026-06-05", status: "DONE" },
      { title: "Rollout Werk 2", dueDate: "2026-09-30", status: "ON_TRACK" },
      { title: "Rollout Vertrieb & Service", dueDate: "2027-02-28", status: "PLANNED" },
    ],
  });

  const battleBi = await createBattle({
    goalId: goalDigital.id,
    title: "Dateninfrastruktur & BI Modernisierung",
    description: "Aufbau eines zentralen Data Warehouse mit Self-Service BI für alle Fachbereiche.",
    owner: "Nina Ostermann (Head of Data)",
    timeframe: "2026",
    order: 2,
    keyResults: [
      { title: "KPIs mit automatisiertem Reporting", unit: "%", startValue: 10, targetValue: 100, currentValue: 45, direction: "increase" },
      { title: "Manuelle Reporting-Aufwände", unit: "Std./Monat", startValue: 400, targetValue: 80, currentValue: 260, direction: "decrease" },
    ],
    milestones: [
      { title: "Data Warehouse Migration", dueDate: "2026-04-30", completedAt: "2026-04-29", status: "DONE" },
      { title: "Self-Service BI Rollout Finance", dueDate: "2026-08-31", status: "AT_RISK", owner: "Nina Ostermann (Head of Data)" },
      { title: "Self-Service BI Rollout alle Bereiche", dueDate: "2027-03-31", status: "PLANNED" },
    ],
  });

  const battleKosten = await createBattle({
    goalId: goalProfit.id,
    title: "Kostenprogramm „Fit for Future“",
    description: "Strukturelle Fixkostensenkung ohne Substanzverlust in Kernfunktionen.",
    owner: "Sophie Lindner (CFO)",
    timeframe: "2026",
    order: 1,
    keyResults: [
      { title: "Fixkostenreduktion", unit: "Mio €", startValue: 0, targetValue: 25, currentValue: 18, direction: "increase" },
      { title: "EBIT-Marge", unit: "%", startValue: 6.5, targetValue: 10, currentValue: 8.7, direction: "increase" },
    ],
    milestones: [
      { title: "Sparmaßnahmen Welle 1 umgesetzt", dueDate: "2026-03-31", completedAt: "2026-03-30", status: "DONE" },
      { title: "Sparmaßnahmen Welle 2 umgesetzt", dueDate: "2026-08-15", status: "ON_TRACK" },
      { title: "Zielbild 2028 verankert", dueDate: "2026-12-31", status: "PLANNED" },
    ],
  });

  const battleWorkingCapital = await createBattle({
    goalId: goalProfit.id,
    title: "Working Capital Optimierung",
    description: "Reduktion des gebundenen Kapitals durch Forderungs- und Bestandsmanagement.",
    owner: "Philipp Graf (Head of Treasury)",
    timeframe: "2026",
    order: 2,
    keyResults: [
      { title: "Working Capital Quote", unit: "%", startValue: 18, targetValue: 12, currentValue: 15.4, direction: "decrease" },
      { title: "Days Sales Outstanding", unit: "Tage", startValue: 52, targetValue: 38, currentValue: 44, direction: "decrease" },
    ],
    milestones: [
      { title: "Mahnwesen automatisiert", dueDate: "2026-05-31", completedAt: "2026-05-20", status: "DONE" },
      { title: "Bestandsoptimierung Werk 1", dueDate: "2026-08-31", status: "AT_RISK" },
      { title: "Bestandsoptimierung alle Werke", dueDate: "2027-01-31", status: "PLANNED" },
    ],
  });

  console.log("Lege monatliche Check-ins an...");

  const checkinPlan = [
    {
      battle: battleMittelstand,
      entries: [
        { period: period(2026, 6), rag: "GREEN", values: [5.1, 15], summary: "Vertriebsteam liefert, Pipeline füllt sich planmäßig." },
        { period: period(2026, 7), rag: "GREEN", values: [6.3, 19], summary: "Kampagne zeigt Wirkung, zwei Großkunden gewonnen." },
        { period: period(2026, 8), rag: "YELLOW", values: [7.2, 22], summary: "Wachstum verlangsamt sich leicht, Sommerpause im Vertrieb.", risks: "Saisonale Flaute im August.", nextSteps: "Referenzkunden-Kampagne im September nachziehen." },
      ],
    },
    {
      battle: battleSuedeuropa,
      entries: [
        { period: period(2026, 6), rag: "YELLOW", values: [4.5, 4], summary: "Erste Gespräche mit Vertriebspartnern laufen." },
        { period: period(2026, 7), rag: "RED", values: [5.0, 5], summary: "Vertragsunterzeichnung mit Schlüsselpartner verzögert sich.", risks: "Rechtliche Prüfung in Italien dauert länger als geplant.", nextSteps: "Eskalation an Legal, alternative Partner sondieren." },
        { period: period(2026, 8), rag: "RED", values: [5.5, 6], summary: "Meilenstein weiterhin verzögert, Umsatzziel gefährdet.", risks: "Ohne Vertragsabschluss bis Q3 wird Jahresziel verfehlt.", nextSteps: "Entscheidung Vorstand zu alternativem Marktzugang nötig." },
      ],
    },
    {
      battle: battleSap,
      entries: [
        { period: period(2026, 6), rag: "GREEN", values: [48, 9], summary: "Rollout Werk 1 erfolgreich abgeschlossen." },
        { period: period(2026, 7), rag: "GREEN", values: [53, 8.5], summary: "Stabilisierung nach Go-Live läuft nach Plan." },
        { period: period(2026, 8), rag: "GREEN", values: [58, 8], summary: "Vorbereitung Rollout Werk 2 im Zeitplan." },
      ],
    },
    {
      battle: battleBi,
      entries: [
        { period: period(2026, 6), rag: "YELLOW", values: [32, 320], summary: "Data Warehouse live, Anbindung Fachbereiche läuft." },
        { period: period(2026, 7), rag: "YELLOW", values: [39, 290], summary: "Finance-Rollout verzögert sich durch Ressourcenengpass." },
        { period: period(2026, 8), rag: "YELLOW", values: [45, 260], summary: "Fortschritt, aber Meilenstein Finance bleibt eng.", risks: "Ein Data Engineer krankheitsbedingt ausgefallen.", nextSteps: "Externe Unterstützung für 6 Wochen angefragt." },
      ],
    },
    {
      battle: battleKosten,
      entries: [
        { period: period(2026, 6), rag: "GREEN", values: [14, 8.1], summary: "Welle 1 vollständig realisiert, Effekte sichtbar in der GuV." },
        { period: period(2026, 7), rag: "GREEN", values: [16, 8.4], summary: "Welle 2 auf gutem Weg, erste Maßnahmen greifen." },
        { period: period(2026, 8), rag: "GREEN", values: [18, 8.7], summary: "EBIT-Marge entwickelt sich über Plan." },
      ],
    },
    {
      battle: battleWorkingCapital,
      entries: [
        { period: period(2026, 6), rag: "YELLOW", values: [16.8, 48], summary: "Mahnwesen automatisiert, DSO sinkt langsam." },
        { period: period(2026, 7), rag: "GREEN", values: [16.0, 46], summary: "Bestände Werk 1 erstmals rückläufig." },
        { period: period(2026, 8), rag: "GREEN", values: [15.4, 44], summary: "Trend hält an, Zielkorridor in Sichtweite." },
      ],
    },
  ];

  for (const { battle, entries } of checkinPlan) {
    const krs = battle.keyResults;
    for (const entry of entries) {
      const [checkIn] = await db
        .insert(schema.checkIns)
        .values({
          battleId: battle.id,
          period: entry.period,
          rag: entry.rag,
          progressSummary: entry.summary,
          risks: "risks" in entry ? entry.risks : null,
          nextSteps: "nextSteps" in entry ? entry.nextSteps : null,
          author: battle.owner,
        })
        .returning();

      await db.insert(schema.keyResultCheckIns).values(
        krs.map((kr, idx) => ({
          checkInId: checkIn.id,
          keyResultId: kr.id,
          value: entry.values[idx],
        }))
      );
    }
  }

  console.log("Lege Konzern-KPIs mit Verlauf an (Beispiel-/Testdaten)...");

  const kpiDefs = [
    { name: "Konzernumsatz", category: "Finanzen", unit: "Mio €", direction: "increase", target: 620, isHeadline: true, base: 92, trendPerMonth: 2.5, actualNoise: [0, 1.5, -0.8, 2.1, -1.2, 0.5] },
    { name: "EBIT-Marge", category: "Finanzen", unit: "%", direction: "increase", target: 10, isHeadline: true, base: 7.6, trendPerMonth: 0.15, actualNoise: [0.1, -0.1, 0.2, 0.3, -0.2, 0.4] },
    { name: "Netto-Cashflow", category: "Finanzen", unit: "Mio €", direction: "increase", target: 45, isHeadline: true, base: 22, trendPerMonth: 1.1, actualNoise: [-1, 2, -3, 1.5, 0.5, -0.5] },
    { name: "Working Capital Quote", category: "Finanzen", unit: "%", direction: "decrease", target: 12, isHeadline: true, base: 16.8, trendPerMonth: -0.25, actualNoise: [0.1, -0.2, 0.1, -0.3, 0.1, -0.1] },
    { name: "Mitarbeiter-eNPS", category: "Mitarbeiter", unit: "Punkte", direction: "increase", target: 40, isHeadline: true, base: 18, trendPerMonth: 1.8, actualNoise: [0, -1, 2, 0, 1, -1] },
    { name: "CO2-Emissionen (Scope 1+2)", category: "Sonstiges", unit: "kt", direction: "decrease", target: 60, isHeadline: true, base: 84, trendPerMonth: -1.6, actualNoise: [0.5, -0.3, 0.2, -0.6, 0.1, -0.4] },
  ];

  const periods = [period(2026, 3), period(2026, 4), period(2026, 5), period(2026, 6), period(2026, 7), period(2026, 8)];

  const kpiByName = new Map<string, typeof schema.kpis.$inferSelect>();

  for (const def of kpiDefs) {
    const [kpi] = await db
      .insert(schema.kpis)
      .values({
        name: def.name,
        category: def.category,
        unit: def.unit,
        direction: def.direction,
        target: def.target,
        isHeadline: def.isHeadline,
        source: "MANUAL",
      })
      .returning();
    kpiByName.set(def.name, kpi);

    await db.insert(schema.kpiValues).values(
      periods.map((p, i) => ({
        kpiId: kpi.id,
        period: p,
        plan: round1(def.base + def.trendPerMonth * i),
        actual: round1(def.base + def.trendPerMonth * i + (def.actualNoise[i] ?? 0)),
        source: "MANUAL",
      }))
    );
  }

  console.log("Lege Beispiel-SAP-Upload an (August-Zahlen, je Kostenstelle)...");

  // Bewusst konsistent zu den bereits erfassten KpiValues für 2026-08: die
  // Kostenstellen-Zeilen summieren sich exakt auf den zuvor gesetzten
  // Konzernumsatz-Wert, EBIT-Marge bleibt als Kennzahl unsplittet (eine
  // Quote lässt sich nicht sinnvoll pro Kostenstelle aufsummieren).
  const augustPeriod = period(2026, 8);
  const [sapUpload] = await db
    .insert(schema.financialUploads)
    .values({
      filename: "SAP_Export_2026-08.csv",
      uploadedBy: "Sophie Lindner (CFO)",
      rowCount: 4,
      mapping: JSON.stringify({
        kpiNameCol: 0,
        periodCol: 1,
        actualCol: 2,
        planCol: 3,
        unitCol: 4,
        skipped: 0,
      }),
    })
    .returning();

  const sapLines = [
    { kpiName: "Konzernumsatz", costCenter: "Vertrieb DACH", actual: 61.0, plan: 60.5, unit: "Mio €" },
    { kpiName: "Konzernumsatz", costCenter: "Vertrieb International", actual: 28.5, plan: 28.0, unit: "Mio €" },
    { kpiName: "Konzernumsatz", costCenter: "Corporate & Sonstige", actual: 15.5, plan: 16.0, unit: "Mio €" },
    { kpiName: "EBIT-Marge", costCenter: "Konzern gesamt", actual: 8.8, plan: 8.4, unit: "%" },
  ];

  await db.insert(schema.financialLines).values(
    sapLines.map((l) => ({
      uploadId: sapUpload.id,
      kpiName: l.kpiName,
      period: augustPeriod,
      actual: l.actual,
      plan: l.plan,
      unit: l.unit,
      raw: JSON.stringify([l.kpiName, augustPeriod, String(l.actual).replace(".", ","), String(l.plan).replace(".", ","), l.unit, l.costCenter]),
    }))
  );

  // Wie beim echten Import: die betroffenen KPI-Werte des Upload-Monats als
  // "aus SAP importiert" kennzeichnen und mit dem Upload verknüpfen.
  for (const kpiName of ["Konzernumsatz", "EBIT-Marge"]) {
    const kpi = kpiByName.get(kpiName)!;
    await db
      .update(schema.kpiValues)
      .set({ source: "SAP_UPLOAD", uploadId: sapUpload.id })
      .where(and(eq(schema.kpiValues.kpiId, kpi.id), eq(schema.kpiValues.period, augustPeriod)));
  }

  console.log("Seed abgeschlossen.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => {
    sqlite.close();
  });
