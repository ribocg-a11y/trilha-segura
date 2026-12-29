import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { normalizeSearch, type AcervoPage } from "../client/src/lib/acervo-search.ts";
import { runTrilhaAIFromPages } from "../client/src/lib/ai-runtime.ts";
import { applyFeedback, learningSnapshot, resetLearningForTests } from "../client/src/lib/learning-store.ts";

type Question = { id: number; question: string; kind: string; topic: string; expect?: string };
type Result = Question & {
  answer: string | null;
  source: string | null;
  ms: number;
  fromMemory: boolean;
  intent: string;
  ok: boolean;
  issues: string[];
  grounded: number;
};

const appRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const repoRoot = path.resolve(appRoot, "..");
const index = JSON.parse(fs.readFileSync(path.join(appRoot, "client", "public", "acervo-index.json"), "utf8")) as { pages: AcervoPage[] };
const catalog = JSON.parse(fs.readFileSync(path.join(repoRoot, "acervo", "catalogo.json"), "utf8")) as { itens: { codigo: string; titulo: string; caminho: string }[] };
const previous = JSON.parse(fs.readFileSync(path.join(appRoot, "data", "eval-500", "perguntas.json"), "utf8")) as Question[];
const outDir = path.join(appRoot, "data", "eval-1000");
fs.mkdirSync(outDir, { recursive: true });

const STOP = new Set(["qual", "quais", "que", "para", "com", "uma", "uns", "das", "dos", "por", "como", "onde", "quando", "sobre", "esse", "essa", "isso", "nexa", "vazante"]);
const GOLDEN: Record<string, string> = {
  "qual é o treinamento de espaço confinado": "O treinamento obrigatório para trabalho em espaço confinado na Nexa é o da NR-33, sendo que para Entrante/Vigia - 16 horas e Supervisor de entrada - 40 horas.",
  "Qual o treinamento obrigatório para trabalho em espaço confinado?": "O treinamento obrigatório para trabalho em espaço confinado na Nexa é o da NR-33, sendo que para Entrante/Vigia - 16 horas e Supervisor de entrada - 40 horas.",
  "Qual é o treinamento de trabalho em altura?": "O treinamento obrigatório para trabalho em altura na Nexa é o da NR-35, com 08 horas.",
  "Qual o prazo do relatório mensal?": "O relatório mensal de SSMA e suas evidências são entrega mensal até o 5º dia útil.",
  "prazo do relatório mensal": "O relatório mensal de SSMA e suas evidências são entrega mensal até o 5º dia útil.",
};

function uniquePush(list: Question[], seen: Set<string>, question: string, meta: Omit<Question, "id" | "question">) {
  const key = normalizeSearch(question);
  if (!key || seen.has(key)) return;
  seen.add(key);
  list.push({ id: list.length + 1, question, ...meta, expect: GOLDEN[question] });
}

