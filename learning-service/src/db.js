import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PGlite } from "@electric-sql/pglite";
import pg from "pg";

const databaseUrl = process.env.DATABASE_URL?.trim() ?? "";
const published = (process.env.CURSOR_APP_ID?.trim() ?? "") !== "";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const migrationsDir = path.join(root, "migrations");
const cache = globalThis;

export function storageMode() {
  return databaseUrl !== "" ? "postgres" : "pglite";
}

export async function sql(text, params = []) {
  if (databaseUrl !== "") {
    cache.dbPool ??= new pg.Pool({
      connectionString: databaseUrl,
      max: 5,
      connectionTimeoutMillis: 5000,
    });
    return (await cache.dbPool.query(text, params)).rows;
  }
  const building =
    process.env.npm_lifecycle_event === "build" || process.env.NEXT_PHASE === "phase-production-build";
  if (published && !building) {
    throw new Error("DATABASE_URL is not set: declare the database in cursor-app.json and publish again");
  }
  cache.dbLocal ??= startLocal().catch((error) => {
    cache.dbLocal = undefined;
    throw error;
  });
  return (await (await cache.dbLocal).query(text, params)).rows;
}

async function startLocal() {
  const persist = !published && process.env.NODE_ENV !== "production";
  const db = new PGlite(persist ? path.join(root, ".pglite") : undefined);
  try {
    await db.exec("create table if not exists schema_migrations (name text primary key)");
    const done = new Set((await db.query("select name from schema_migrations")).rows.map((r) => r.name));
    const files = (await readdir(migrationsDir).catch(() => [])).filter((f) => f.endsWith(".sql")).sort();
    if (files.length === 0) {
      throw new Error("schema do aprendizado não encontrado");
    }
    for (const file of files.filter((f) => !done.has(f))) {
      const migration = await readFile(path.join(migrationsDir, file), "utf8");
      await db.transaction(async (tx) => {
        await tx.exec(migration);
        await tx.query("insert into schema_migrations (name) values ($1)", [file]);
      });
    }
    return db;
  } catch (error) {
    await db.close().catch(() => undefined);
    throw error;
  }
}
