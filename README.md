# Strategieumsetzung – Strategy-to-Execution Tool

Ein schlankes, selbst gehostetes Tool, um die Umsetzung der Unternehmensstrategie
transparent zu machen: **3 Jahresziele**, die "Change the Business"-**Must-Win
Battles** (geführt als OKRs mit monatlichem Check-in), **Meilensteine**, **KPIs**
und **Finanzdaten aus SAP** (per CSV-Upload, keine Echtzeit-Schnittstelle) laufen
in einem Dashboard zusammen.

Inspiriert von den Kernideen aus der ProgressMaker®-Broschüre (Fortschritts-
transparenz, Ampel-Status, KPI-Management, Roadmapping), aber bewusst auf das
reduziert, was für den Start gebraucht wird – ohne Login, mit SQLite als
Datenbank, in wenigen Minuten lokal oder auf einem internen Server lauffähig.

## Was das Tool abdeckt

- **Jahresziele**: die 3 (oder mehr) strategischen Jahresziele mit Zieljahr,
  Owner und automatisch abgeleitetem Status.
- **Must-Win Battles (OKRs)**: je Jahresziel eine oder mehrere Battles mit
  Key Results, Meilensteinen und **einer einfachen Eingabemaske für das
  monatliche Check-in** (Status-Ampel, Ist-Werte der Key Results, Fortschritt,
  Risiken, nächste Schritte).
- **Meilenstein-Roadmap**: alle Meilensteine aller Battles, nach Quartal
  gruppiert, mit Überfällig-Kennzeichnung und Ein-Klick-Statuswechsel.
- **KPIs**: operative und finanzielle Kennzahlen mit Verlauf (Ist vs. Plan),
  manuell pflegbar oder aus dem SAP-Upload befüllt.
- **Finanzdaten aus SAP**: CSV-Export hochladen → Spalten zuordnen (Format ist
  flexibel, Trennzeichen und deutsches Zahlenformat werden automatisch
  erkannt) → Vorschau prüfen → Import. Keine Live-SAP-Anbindung nötig.
- **Dashboard**: Konzern-KPIs, Fortschritt der Jahresziele, Ampel-Übersicht
  aller Must-Win Battles, anstehende/überfällige Meilensteine, Finanz-Trend.

## Tech-Stack

