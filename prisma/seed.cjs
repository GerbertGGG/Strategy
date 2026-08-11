// Demo-/Startdaten für das Strategy-to-Execution Tool.
// Ausführen mit: npm run db:seed
/* eslint-disable @typescript-eslint/no-require-imports */
const { PrismaClient } = require("../src/generated/prisma");

const prisma = new PrismaClient();

function period(y, m) {
  return `${y}-${String(m).padStart(2, "0")}`;
}

async function main() {
  console.log("Lösche vorhandene Daten...");
  await prisma.keyResultCheckIn.deleteMany();
  await prisma.checkIn.deleteMany();
  await prisma.milestone.deleteMany();
  await prisma.keyResult.deleteMany();
  await prisma.battle.deleteMany();
  await prisma.goal.deleteMany();
  await prisma.kpiValue.deleteMany();
  await prisma.financialLine.deleteMany();
  await prisma.financialUpload.deleteMany();
  await prisma.kpi.deleteMany();

  console.log("Lege Jahresziele an...");
  const goalMarkt = await prisma.goal.create({
    data: {
      title: "Marktführerschaft in Kernsegmenten erreichen",
      description:
        "Ausbau der Marktanteile in bestehenden und neuen Segmenten, um bis 2028 die Nr. 1 in den Kernmärkten zu sein.",
      horizonYear: 2028,
      owner: "Vorstand Vertrieb",
      order: 1,
    },
  });
  const goalDigital = await prisma.goal.create({
    data: {
      title: "Digitale Transformation der Wertschöpfungskette",
      description:
        "End-to-End Digitalisierung von Kernprozessen und Aufbau einer modernen Dateninfrastruktur als Basis für Skalierung.",
      horizonYear: 2028,
      owner: "CIO",
      order: 2,
    },
  });
  const goalProfit = await prisma.goal.create({
    data: {
      title: "Nachhaltige Profitabilität sichern",
      description:
        "Strukturelle Verbesserung von Kostenposition und Working Capital zur Finanzierung des Wachstums aus eigener Kraft.",
      horizonYear: 2028,
      owner: "CFO",
      order: 3,
    },
  });

  console.log("Lege Must-Win Battles (OKRs) an...");

  const battleMittelstand = await prisma.battle.create({
    data: {
      goalId: goalMarkt.id,
      title: "Neue Kundensegmente im Mittelstand erschließen",
      description: "Aufbau eines eigenen Vertriebsmotors für mittelständische Kunden.",
      owner: "Head of Sales DACH",
      timeframe: "2026",
      order: 1,
      keyResults: {
        create: [
          {
            title: "Neukundenumsatz Mittelstand",
            unit: "Mio €",
            startValue: 0,
            targetValue: 12,
            currentValue: 7.2,
            direction: "increase",
            order: 1,
          },
          {
            title: "Anzahl gewonnener Neukunden",
            unit: "Kunden",
            startValue: 0,
            targetValue: 40,
            currentValue: 22,
            direction: "increase",
            order: 2,
          },
        ],
      },
      milestones: {
        create: [
          {
            title: "Vertriebsteam Mittelstand aufgebaut",
            dueDate: new Date("2026-03-31"),
            completedAt: new Date("2026-03-22"),
            status: "DONE",
            owner: "Head of Sales DACH",
            order: 1,
          },
          {
            title: "Go-to-Market Kampagne gestartet",
            dueDate: new Date("2026-06-30"),
            completedAt: new Date("2026-06-28"),
            status: "DONE",
            owner: "Marketing",
            order: 2,
          },
          {
            title: "Pilotkunden-Referenzen veröffentlicht",
            dueDate: new Date("2026-09-30"),
            status: "ON_TRACK",
            owner: "Marketing",
            order: 3,
          },
        ],
      },
    },
    include: { keyResults: true },
  });

  const battleSuedeuropa = await prisma.battle.create({
    data: {
      goalId: goalMarkt.id,
      title: "Internationalisierung Kernmarkt Südeuropa",
      description: "Markteintritt in Spanien und Italien über lokale Vertriebspartner.",
      owner: "VP International Sales",
      timeframe: "2026",
      order: 2,
      keyResults: {
        create: [
          {
            title: "Umsatzanteil Südeuropa",
            unit: "%",
            startValue: 3,
            targetValue: 10,
            currentValue: 5.5,
            direction: "increase",
            order: 1,
          },
          {
            title: "Neue Vertriebspartner",
            unit: "Partner",
            startValue: 0,
            targetValue: 15,
            currentValue: 6,
            direction: "increase",
            order: 2,
          },
        ],
      },
      milestones: {
        create: [
          {
            title: "Marktanalyse abgeschlossen",
            dueDate: new Date("2026-02-28"),
            completedAt: new Date("2026-02-20"),
            status: "DONE",
            order: 1,
          },
          {
            title: "Erste Vertriebspartnerschaften unterschrieben",
            dueDate: new Date("2026-07-15"),
            status: "DELAYED",
            owner: "VP International Sales",
            order: 2,
          },
          {
            title: "Lokales Vertriebsbüro eröffnet",
            dueDate: new Date("2026-11-30"),
            status: "PLANNED",
            order: 3,
          },
        ],
      },
    },
    include: { keyResults: true },
  });

  const battleSap = await prisma.battle.create({
    data: {
      goalId: goalDigital.id,
      title: "SAP S/4HANA Rollout Kernprozesse",
      description: "Ablösung der Altsysteme und Standardisierung der Kernprozesse auf S/4HANA.",
      owner: "Program Lead ERP",
      timeframe: "2026-2027",
      order: 1,
      keyResults: {
        create: [
          {
            title: "Anteil digitalisierter Kernprozesse",
            unit: "%",
            startValue: 20,
            targetValue: 90,
            currentValue: 58,
            direction: "increase",
            order: 1,
          },
          {
            title: "Durchlaufzeit Order-to-Cash",
            unit: "Tage",
            startValue: 12,
            targetValue: 5,
            currentValue: 8,
            direction: "decrease",
            order: 2,
          },
        ],
      },
      milestones: {
        create: [
          {
            title: "Blueprint Phase abgeschlossen",
            dueDate: new Date("2026-01-31"),
            completedAt: new Date("2026-01-25"),
            status: "DONE",
            order: 1,
          },
          {
            title: "Rollout Werk 1",
            dueDate: new Date("2026-05-31"),
            completedAt: new Date("2026-06-05"),
            status: "DONE",
            order: 2,
          },
          {
            title: "Rollout Werk 2",
            dueDate: new Date("2026-09-30"),
            status: "ON_TRACK",
            order: 3,
          },
          {
            title: "Rollout Vertrieb & Service",
            dueDate: new Date("2027-02-28"),
            status: "PLANNED",
            order: 4,
          },
        ],
      },
    },
    include: { keyResults: true },
  });

  const battleBi = await prisma.battle.create({
    data: {
      goalId: goalDigital.id,
      title: "Dateninfrastruktur & BI Modernisierung",
      description: "Aufbau eines zentralen Data Warehouse mit Self-Service BI für alle Fachbereiche.",
      owner: "Head of Data",
      timeframe: "2026",
      order: 2,
      keyResults: {
        create: [
          {
            title: "KPIs mit automatisiertem Reporting",
            unit: "%",
            startValue: 10,
            targetValue: 100,
            currentValue: 45,
            direction: "increase",
            order: 1,
          },
          {
            title: "Manuelle Reporting-Aufwände",
            unit: "Std./Monat",
            startValue: 400,
            targetValue: 80,
            currentValue: 260,
            direction: "decrease",
            order: 2,
          },
        ],
      },
      milestones: {
        create: [
          {
            title: "Data Warehouse Migration",
            dueDate: new Date("2026-04-30"),
            completedAt: new Date("2026-04-29"),
            status: "DONE",
            order: 1,
          },
          {
            title: "Self-Service BI Rollout Finance",
            dueDate: new Date("2026-08-31"),
            status: "AT_RISK",
            owner: "Head of Data",
            order: 2,
          },
          {
            title: "Self-Service BI Rollout alle Bereiche",
            dueDate: new Date("2027-03-31"),
            status: "PLANNED",
            order: 3,
          },
        ],
      },
    },
    include: { keyResults: true },
  });

  const battleKosten = await prisma.battle.create({
    data: {
      goalId: goalProfit.id,
      title: "Kostenprogramm „Fit for Future“",
      description: "Strukturelle Fixkostensenkung ohne Substanzverlust in Kernfunktionen.",
      owner: "CFO",
      timeframe: "2026",
      order: 1,
      keyResults: {
        create: [
          {
            title: "Fixkostenreduktion",
            unit: "Mio €",
            startValue: 0,
            targetValue: 25,
            currentValue: 18,
            direction: "increase",
            order: 1,
          },
          {
            title: "EBIT-Marge",
            unit: "%",
            startValue: 6.5,
            targetValue: 10,
            currentValue: 8.7,
            direction: "increase",
            order: 2,
          },
        ],
      },
      milestones: {
        create: [
          {
            title: "Sparmaßnahmen Welle 1 umgesetzt",
            dueDate: new Date("2026-03-31"),
            completedAt: new Date("2026-03-30"),
            status: "DONE",
            order: 1,
          },
          {
            title: "Sparmaßnahmen Welle 2 umgesetzt",
            dueDate: new Date("2026-08-15"),
            status: "ON_TRACK",
            order: 2,
          },
          {
            title: "Zielbild 2028 verankert",
            dueDate: new Date("2026-12-31"),
            status: "PLANNED",
            order: 3,
          },
        ],
      },
    },
    include: { keyResults: true },
  });

  const battleWorkingCapital = await prisma.battle.create({
    data: {
      goalId: goalProfit.id,
      title: "Working Capital Optimierung",
      description: "Reduktion des gebundenen Kapitals durch Forderungs- und Bestandsmanagement.",
      owner: "Head of Treasury",
      timeframe: "2026",
      order: 2,
      keyResults: {
        create: [
          {
            title: "Working Capital Quote",
            unit: "%",
            startValue: 18,
            targetValue: 12,
            currentValue: 15.4,
            direction: "decrease",
            order: 1,
          },
          {
            title: "Days Sales Outstanding",
            unit: "Tage",
            startValue: 52,
            targetValue: 38,
            currentValue: 44,
            direction: "decrease",
            order: 2,
          },
        ],
      },
      milestones: {
        create: [
          {
            title: "Mahnwesen automatisiert",
            dueDate: new Date("2026-05-31"),
            completedAt: new Date("2026-05-20"),
            status: "DONE",
            order: 1,
          },
          {
            title: "Bestandsoptimierung Werk 1",
            dueDate: new Date("2026-08-31"),
            status: "AT_RISK",
            order: 2,
          },
          {
            title: "Bestandsoptimierung alle Werke",
            dueDate: new Date("2027-01-31"),
            status: "PLANNED",
            order: 3,
          },
        ],
      },
    },
    include: { keyResults: true },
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
      await prisma.checkIn.create({
        data: {
          battleId: battle.id,
          period: entry.period,
          rag: entry.rag,
          progressSummary: entry.summary,
          risks: entry.risks,
          nextSteps: entry.nextSteps,
          author: battle.owner,
          keyResultValues: {
            create: krs.map((kr, idx) => ({
              keyResultId: kr.id,
              value: entry.values[idx],
            })),
          },
        },
      });
    }
  }

  console.log("Lege Konzern-KPIs mit Verlauf an (Beispiel-/Testdaten)...");

  const kpiDefs = [
    {
      name: "Konzernumsatz",
      category: "Finanzen",
      unit: "Mio €",
      direction: "increase",
      target: 620,
      isHeadline: true,
      base: 92,
      trendPerMonth: 2.5,
      planFactor: 1.0,
      actualNoise: [0, 1.5, -0.8, 2.1, -1.2, 0.5],
    },
    {
      name: "EBIT-Marge",
      category: "Finanzen",
      unit: "%",
      direction: "increase",
      target: 10,
      isHeadline: true,
      base: 7.6,
      trendPerMonth: 0.15,
      planFactor: 1.0,
      actualNoise: [0.1, -0.1, 0.2, 0.3, -0.2, 0.4],
    },
    {
      name: "Netto-Cashflow",
      category: "Finanzen",
      unit: "Mio €",
      direction: "increase",
      target: 45,
      isHeadline: true,
      base: 22,
      trendPerMonth: 1.1,
      planFactor: 1.0,
      actualNoise: [-1, 2, -3, 1.5, 0.5, -0.5],
    },
    {
      name: "Working Capital Quote",
      category: "Finanzen",
      unit: "%",
      direction: "decrease",
      target: 12,
      isHeadline: true,
      base: 16.8,
      trendPerMonth: -0.25,
      planFactor: 1.0,
      actualNoise: [0.1, -0.2, 0.1, -0.3, 0.1, -0.1],
    },
    {
      name: "Mitarbeiter-eNPS",
      category: "Mitarbeiter",
      unit: "Punkte",
      direction: "increase",
      target: 40,
      isHeadline: true,
      base: 18,
      trendPerMonth: 1.8,
      planFactor: 1.0,
      actualNoise: [0, -1, 2, 0, 1, -1],
    },
    {
      name: "CO2-Emissionen (Scope 1+2)",
      category: "Sonstiges",
      unit: "kt",
      direction: "decrease",
      target: 60,
      isHeadline: true,
      base: 84,
      trendPerMonth: -1.6,
      planFactor: 1.0,
      actualNoise: [0.5, -0.3, 0.2, -0.6, 0.1, -0.4],
    },
  ];

  const periods = [
    period(2026, 3),
    period(2026, 4),
    period(2026, 5),
    period(2026, 6),
    period(2026, 7),
    period(2026, 8),
  ];

  for (const def of kpiDefs) {
    const kpi = await prisma.kpi.create({
      data: {
        name: def.name,
        category: def.category,
        unit: def.unit,
        direction: def.direction,
        target: def.target,
        isHeadline: def.isHeadline,
        source: "MANUAL",
      },
    });

    for (let i = 0; i < periods.length; i++) {
      const plan = round1(def.base + def.trendPerMonth * i * def.planFactor);
      const actual = round1(def.base + def.trendPerMonth * i + (def.actualNoise[i] ?? 0));
      await prisma.kpiValue.create({
        data: {
          kpiId: kpi.id,
          period: periods[i],
          plan,
          actual,
          source: "MANUAL",
        },
      });
    }
  }

  console.log("Seed abgeschlossen.");
}

function round1(n) {
  return Math.round(n * 10) / 10;
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
