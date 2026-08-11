# Strategieumsetzung – Strategy-to-Execution Tool

Ein schlankes Tool, um die Umsetzung der Unternehmensstrategie transparent zu
machen: **3 Jahresziele**, die "Change the Business"-**Must-Win Battles**
(geführt als OKRs mit monatlichem Check-in), **Meilensteine**, **KPIs** und
**Finanzdaten aus SAP** (per CSV-Upload, keine Echtzeit-Schnittstelle) laufen
in einem Dashboard zusammen.

Inspiriert von den Kernideen aus der ProgressMaker®-Broschüre (Fortschritts-
transparenz, Ampel-Status, KPI-Management, Roadmapping), aber bewusst auf das
reduziert, was für den Start gebraucht wird – ohne Login, deployt auf
Cloudflare Workers mit einer D1-Datenbank.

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
- [Cloudflare Workers](https://workers.cloudflare.com) als Hosting, über den
  [OpenNext-Adapter](https://opennext.js.org/cloudflare) für Next.js.
- [Cloudflare D1](https://developers.cloudflare.com/d1/) (SQLite-kompatible
  Edge-Datenbank) + [Drizzle ORM](https://orm.drizzle.team) für den
  Datenbankzugriff. **Bewusst nicht Prisma**: Prismas WASM-Query-Compiler
  lässt sich in der Cloudflare-Workers-Sandbox nicht zur Laufzeit
  kompilieren ("Wasm code generation disallowed by embedder") – Drizzle baut
  SQL rein in TypeScript ohne eigene Engine und ist der von Cloudflare
  empfohlene Weg für D1.
- [Tailwind CSS v4](https://tailwindcss.com) für das Design.
- [Recharts](https://recharts.org) für die KPI-Trendcharts.
- Eigener, leichtgewichtiger CSV-Parser (`src/lib/csv.ts`) für den SAP-Import
  – keine Abhängigkeit mit bekannten Sicherheitslücken (bewusst *gegen*
  `xlsx`/SheetJS entschieden).

Es gibt bewusst **keinen Login**: Das Tool ist für den internen Einsatz
gedacht (z.B. hinter Cloudflare Access oder im Intranet/VPN). Namen bei
Check-ins/Uploads werden als Freitext erfasst. Für einen späteren Rollout mit
Zugriffsschutz bietet sich z.B. [Cloudflare Access](https://developers.cloudflare.com/cloudflare-one/policies/access/)
oder [NextAuth](https://authjs.dev) an.

## Lokale Entwicklung

Voraussetzung: Node.js ≥ 20.

```bash
npm install
npx wrangler d1 migrations apply strategy-db --local   # Schema in die lokale D1-Simulation
npm run db:seed                                        # Beispieldaten in database/local.db erzeugen
npm run db:seed:sql                                     # ...und als SQL nach database/seed.sql exportieren
npx wrangler d1 execute strategy-db --local --file=database/seed.sql   # ...und in die lokale D1-Simulation einspielen
npm run dev                                             # http://localhost:3000
```

`npm run dev` (Next.js/Turbopack) läuft direkt gegen eine lokale D1-Simulation
(Miniflare, verwaltet über `wrangler`), dank `initOpenNextCloudflareForDev()`
in `next.config.ts` – kein separates `wrangler dev` nötig für die normale
Entwicklung. Die Simulation liegt unter `.wrangler/state` (gitignored).

`database/local.db` ist eine separate, reine Autoren-Datenbank für die
Beispieldaten (bequem mit `npm run db:studio` einsehbar) – sie wird nicht von
der App selbst gelesen, sondern nur benutzt, um `database/seed.sql` zu
erzeugen (siehe oben).

### Nützliche Skripte

| Befehl                              | Zweck                                                        |
| ------------------------------------ | ------------------------------------------------------------- |
| `npm run dev`                        | Entwicklungsserver (gegen lokale D1-Simulation)                |
| `npm run build`                      | Next.js Production-Build                                       |
| `npm run lint`                       | ESLint                                                          |
| `npm run db:generate`                | Neue Migration aus Schema-Änderungen erzeugen (Drizzle Kit)     |
| `npm run db:seed`                    | Beispieldaten in `database/local.db` neu erzeugen (löscht vorhandene!) |
| `npm run db:seed:sql`                | `database/local.db` → `database/seed.sql` exportieren           |
| `npm run db:studio`                  | Drizzle Studio – `database/local.db` im Browser ansehen         |
| `npm run preview`                    | Production-Build + lokale Vorschau als echter Cloudflare Worker (`wrangler dev`) |
| `npm run deploy`                     | Build + Deploy nach Cloudflare Workers                          |

## Deployment auf Cloudflare

Das Repository ist für **Cloudflare Workers Git-Integration** vorbereitet
(Workers & Pages → mit diesem GitHub-Repo verbinden → Cloudflare baut und
deployt bei jedem Push automatisch über `wrangler deploy`, siehe
`wrangler.jsonc`). Für die Datenbank muss einmalig eine echte D1-Instanz
angelegt werden:

1. **D1-Datenbank anlegen** (einmalig, lokal mit `wrangler login` oder im
   Cloudflare-Dashboard unter Workers & Pages → D1):
   ```bash
   npx wrangler d1 create strategy-db
   ```
   Die Ausgabe enthält eine `database_id` – diese in `wrangler.jsonc` bei
   `d1_databases[0].database_id` eintragen (ersetzt den Platzhalter
   `REPLACE_WITH_YOUR_D1_DATABASE_ID`) und committen.

2. **Schema auf die echte D1-Datenbank anwenden:**
   ```bash
   npm run d1:migrations:apply:remote
   ```

3. **Optional: Beispieldaten einspielen:**
   ```bash
   npm run d1:seed:remote
   ```

4. **Wichtig – Worker-Name beachten:** Falls Cloudflare beim allerersten
   Git-Deploy bereits selbständig einen Worker angelegt hat (über die
   Dashboard-UI, bevor `wrangler.jsonc` im Repo lag), muss `name` in
   `wrangler.jsonc` exakt zu diesem Namen passen – sonst legt der nächste
   Deploy einen zweiten, separaten Worker an statt den bestehenden zu
   aktualisieren.

Danach läuft jeder Push auf den Produktions-Branch automatisch durch
`npm run build` (Next.js) → `opennextjs-cloudflare build` → `wrangler deploy`.

### Warum kein Prisma?

Der erste Anlauf für dieses Tool nutzte Prisma + eine lokale SQLite-Datei.
Das funktioniert hervorragend für einen klassischen Node-Host, aber **nicht**
auf Cloudflare Workers: Workers haben kein persistentes Dateisystem, und
selbst mit dem Cloudflare-D1-Adapter von Prisma scheitert die Sache am
WASM-Query-Compiler, den Prisma zur Laufzeit dynamisch kompiliert –
Cloudflare Workers verbieten das aus Sicherheitsgründen generell
("Wasm code generation disallowed by embedder"). Drizzle ORM kommt ohne
eigene Kompilier-Engine aus (reines TypeScript, das SQL baut) und ist daher
der von Cloudflare selbst empfohlene Weg für D1.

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
„Finanzen"). Der komplette Roh-Upload bleibt als Audit-Trail unter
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

Definiert in `src/db/schema.ts` (Tabellen) und `src/db/relations.ts`
(Beziehungen für Drizzles Query-API). Ampel-Status und Fortschritt werden
nicht gespeichert, sondern aus den Daten abgeleitet (`src/lib/domain.ts`):
Fortschritt eines Key Results = Anteil des Wegs von Start- zu Zielwert;
Battle-Status = manuelles Override, sonst letztes Check-in, sonst aus dem
Key-Result-Fortschritt berechnet.

Schema-Änderungen: `src/db/schema.ts` anpassen → `npm run db:generate`
(erzeugt eine neue Datei in `migrations/`) → lokal testen
(`npx wrangler d1 migrations apply strategy-db --local`) → nach Merge auf die
echte D1-Datenbank anwenden (`npm run d1:migrations:apply:remote`).

## Bekannte Grenzen / mögliche nächste Schritte

- Kein Login – für den produktiven Einsatz außerhalb eines geschützten
  Netzwerks sollte z.B. Cloudflare Access vorgeschaltet werden.
- D1 unterstützt keine mehrschrittigen interaktiven Transaktionen; Schreib-
  Workflows mit mehreren Schritten (Check-in speichern, SAP-Import) laufen
  daher bewusst sequenziell statt in einer Transaktion. Für den
  Anwendungsfall (geringe Nebenläufigkeit, ein Nutzer pro Aktion) ist ein
  Abbruch mitten in der Sequenz ein seltenes, akzeptables Restrisiko.
- Der CSV-Importer deckt das gängige "eine Zeile = ein Wert"-Format ab;
  mehrzeilige SAP-Pivot-Exporte müssten vorher in dieses Format gebracht
  werden (z.B. per Excel-Power-Query).