function buildQuestions() {
  const questions: Question[] = [];
  const seen = new Set<string>();
  for (const item of previous) uniquePush(questions, seen, item.question, { kind: item.kind, topic: item.topic });

  const indexed = new Set(index.pages.map((page) => page.codigo));
  const documents = catalog.itens.filter((item) => indexed.has(item.codigo) && !/prototipo|007/i.test(`${item.codigo}${item.caminho}`));
  const acronyms = ["APR", "ASO", "PET", "EPI", "PAE", "PGR", "PCMSO", "LTCAT", "ART", "CNH", "HPI", "FRMS", "SICLOPE", "DDS", "PT", "PTQ", "NR-01", "NR-06", "NR-10", "NR-11", "NR-12", "NR-18", "NR-33", "NR-35"];
  const topics = [
    "espaço confinado", "trabalho em altura", "trabalho a quente", "solda", "oxicorte", "fadiga", "sonolência",
    "circulação de veículos", "equipamentos móveis", "incidente", "acidente", "álcool e drogas", "mobilização",
    "relatório mensal de SSMA", "avaliação de desempenho", "regras de ouro", "direito de recusa", "bloqueio de energias",
    "içamento", "andaime", "sirene", "evacuação", "permissão de trabalho", "análise preliminar de risco",
    "plano de atendimento a emergências", "gestão de contratadas", "HPI", "FRMS", "comunicação de incidente",
  ];

  uniquePush(questions, seen, "Qual o treinamento obrigatório para trabalho em espaço confinado?", { kind: "dourada", topic: "espaço confinado" });
  uniquePush(questions, seen, "Qual o prazo do relatório mensal?", { kind: "dourada", topic: "relatório mensal" });
  uniquePush(questions, seen, "prazo do relatório mensal", { kind: "dourada", topic: "relatório mensal" });
  uniquePush(questions, seen, "qual é o treinamento de espaço confinado", { kind: "dourada", topic: "espaço confinado" });
  uniquePush(questions, seen, "Qual é o treinamento de trabalho em altura?", { kind: "dourada", topic: "trabalho em altura" });

  for (const acronym of acronyms) {
    uniquePush(questions, seen, acronym.toLowerCase(), { kind: "sigla", topic: acronym });
    uniquePush(questions, seen, `me explica ${acronym}`, { kind: "sigla", topic: acronym });
    uniquePush(questions, seen, `${acronym} o que significa no campo`, { kind: "sigla", topic: acronym });
  }

  for (const doc of documents) {
    uniquePush(questions, seen, doc.codigo.replaceAll("-", " "), { kind: "documento", topic: doc.codigo });
    uniquePush(questions, seen, `preciso do ${doc.codigo}`, { kind: "documento", topic: doc.codigo });
    uniquePush(questions, seen, `para que serve ${doc.titulo}`, { kind: "documento", topic: doc.codigo });
  }

  for (const topic of topics) {
    uniquePush(questions, seen, `posso começar ${topic}?`, { kind: "campo", topic });
    uniquePush(questions, seen, `o que eu preciso para ${topic}`, { kind: "campo", topic });
    uniquePush(questions, seen, `cuidado com ${topic}`, { kind: "campo", topic });
    uniquePush(questions, seen, `${topic} na contratada`, { kind: "campo", topic });
    uniquePush(questions, seen, `me fala de ${topic}`, { kind: "campo", topic });
  }

  const field = [
    "posso começar o oxicorte agora?",
    "solda no campo o que olhar",
    "cinto paraquedista é obrigatório?",
    "quando toca a sirene em vazante",
    "relatorio mensal ate quando",
    "aso vencido pode trabalhar",
    "pet para espaço confinado",
    "vigia pode sair do espaço confinado?",
    "quem é o supervisor de entrada",
    "reciclagem de espaço confinado",
    "válvula corta chama no oxicorte",
    "corta fluxo solda",
    "bloqueio de energia antes da manutenção",
    "içamentos e carga suspensa",
    "andaime sem guarda corpo",
    "fadiga do motorista",
    "teste de bafômetro função crítica",
    "hpi o que é incidente de alto potencial",
    "documentos para mobilizar a contratada",
    "anexo 7 risco critico",
    "12 regras de ouro nexa",
    "direito de recusa posso parar?",
    "canal 02 emergência",
    "evacuação da unidade",
    "dds o que é",
    "apr o que é",
    "pt permissão de trabalho",
    "epi trabalho em altura",
    "epi espaço confinado",
    "epi solda",
    "prazo de comunicação de incidente",
    "incidente em 24 horas",
    "avaliação de desempenho até quando",
    "siclope o que lançar",
    "agenda do líder 15 acessos",
    "circulação de veículo leve",
    "equipamento móvel na mina",
    "álcool e drogas na nexa",
    "frms maturidade",
    "pae vazante o que fazer",
  ];
  for (const question of field) uniquePush(questions, seen, question, { kind: "campo", topic: question });

  const typos = [
    "treinmento espaço confinado",
    "espaco confinad treinamento",
    "trabalho em alturra",
    "relatorio mensal ssma",
    "sireni vazante",
    "oxicorte solda",
    "permissao de trabalho",
    "analise preliminar de risco",
    "atestado saude ocupacional",
    "plano atendimento emergencias",
  ];
  for (const question of typos) uniquePush(questions, seen, question, { kind: "grafia", topic: question });

  const paraphrases = [
    "qual treinamento preciso para entrar em espaço confinado",
    "horas de treinamento nr 33 entrante vigia supervisor",
    "treinamento nr35 altura quantas horas",
    "entrega do relatório de ssma é no quinto dia útil?",
    "o relatório mensal vence quando",
    "posso recusar atividade insegura",
    "quais epis usar em altura",
    "quais epis usar em espaço confinado",
    "o que o pgu 015 fala de trabalho a quente",
    "o que o anexo 7 exige",
  ];
  for (const question of paraphrases) uniquePush(questions, seen, question, { kind: "parafrase", topic: question });

  let n = 1;
  while (questions.length < 1000) {
    const topic = topics[n % topics.length];
    const acronym = acronyms[n % acronyms.length];
    const doc = documents[n % documents.length];
    uniquePush(questions, seen, `Na frente de serviço, o que vale para ${topic}?`, { kind: "tema", topic });
    uniquePush(questions, seen, `Explique ${acronym} para o colaborador da contratada`, { kind: "sigla", topic: acronym });
    uniquePush(questions, seen, `Resuma ${doc.codigo} em uma frase`, { kind: "documento", topic: doc.codigo });
    uniquePush(questions, seen, `Quem precisa cumprir ${topic}?`, { kind: "tema", topic });
    uniquePush(questions, seen, `Qual documento trata de ${topic}?`, { kind: "tema", topic });
    uniquePush(questions, seen, `Antes de iniciar ${topic}, o que conferir?`, { kind: "campo", topic });
    uniquePush(questions, seen, `Qual cuidado principal em ${topic} na Vazante?`, { kind: "campo", topic });
    uniquePush(questions, seen, `${doc.codigo} revisão vigente`, { kind: "documento", topic: doc.codigo });
    uniquePush(questions, seen, `Quando a contratada usa ${acronym}?`, { kind: "sigla", topic: acronym });
      uniquePush(questions, seen, `O líder precisa saber o que sobre ${topic}?`, { kind: "tema", topic });
    uniquePush(questions, seen, `Na Vazante, como a contratada trata ${topic}?`, { kind: "campo", topic });
    uniquePush(questions, seen, `Qual orientação oficial existe para ${topic}?`, { kind: "tema", topic });
    n += 1;
    if (n > 4000) break;
  }
  return questions.slice(0, 1000);
}

