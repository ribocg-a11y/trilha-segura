import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const HEADERS = ["match", "answer", "source", "reward", "uses", "time"];
const BLOCKED = ["MC-SUS-SSO-007-PT"];
const MAX_ROWS = 400;
const appRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function normalize(value) {
  return String(value ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function matchKey(normalized) {
  let hash = 2166136261;
  const text = String(normalized ?? "");
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(16).padStart(8, "0");
}

function loadCorpus() {
  const catalog = JSON.parse(readFileSync(path.join(appRoot, "client/public/acervo-catalog.json"), "utf8"));
  const index = JSON.parse(readFileSync(path.join(appRoot, "client/public/acervo-index.json"), "utf8"));
  const codes = [...new Set((catalog.itens ?? []).map((item) => item.codigo ?? "").filter((code) => code && !code.includes(" ")))]
    .sort((a, b) => b.length - a.length);
  const texts = new Map();
  for (const page of index.pages ?? []) {
    const code = page.codigo ?? "";
    if (!code || code.includes(" ")) continue;
    texts.set(code, `${texts.get(code) ?? ""} ${normalize(page.texto ?? "")}`.trim());
  }
  return { codes, texts };
}

const corpus = loadCorpus();

function sourceCode(source) {
  if (typeof source !== "string" || source.trim() === "") return "";
  if (BLOCKED.some((code) => source.includes(code))) return "";
  return corpus.codes.find((code) => source.includes(code)) ?? "";
}

export function reinforcementAllowed(answer, source) {
  const text = corpus.texts.get(sourceCode(source)) ?? "";
  if (!text) return false;
  const words = normalize(answer).split(" ").filter((word) => word.length >= 4);
  if (words.length < 2) return false;
  const hit = words.filter((word) => text.includes(word)).length;
  return hit / words.length >= 0.6;
}

function csvEscape(value) {
  const text = String(value ?? "");
  if (/[",\n]/.test(text)) return `"${text.replace(/"/g, '""')}"`;
  return text;
}

export function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = "";
  let quoted = false;
  const source = String(text ?? "").replace(/^\uFEFF/, "");
  for (let i = 0; i < source.length; i += 1) {
    const char = source[i];
    if (quoted) {
      if (char === '"' && source[i + 1] === '"') {
        cell += '"';
        i += 1;
      } else if (char === '"') {
        quoted = false;
      } else {
        cell += char;
      }
      continue;
    }
    if (char === '"') quoted = true;
    else if (char === ",") {
      row.push(cell);
      cell = "";
    } else if (char === "\n") {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else if (char !== "\r") {
      cell += char;
    }
  }
  if (cell || row.length) {
    row.push(cell);
    rows.push(row);
  }
  return rows.filter((item) => item.some((value) => String(value).trim() !== ""));
}

export function rowsToShared(rows) {
  if (!rows.length) {
    return emptyShared();
  }
  const header = rows[0].map((item) => String(item).trim());
  if (HEADERS.some((name, index) => header[index] !== name) || header.length !== HEADERS.length) {
    throw new Error("A planilha deve ter só as colunas match, answer, source, reward, uses, time.");
  }
  const memories = [];
  for (const row of rows.slice(1)) {
    const match = String(row[0] ?? "").trim();
    const answer = String(row[1] ?? "").trim();
    const source = String(row[2] ?? "").trim();
    if (!match || !answer || !source) continue;
    memories.push({
      match,
      answer,
      source,
      reward: Number(row[3] ?? 0),
      uses: Number(row[4] ?? 0),
      updatedAt: String(row[5] ?? ""),
    });
  }
  return summarize(memories);
}

function emptyShared() {
  return { memories: [], boosts: [], gaps: [], aliases: [], useful: 0, feedbacks: 0 };
}

function summarize(memories) {
  return {
    memories,
    boosts: memories.map((item) => ({ match: item.match, source: item.source, reward: item.reward })),
    gaps: [],
    aliases: [],
    useful: memories.filter((item) => item.reward > 0).length,
    feedbacks: memories.reduce((total, item) => total + item.uses, 0),
  };
}

export function sharedToCsv(shared) {
  const lines = [HEADERS.join(",")];
  for (const item of shared.memories ?? []) {
    lines.push([item.match, item.answer, item.source, item.reward, item.uses, item.updatedAt].map(csvEscape).join(","));
  }
  return `${lines.join("\n")}\n`;
}

export function readSheetFile(file) {
  try {
    return rowsToShared(parseCsv(readFileSync(file, "utf8")));
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === "ENOENT") return emptyShared();
    throw error;
  }
}

export function writeSheetFile(file, shared) {
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, sharedToCsv(shared), "utf8");
}

export function applySim(shared, input) {
  if (input?.value && input.value !== "sim") {
    const error = new Error("Só o Sim entra na planilha.");
    error.status = 400;
    throw error;
  }
  const match = String(input?.match ?? "").trim().toLowerCase();
  const answer = String(input?.answer ?? "").trim();
  const source = String(input?.source ?? "").trim();
  if (!/^[0-9a-f]{8}$/.test(match) || !answer || !source || !reinforcementAllowed(answer, source)) {
    const error = new Error("Reforço recusado: a resposta precisa vir do acervo.");
    error.status = 400;
    throw error;
  }
  const now = new Date().toISOString();
  const memories = [...(shared.memories ?? [])];
  const existing = memories.find((item) => item.match === match && item.answer === answer);
  if (existing) {
    existing.reward += 2;
    existing.uses += 1;
    existing.source = source;
    existing.updatedAt = now;
  } else {
    if (memories.length >= MAX_ROWS) {
      const error = new Error("A planilha de reforço está cheia.");
      error.status = 400;
      throw error;
    }
    memories.unshift({ match, answer, source, reward: 2, uses: 1, updatedAt: now });
  }
  return summarize(memories);
}

export function publicRow(shared) {
  return (shared.memories ?? []).map((item) => ({
    match: item.match,
    answer: item.answer,
    source: item.source,
    reward: item.reward,
    uses: item.uses,
    time: item.updatedAt,
  }));
}
