import pg from "pg";

const databaseUrl = process.env.DATABASE_URL?.trim() ?? "";
const cache = globalThis;

function memory() {
  cache.learningMemory ??= {
    events: [],
    nextId: 1,
    shared: { memories: [], boosts: [], gaps: [], aliases: [] },
  };
  return cache.learningMemory;
}

function memorySql(text, params) {
  const db = memory();
  const sql = text.replace(/\s+/g, " ").trim();
  if (sql.startsWith("insert into learning_events")) {
    const payload = typeof params[0] === "string" ? JSON.parse(params[0]) : params[0];
    db.events.unshift({ id: db.nextId, payload });
    db.nextId += 1;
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
    return [];
  }
  if (sql.startsWith("delete from learning_events")) {
    const keep = Number(params[0] ?? 0);
    db.events = db.events.slice(0, keep);
    return [];
  }
  throw new Error("consulta de aprendizado não suportada");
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