function contentWords(value: string) {
  return normalizeSearch(value).split(" ").filter((word) => word.length >= 4 && !STOP.has(word));
}

function evaluate(question: string, answer: string | null, sourceText: string, sourceCode: string, expect?: string) {
  const issues: string[] = [];
  if (!answer) return { ok: false, issues: ["sem_resposta"], grounded: 0 };
  const source = normalizeSearch(sourceText);
  const answerWords = contentWords(answer);
  const groundedHits = answerWords.filter((word) => source.includes(word));
  const grounded = answerWords.length ? groundedHits.length / answerWords.length : 1;
  const qWords = contentWords(question);
  const acronym = question.match(/\b([A-Z]{2,8}|NR\s*-?\s*\d{1,2})\b/)?.[1];
  const documentCode = question.match(/[A-Z]{2,4}(?:-[A-Z0-9]{1,4}){2,}/)?.[0];
  const relevant = qWords.length === 0
    || Boolean(acronym && normalizeSearch(answer).includes(normalizeSearch(acronym)))
    || Boolean(documentCode && normalizeSearch(sourceCode).includes(normalizeSearch(documentCode)))
    || qWords.some((word) => normalizeSearch(answer).includes(word) || source.includes(word) || normalizeSearch(sourceCode).includes(word));
  if (expect && answer !== expect) issues.push("dourada_errada");
  if (answer.length > 340) issues.push("longa");
  if (answer.length < 18) issues.push("curta");
  if (grounded < 0.5) issues.push("pouco_lastro");
  if (!relevant) issues.push("pouco_relevante");
  if (/^[a-záéíóúà]/.test(answer)) issues.push("fragmento");
  if (/elaborador|sigilo|páginas \d|paginas \d|cópia não|copia nao/i.test(answer)) issues.push("cabecalho");
  if (/PT é Permiss/i.test(answer) && /[A-Z]{2,}(?:-[A-Z0-9]+){2,}/.test(question)) issues.push("pt_indevido");
  if (/\bNR\s*-?\s*\d+/.test(question) && (answer.match(/\bNR\s*-?\s*\d+/gi) ?? []).length > 1) issues.push("lista_nr");
  if (/prazo/i.test(question) && /(relatório|relatorio|incidente|sirene|desempenho|aso)/i.test(question) && !/(dia útil|dia util|24 horas|prazo máximo|prazo maximo|quartas|07h05|imediata|horas|em dia)/i.test(answer)) issues.push("prazo_sem_tempo");
  if (/\bepis?\b/i.test(question) && /(altura|confinado|quente|solda|oxicorte|içamento|icamento)/i.test(question) && !/(capacete|luva|cinto|máscara|mascara|bota|botina|óculos|oculos)/i.test(answer)) issues.push("epi_sem_lista");
  if (/mc-sus-sso-007|gestão de consequências|gestao de consequencias/i.test(`${answer} ${sourceCode}`)) issues.push("fonte_proibida");
  if (/\b(?:\+55\s*)?(?:\(?\d{2}\)?\s*)?\d{4,5}[-\s]?\d{4}\b/.test(answer) && !/\d{4,5}[-\s]?\d{4}/.test(sourceText)) issues.push("telefone_inventado");
  return { ok: issues.length === 0, issues, grounded: Number(grounded.toFixed(2)) };
}

function percentile(values: number[], p: number) {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.min(sorted.length - 1, Math.floor((p / 100) * sorted.length))];
}

