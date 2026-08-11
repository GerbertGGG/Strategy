import { drizzle } from "drizzle-orm/d1";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import * as schema from "./schema";
import * as relations from "./relations";

// Datenbankzugriff läuft über Cloudflare D1 (SQLite-kompatible Edge-DB) statt
// einer lokalen Datei – notwendig, weil das Deployment auf Cloudflare Workers
// kein persistentes Dateisystem hat. `getCloudflareContext()` liefert die
// D1-Bindung `env.DB` (siehe wrangler.jsonc) sowohl im produktiven Worker als
// auch – dank `initOpenNextCloudflareForDev()` in next.config.ts – lokal
// unter `next dev` (dort gegen eine lokale Miniflare-Simulation).
//
// Drizzle statt Prisma: Prismas WASM-Query-Compiler lässt sich in der
// Cloudflare-Workers-Sandbox nicht zur Laufzeit kompilieren ("Wasm code
// generation disallowed by embedder"). Drizzle baut SQL rein in TypeScript,
// ohne eigene Engine, und läuft deshalb problemlos in Workers – das ist auch
// der von Cloudflare selbst empfohlene Weg für D1.
export async function getDb() {
  const { env } = await getCloudflareContext({ async: true });
  return drizzle(env.DB, { schema: { ...schema, ...relations } });
}

export type Db = Awaited<ReturnType<typeof getDb>>;
