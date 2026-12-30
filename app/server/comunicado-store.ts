import { readFile } from "fs/promises";
import path from "path";
import { notInArray, sql } from "drizzle-orm";
import { comunicados } from "../drizzle/schema";
import { getDb } from "./db";

export type ComunicadoRecord = {
  id: string;
  publishedAt: string;
  date: string;
  kind: "texto" | "imagem";
  title?: string;
  text?: string;
  imagePath?: string;
  imageAlt?: string;
};

function catalogPath() {
  return path.resolve(import.meta.dirname, "../client/public/comunicados.json");
}

export async function ensureComunicadoTable() {
  const db = await getDb();
  if (!db) return;
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS comunicados (
      id VARCHAR(36) PRIMARY KEY,
      publishedAt TIMESTAMP NOT NULL,
      date CHAR(10) NOT NULL,
      kind VARCHAR(16) NOT NULL,
      title VARCHAR(255) NULL,
      text TEXT NULL,
      imagePath VARCHAR(255) NULL,
      imageAlt VARCHAR(255) NULL,
      createdAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      INDEX comunicados_date (date)
    )
  `);
}

export async function readComunicadoCatalog(): Promise<ComunicadoRecord[]> {
  try {
    const raw = JSON.parse(await readFile(catalogPath(), "utf8")) as { items?: ComunicadoRecord[] };
    return Array.isArray(raw.items) ? raw.items : [];
  } catch {
    return [];
  }
}

export async function syncComunicadosFromCatalog() {
  const db = await getDb();
  if (!db) return;
  await ensureComunicadoTable();
  const items = await readComunicadoCatalog();
  const ids = items.map((item) => item.id);
  if (ids.length === 0) {
    await db.delete(comunicados);
  } else {
    await db.delete(comunicados).where(notInArray(comunicados.id, ids));
  }
  for (const item of items) {
    await db.insert(comunicados).values({
      id: item.id,
      publishedAt: new Date(item.publishedAt),
      date: item.date,
      kind: item.kind,
      title: item.title ?? null,
      text: item.text ?? null,
      imagePath: item.imagePath ?? null,
      imageAlt: item.imageAlt ?? null,
    }).onDuplicateKeyUpdate({
      set: {
        publishedAt: new Date(item.publishedAt),
        date: item.date,
        kind: item.kind,
        title: item.title ?? null,
        text: item.text ?? null,
        imagePath: item.imagePath ?? null,
        imageAlt: item.imageAlt ?? null,
      },
    });
  }
}

export async function listComunicados(): Promise<ComunicadoRecord[]> {
  const db = await getDb();
  if (!db) return readComunicadoCatalog();
  await syncComunicadosFromCatalog();
  const rows = await db.select().from(comunicados);
  return rows
    .map((row) => ({
      id: row.id,
      publishedAt: row.publishedAt.toISOString(),
      date: row.date,
      kind: row.kind === "imagem" ? "imagem" as const : "texto" as const,
      title: row.title ?? undefined,
      text: row.text ?? undefined,
      imagePath: row.imagePath ?? undefined,
      imageAlt: row.imageAlt ?? undefined,
    }))
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}
