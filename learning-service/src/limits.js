import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const catalog = JSON.parse(readFileSync(path.join(root, "acervo-codes.json"), "utf8"));
const corpus = JSON.parse(readFileSync(path.join(root, "acervo-text.json"), "utf8"));
const codes = [...catalog.codes].sort((a, b) => b.length - a.length);
const blocked = new Set(catalog.blocked ?? []);

export const LIMITS = {
  memories: 200,
  boosts: 300,
  gaps: 80,
  aliases: 80,
  events: 2000,
  writesPerIp: 20,
  windowMs: 10 * 60 * 1000,
  rateKeys: 4000,
};

const hits = new Map();

export function matchKey(normalized) {
  let hash = 2166136261;
  const text = String(normalized ?? "");
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(16).padStart(8, "0");
}

function normalize(value) {
  return String(value ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function sourceCode(source) {
  if (typeof source !== "string" || source.trim() === "") return "";
  if ([...blocked].some((code) => source.includes(code))) return "";
  return codes.find((code) => source.includes(code)) ?? "";
}

export function sourceInAcervo(source) {
  return sourceCode(source) !== "";
}

export function answerInAcervo(answer, source) {
  const code = sourceCode(source);
  const text = code ? corpus[code] ?? "" : "";
  if (!text) return false;
  const words = normalize(answer).split(" ").filter((word) => word.length >= 4);
  if (words.length < 2) return false;
  const hit = words.filter((word) => text.includes(word)).length;
  return hit / words.length >= 0.6;
}

function prune(list, now) {
  return list.filter((stamp) => now - stamp < LIMITS.windowMs);
}

export function allowWrite(ip) {
  const now = Date.now();
  const key = ip || "unknown";
  for (const [stored, stamps] of hits) {
    const recent = prune(stamps, now);
    if (recent.length === 0) hits.delete(stored);
    else hits.set(stored, recent);
  }
  if (!hits.has(key) && hits.size >= LIMITS.rateKeys) {
    const oldest = hits.keys().next().value;
    if (oldest) hits.delete(oldest);
  }
  const recent = hits.get(key) ?? [];
  if (recent.length >= LIMITS.writesPerIp) {
    hits.set(key, recent);
    return false;
  }
  recent.push(now);
  hits.set(key, recent);
  return true;
}

export function publicShared(state) {
  return {
    memories: (state.memories ?? []).map((item) => ({
      match: matchKey(item.normalized),
      intent: item.intent,
      answer: item.answer,
      source: item.source,
      reward: item.reward,
      uses: item.uses,
      updatedAt: item.updatedAt,
    })),
    boosts: (state.boosts ?? []).map((item) => ({
      match: matchKey(String(item.key ?? "").split("::")[0] ?? ""),
      source: item.source,
      reward: item.reward,
    })),
    gaps: (state.gaps ?? []).map((item) => ({
      id: item.id,
      reason: item.reason,
      createdAt: item.createdAt,
    })),
    aliases: [],
  };
}
