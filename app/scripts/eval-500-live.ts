import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { answerFromHits, normalizeSearch, searchPages, type AcervoPage } from "../client/src/lib/acervo-search.ts";

const appRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const index = JSON.parse(fs.readFileSync(path.join(appRoot, "client", "public", "acervo-index.json"), "utf8")) as { pages: AcervoPage[] };
const outDir = path.join(appRoot, "data", "eval-500");
const questions = JSON.parse(fs.readFileSync(path.join(outDir, "perguntas.json"), "utf8")) as { id: number; question: string; kind: string; topic: string }[];

const STOP = new Set(["qual", "quais", "que", "para", "com", "uma", "uns", "das", "dos", "por", "como", "onde", "quando", "sobre", "esse", "essa", "isso", "nexa", "vazante"]);

function contentWords(value: string) {
  return normalizeSearch(value).split(" ").filter((word) => word.length >= 4 && !STOP.has(word));
}

function evaluate(question: string, answer: string | null, sourceText: string, sourceCode: string) {
  const issues: string[] = [];
  if (!answer) return { ok: false, issues: ["sem_resposta"], grounded: 0 };
  const source = normalizeSearch(sourceText);
  const answerWords = contentWords(answer);
  const groundedHits = answerWords.filter((word) => source.includes(word));
  const grounded = answerWords.length ? groundedHits.length / answerWords.length : 1;
  const qWords = contentWords(question);
  const acronym = question.match(/\b([A-Z]{2,8}|NR\s*-?\s*\d{1,2})\b/)?.[1];
  const relevant = qWords.length === 0
    || Boolean(acronym && normalizeSearch(answer).includes(normalizeSearch(acronym)))
    || qWords.some((word) => normalizeSearch(answer).includes(word) || source.includes(word) || normalizeSearch(sourceCode).includes(word));
  if (answer.length > 340) issues.push("longa");
  if (answer.length < 18) issues.push("curta");
  if (grounded < 0.5) issues.push("pouco_lastro");
  if (!relevant) issues.push("pouco_relevante");
  if (/^[a-záéíóúà]/.test(answer)) issues.push("fragmento");
  if (/elaborador|sigilo|páginas \d|paginas \d|cópia não|copia nao/i.test(answer)) issues.push("cabecalho");
  if (/PT é Permiss/i.test(answer) && /[A-Z]{2,}(?:-[A-Z0-9]+){2,}/.test(question)) issues.push("pt_indevido");
  if (/\bNR\s*-?\s*\d+/.test(question) && (answer.match(/\bNR\s*-?\s*\d+/gi) ?? []).length > 1) issues.push("lista_nr");
  if (/prazo/i.test(question) && !/(dia útil|dia util|24 horas|prazo máximo|prazo maximo|quartas|07h05|imediata|horas)/i.test(answer) && !/relatório|relatorio|desempenho/i.test(question)) issues.push("prazo_sem_tempo");
  if (/\bepis?\b/i.test(question) && /(altura|confinado|quente|solda|oxicorte|içamento|icamento)/i.test(question) && !/(capacete|luva|cinto|máscara|mascara|bota|botina|óculos|oculos)/i.test(answer)) issues.push("epi_sem_lista");
  return { ok: issues.length === 0, issues, grounded: Number(grounded.toFixed(2)) };
}

const results = questions.map((item) => {
  const hits = searchPages(index.pages, item.question);
  const built = hits.length ? answerFromHits(item.question, hits) : null;
  const answer = built?.answer ?? null;
  const verdict = evaluate(item.question, answer, hits.map((hit) => hit.texto).join(" "), hits[0]?.codigo ?? "");
  return {
    ...item,
    answer,
    source: hits[0] ? `${hits[0].codigo} p.${hits[0].pagina}` : null,
    ...verdict,
  };
});

const summary = {
  total: results.length,
  answered: results.filter((item) => item.answer).length,
  coherent: results.filter((item) => item.ok).length,
  issues: results.reduce<Record<string, number>>((acc, item) => {
    for (const issue of item.issues) acc[issue] = (acc[issue] ?? 0) + 1;
    return acc;
  }, {}),
  byKind: Object.fromEntries([...new Set(results.map((item) => item.kind))].map((kind) => {
    const rows = results.filter((item) => item.kind === kind);
    return [kind, { total: rows.length, coherent: rows.filter((item) => item.ok).length, answered: rows.filter((item) => item.answer).length }];
  })),
};

fs.writeFileSync(path.join(outDir, "depois.json"), JSON.stringify({ summary, results }, null, 2));
console.log(JSON.stringify(summary, null, 2));
const samples = [
  "qual é o treinamento de espaço confinado",
  "APR",
  "O que é ASO?",
  "NR-35",
  "Qual o prazo de relatório mensal de SSMA?",
  "trabalho a quente",
  "O que trata o PG-SUS-SUS-006-PT?",
  "Qual o significado de PAE?",
  "DDS",
  "Qual é o treinamento de trabalho em altura?",
  "PT",
  "NR-10",
  "O que trata o MC-SUS-SSO-002-PT?",
  "Quais EPIs para trabalho em altura?",
  "Qual o prazo de incidente?",
  "FRMS",
];
console.log("AMOSTRAS");
for (const question of samples) {
  const item = results.find((row) => row.question === question);
  if (!item) continue;
  console.log(`\nQ: ${item.question}\nA: ${item.answer}\nFonte: ${item.source} | ok=${item.ok} | ${item.issues.join(",")}`);
}
console.log("\nPIORES");
for (const item of results.filter((row) => !row.ok).slice(0, 12)) {
  console.log(`\nQ: ${item.question}\nA: ${item.answer}\nFonte: ${item.source} | ${item.issues.join(",")}`);
}