- [Next.js](https://nextjs.org) (App Router, TypeScript, Server Actions) –
  eine Anwendung für Frontend und Backend, kein separates API-Projekt nötig.
- [Prisma](https://prisma.io) + **SQLite** – eine Datei als Datenbank, kein
  externer DB-Server. Passt zur Größenordnung dieses Tools und lässt sich bei
  Bedarf später auf Postgres migrieren.
- [Tailwind CSS v4](https://tailwindcss.com) für das Design.
- [Recharts](https://recharts.org) für die KPI-Trendcharts.
- Eigener, leichtgewichtiger CSV-Parser (`src/lib/csv.ts`) für den SAP-Import
  – keine Abhängigkeit mit bekannten Sicherheitslücken (bewusst *gegen*
  `xlsx`/SheetJS entschieden, siehe unten).

Es gibt bewusst **keinen Login**: Das Tool ist für den internen Einsatz
gedacht (z.B. im Intranet/VPN). Namen bei Check-ins/Uploads werden als
Freitext erfasst. Für einen späteren Rollout mit Zugriffsschutz bietet sich
z.B. [NextAuth](https://authjs.dev) oder ein vorgeschalteter Reverse-Proxy
mit SSO an.

## Setup

Voraussetzung: Node.js ≥ 20.

```bash
npm install
cp .env.example .env   # falls nicht vorhanden: DATABASE_URL="file:./dev.db"
npm run db:migrate     # legt prisma/dev.db an und wendet das Schema an
npm run db:seed        # optional: Beispieldaten (3 Jahresziele, 6 Battles, KPIs)
npm run dev            # http://localhost:3000
```

Production-Build und -Start (z.B. auf einer internen VM):

```bash
npm run build
npm run start
```

Die SQLite-Datei `prisma/dev.db` ist der komplette Datenbestand – für Backups
reicht es, diese Datei regelmäßig zu sichern.

### Nützliche Skripte

| Befehl              | Zweck                                              |
| -------------------- | --------------------------------------------------- |
| `npm run dev`         | Entwicklungsserver                                  |
| `npm run build`       | Production-Build                                    |
| `npm run start`       | Production-Server (nach `build`)                    |
| `npm run lint`        | ESLint                                               |
| `npm run db:migrate`  | Prisma-Migration anwenden (`prisma migrate dev`)     |
| `npm run db:seed`     | Beispieldaten neu einspielen (löscht vorhandene Daten!) |
| `npm run db:studio`   | Prisma Studio – Datenbank im Browser ansehen/bearbeiten |

## SAP-Finanzdaten-Upload

Unter **Finanzen → SAP-Export hochladen**:

1. CSV-Datei auswählen (Export aus SAP, oder aus Excel als CSV gespeichert).
   Eine Beispieldatei mit dem empfohlenen Aufbau gibt es zum Download direkt
   auf der Upload-Seite (`public/sap-import-vorlage.csv`).
2. Das Tool erkennt Trennzeichen (`;`, `,`, Tab) und deutsches Zahlenformat
   (`1.234,56`) automatisch und zeigt die erkannten Spalten.
3. Spalten frei zuordnen: **KPI/Konto-Bezeichnung**, **Periode** (z.B.
   `2026-08`, `08/2026`, `01.08.2026`, `August 2026`), **Ist-Wert**, optional
   **Plan-Wert** und **Einheit**.
4. Vorschau prüfen, Import bestätigen.

Beim Import wird je **KPI-Name + Periode** aggregiert (mehrere Zeilen, z.B.
je Kostenstelle, werden aufsummiert) und als KPI-Wert übernommen. Existiert
noch keine KPI mit diesem Namen, wird sie automatisch angelegt (Kategorie
„Finanzen“). Der komplette Roh-Upload bleibt als Audit-Trail unter
**Finanzen → [Datei]** einsehbar.

Es gibt bewusst **keine Echtzeit-Schnittstelle zu SAP** – das ist für die
allermeisten Steuerungszwecke nicht nötig und würde den Aufwand massiv
erhöhen. Ein monatlicher CSV-Export reicht für die meisten Reporting-Zyklen.

## Monatlicher OKR-Check-in

Unter einer Must-Win Battle → **Monats-Check-in erfassen**: Berichtsmonat,
Gesamtstatus (Ampel), aktuelle Werte je Key Result, kurze Freitext-Felder
(Fortschritt, Risiken, nächste Schritte). Ein Check-in pro Battle und Monat;
ein erneutes Speichern im selben Monat aktualisiert den bestehenden Eintrag.
Die Key-Result-Werte werden dabei automatisch übernommen und fließen direkt
in Fortschrittsbalken und Ampel-Status auf allen Seiten ein.

## Datenmodell (Kurzüberblick)

```
Goal (Jahresziel) 1---n Battle (Must-Win Battle / OKR)
                          Battle 1---n KeyResult
                          Battle 1---n Milestone
                          Battle 1---n CheckIn 1---n KeyResultCheckIn

Kpi 1---n KpiValue (Periode, Ist/Plan/Forecast, Quelle)

FinancialUpload 1---n FinancialLine (Rohdaten je SAP-Upload)
                        └─ aggregiert nach → KpiValue
```

Ampel-Status und Fortschritt werden nicht gespeichert, sondern aus den Daten
abgeleitet (`src/lib/domain.ts`): Fortschritt eines Key Results = Anteil des
Wegs von Start- zu Zielwert; Battle-Status = manuelles Override, sonst
letztes Check-in, sonst aus dem Key-Result-Fortschritt berechnet.

## Bekannte Grenzen / mögliche nächste Schritte

- Kein Login – für den produktiven Einsatz außerhalb eines geschützten
  Netzwerks sollte eine Authentifizierung ergänzt werden.
- SQLite ist für Teamgrößen bis in den mittleren Bereich gedacht; bei sehr
  vielen gleichzeitigen Schreibzugriffen ist ein Wechsel auf Postgres über
  Prisma unkompliziert möglich (nur `datasource`-Provider und `DATABASE_URL`
  ändern).
- Der CSV-Importer deckt das gängige "eine Zeile = ein Wert"-Format ab;
  mehrzeilige SAP-Pivot-Exporte müssten vorher in dieses Format gebracht
  werden (z.B. per Excel-Power-Query).
