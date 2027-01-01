import { readFileSync } from "node:fs";
import path from "node:path";

type Catalog = { itens?: { codigo?: string }[] };
type Index = { pages?: { codigo?: string; texto?: string }[] };

function normalize(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function loadCodes() {
  const file = path.resolve(process.cwd(), "client/public/acervo-catalog.json");
  const catalog = JSON.parse(readFileSync(file, "utf8")) as Catalog;
  const codes = (catalog.itens ?? [])
    .map((item) => item.codigo ?? "")
    .filter((code) => code && !code.includes(" "));
  return [...new Set(codes)].sort((a, b) => b.length - a.length);
}

function loadCorpus() {
  const file = path.resolve(process.cwd(), "client/public/acervo-index.json");
  const index = JSON.parse(readFileSync(file, "utf8")) as Index;
  const corpus = new Map<string, string>();
  for (const page of index.pages ?? []) {
    const code = page.codigo ?? "";
    if (!code || code.includes(" ")) continue;
    corpus.set(code, `${corpus.get(code) ?? ""} ${normalize(page.texto ?? "")}`.trim());
  }
  return corpus;
}

const codes = loadCodes();
const corpus = loadCorpus();
const blocked = ["MC-SUS-SSO-007-PT"];

export function matchKey(normalized: string) {
  let hash = 2166136261;
  for (let i = 0; i < normalized.length; i += 1) {
    hash ^= normalized.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(16).padStart(8, "0");
}

function sourceCode(source: string) {
  if (!source.trim()) return "";
  if (blocked.some((code) => source.includes(code))) return "";
  return codes.find((code) => source.includes(code)) ?? "";
}

export function sourceInAcervo(source: string) {
  return sourceCode(source) !== "";
}

export function answerInAcervo(answer: string, source: string) {
  const text = corpus.get(sourceCode(source)) ?? "";
  if (!text) return false;
  const words = normalize(answer).split(" ").filter((word) => word.length >= 4);
  if (words.length < 2) return false;
  const hit = words.filter((word) => text.includes(word)).length;
  return hit / words.length >= 0.6;
}

export function reinforcementAllowed(episode: { answer: string; source: string } | undefined) {
  return Boolean(episode && sourceInAcervo(episode.source) && answerInAcervo(episode.answer, episode.source));
}
