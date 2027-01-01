import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";

const databaseUrl = process.env.DATABASE_URL?.trim() ?? "";
const cache = globalThis;
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dataDir = process.env.LEARNING_DATA_DIR?.trim() || path.join(root, "data");
const dataFile = path.join(dataDir, "learning-state.json");

function emptyMemory() {
  return {
    events: [],
    nextId: 1,
    shared: { memories: [], boosts: [], gaps: [], aliases: [] },
  };
}

function loadFileMemory() {
  try {
    const parsed = JSON.parse(readFileSync(dataFile, "utf8"));
    if (!parsed || typeof parsed !== "object") return emptyMemory();
    return {
      events: Array.isArray(parsed.events) ? parsed.events : [],
      nextId: Number.isInteger(parsed.nextId) && parsed.nextId > 0 ? parsed.nextId : 1,
      shared: parsed.shared && Array.isArray(parsed.shared.memories)
        ? parsed.shared
        : { memories: [], boosts: [], gaps: [], aliases: [] },
    };
  } catch {
    return emptyMemory();
  }
}

function persistFileMemory(db) {
  if (cache.learningFileWritable === false) return;
  try {
    mkdirSync(dataDir, { recursive: true });
    const tmp = `${dataFile}.${process.pid}.tmp`;
    writeFileSync(tmp, JSON.stringify(db));
    renameSync(tmp, dataFile);
    cache.learningFileWritable = true;
  } catch {
    cache.learningFileWritable = false;
  }
}

function memory() {
  cache.learningMemory ??= loadFileMemory();
  return cache.learningMemory;
}

function memorySql(text, params) {
  const db = memory();
  const sql = text.replace(/\s+/g, " ").trim();
  if (sql.startsWith("insert into learning_events")) {
    const payload = typeof params[0] === "string" ? JSON.parse(params[0]) : params[0];
    db.events.unshift({ id: db.nextId, payload });
    db.nextId += 1;
    persistFileMemory(db);
    return [];
  }
  if (sql.startsWith("select payload from learning_events")) {
    const id = String(params[0] ?? "");
    const row = db.events.find((item) => item.payload?.episode?.id === id);
    return row ? [{ payload: row.payload }] : [];
  }
  if (sql.startsWith("select state from learning_shared")) {
    return [{ state: db.shared }];
  }
  if (sql.startsWith("insert into learning_shared")) {
    db.shared = typeof params[0] === "string" ? JSON.parse(params[0]) : params[0];
    persistFileMemory(db);
    return [];
  }
  if (sql.startsWith("delete from learning_events")) {
    const keep = Number(params[0] ?? 0);
    db.events = db.events.slice(0, keep);
    persistFileMemory(db);
    return [];
  }
  throw new Error("consulta de aprendizado não suportada");
}

export function storageMode() {
  if (databaseUrl !== "") return "postgres";
  if (cache.learningFileWritable === false) return "memory";
  return "file";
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
  return memorySql(text, params);
}
