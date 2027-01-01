import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const catalog = JSON.parse(readFileSync(path.join(root, "acervo-codes.json"), "utf8"));
const codes = [...catalog.codes].sort((a, b) => b.length - a.length);
const blocked = new Set(catalog.blocked ?? []);

export const LIMITS = {
  memories: 200,
  boosts: 300,
  gaps: 80,
  aliases: 80,
  events: 2000,
  writesPerIp: 20,
  writesGlobal: 200,
  windowMs: 10 * 60 * 1000,
};

const hits = new Map();
let globalHits = [];

export function sourceInAcervo(source) {
  if (typeof source !== "string" || source.trim() === "") return false;
  if ([...blocked].some((code) => source.includes(code))) return false;
  return codes.some((code) => source.includes(code));
}

function prune(list, now) {
  return list.filter((stamp) => now - stamp < LIMITS.windowMs);
}

export function allowWrite(ip) {
  const now = Date.now();
  const key = ip || "unknown";
  const recent = prune(hits.get(key) ?? [], now);
  globalHits = prune(globalHits, now);
  if (recent.length >= LIMITS.writesPerIp || globalHits.length >= LIMITS.writesGlobal) {
    hits.set(key, recent);
    return false;
  }
  recent.push(now);
  globalHits.push(now);
  hits.set(key, recent);
  return true;
}

export function publicShared(state) {
  return {
    memories: (state.memories ?? []).map((item) => ({
      normalized: item.normalized,
      intent: item.intent,
      answer: item.answer,
      source: item.source,
      reward: item.reward,
      uses: item.uses,
      updatedAt: item.updatedAt,
    })),
    boosts: state.boosts ?? [],
    gaps: (state.gaps ?? []).map((item) => ({
      id: item.id,
      reason: item.reason,
      createdAt: item.createdAt,
    })),
    aliases: state.aliases ?? [],
  };
}