function summarize(results: Result[], extra: Record<string, unknown> = {}) {
  const times = results.map((item) => item.ms);
  return {
    total: results.length,
    answered: results.filter((item) => item.answer).length,
    coherent: results.filter((item) => item.ok).length,
    memoryHits: results.filter((item) => item.fromMemory).length,
    avgMs: Number((times.reduce((total, item) => total + item, 0) / times.length).toFixed(2)),
    p50Ms: Number(percentile(times, 50).toFixed(2)),
    p95Ms: Number(percentile(times, 95).toFixed(2)),
    maxMs: Number(Math.max(...times).toFixed(2)),
    issues: results.reduce<Record<string, number>>((acc, item) => {
      for (const issue of item.issues) acc[issue] = (acc[issue] ?? 0) + 1;
      return acc;
    }, {}),
    byKind: Object.fromEntries([...new Set(results.map((item) => item.kind))].map((kind) => {
      const rows = results.filter((item) => item.kind === kind);
      return [kind, { total: rows.length, coherent: rows.filter((item) => item.ok).length, answered: rows.filter((item) => item.answer).length }];
    })),
    ...extra,
  };
}

function runPass(questions: Question[]) {
  return questions.map((item) => {
    const started = performance.now();
    const found = runTrilhaAIFromPages(item.question, index.pages);
    const ms = performance.now() - started;
    const answer = found.answer?.answer ?? null;
    const sourceText = found.hits.map((hit) => hit.texto).join(" ") || answer || "";
    const sourceCode = found.hits[0]?.codigo ?? found.answer?.source.title ?? "";
    const verdict = evaluate(item.question, answer, sourceText, sourceCode, item.expect);
    return {
      ...item,
      answer,
      source: found.hits[0] ? `${found.hits[0].codigo} p.${found.hits[0].pagina}` : found.answer?.source.title ?? null,
      ms: Number(ms.toFixed(2)),
      fromMemory: found.fromMemory,
      intent: found.intent,
      episodeId: found.episodeId,
      ...verdict,
    };
  });
}

const questions = buildQuestions();
if (questions.length !== 1000) {
  console.error(`Gerou ${questions.length} perguntas, esperado 1000.`);
  process.exit(1);
}
fs.writeFileSync(path.join(outDir, "perguntas.json"), JSON.stringify(questions, null, 2));

resetLearningForTests();
const cold = runPass(questions);
const coldSummary = summarize(cold, { fase: "frio" });

for (const item of cold) {
  if (!item.episodeId) continue;
  applyFeedback(item.episodeId, item.ok ? "sim" : "nao");
}

const learned = runPass(questions);
const learnedSummary = summarize(learned, { fase: "depois_do_aprendizado" });

const improved = learned.filter((item, index) => item.ok && !cold[index].ok).length;
const worsened = learned.filter((item, index) => !item.ok && cold[index].ok).length;
const sameAnswer = learned.filter((item, index) => item.answer === cold[index].answer).length;
const snapshot = learningSnapshot();

const nonsense = ["xyzzy plugh foobar qwerty", "asdf qwer zxcv", "blablabla teste 12345"];
const nonsenseResults = nonsense.map((question) => {
  const started = performance.now();
  const found = runTrilhaAIFromPages(question, index.pages);
  return { question, answered: Boolean(found.answer), ms: Number((performance.now() - started).toFixed(2)), answer: found.answer?.answer ?? null };
});

const golden = Object.entries(GOLDEN).map(([question, expect]) => {
  const found = learned.find((item) => item.question === question) ?? cold.find((item) => item.question === question);
  return { question, ok: found?.answer === expect, answer: found?.answer ?? null };
});

const report = {
  cold: coldSummary,
  learned: learnedSummary,
  learning: {
    improved,
    worsened,
    sameAnswer,
    usefulMemories: snapshot.useful,
    gaps: snapshot.gaps.length,
    episodes: snapshot.episodes,
    memories: snapshot.memories,
  },
  golden,
  nonsense: nonsenseResults,
  intelligence: {
    coherentRate: Number((learnedSummary.coherent / 1000).toFixed(3)),
    answeredRate: Number((learnedSummary.answered / 1000).toFixed(3)),
    goldenOk: golden.filter((item) => item.ok).length,
    nonsenseBlocked: nonsenseResults.filter((item) => !item.answered).length,
  },
};

fs.writeFileSync(path.join(outDir, "baseline.json"), JSON.stringify({ summary: coldSummary, results: cold }, null, 2));
fs.writeFileSync(path.join(outDir, "depois.json"), JSON.stringify({ summary: learnedSummary, results: learned }, null, 2));
fs.writeFileSync(path.join(outDir, "resumo.json"), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
console.log("PIORES FRIOS");
for (const item of cold.filter((row) => !row.ok).slice(0, 15)) {
  console.log(`\nQ: ${item.question}\nA: ${item.answer}\nFonte: ${item.source} | ${item.issues.join(",")} | ${item.ms}ms`);
}
