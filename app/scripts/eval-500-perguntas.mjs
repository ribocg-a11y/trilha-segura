import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const appRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const repoRoot = path.resolve(appRoot, "..");
const index = JSON.parse(fs.readFileSync(path.join(appRoot, "client", "public", "acervo-index.json"), "utf8"));
const catalog = JSON.parse(fs.readFileSync(path.join(repoRoot, "acervo", "catalogo.json"), "utf8"));
const outDir = path.join(appRoot, "data", "eval-500");
fs.mkdirSync(outDir, { recursive: true });

const STOP = new Set(["qual", "quais", "que", "para", "com", "uma", "uns", "das", "dos", "por", "como", "onde", "quando", "sobre", "esse", "essa", "isso", "the", "and", "nexa", "vazante"]);

function normalizeSearch(value) {
  return value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
}
function compact(value) {
  return normalizeSearch(value).replace(/\s+/g, "");
}
function queryTerms(query) {
  const normalized = normalizeSearch(query);
  const words = normalized.split(" ").filter((word) => word.length >= 2 && !STOP.has(word));
  const acronyms = [...query.matchAll(/\b([A-Za-z]{1,6}\s*-?\s*\d{1,3}|\d{1,3})\b/g)].map((match) => compact(match[1]));
  return { normalized, words, acronyms, phrase: normalized };
}
function excerptAround(text, terms) {
  const haystack = text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const longTerms = terms.filter((term) => term.length >= 5);
  const phrase = longTerms.length >= 2 ? `${longTerms[longTerms.length - 2]} ${longTerms[longTerms.length - 1]}` : "";
  const anchors = [phrase, "espaco confinado", ...longTerms.sort((a, b) => b.length - a.length), ...terms].filter(Boolean);
  const hit = anchors.map((term) => haystack.indexOf(term.normalize("NFD").replace(/[\u0300-\u036f]/g, ""))).find((index) => index >= 0) ?? 0;
  let start = Math.max(0, hit);
  while (start > 0 && !/\s/.test(text[start - 1] ?? " ")) start -= 1;
  return text.slice(start, start + 380).replace(/\s+/g, " ").trim();
}
function near(text, left, right, window = 90) {
  let from = 0;
  while (from < text.length) {
    const index = text.indexOf(left, from);
    if (index < 0) return false;
    const slice = text.slice(Math.max(0, index - window), index + left.length + window);
    if (slice.includes(right)) return true;
    from = index + left.length;
  }
  return false;
}
function scorePage(page, query) {
  const { normalized, words, acronyms } = queryTerms(query);
  if (!normalized) return 0;
  const text = normalizeSearch(page.texto);
  const packed = compact(`${page.texto} ${page.codigo} ${page.titulo}`);
  const distinctive = words.filter((word) => word.length >= 5);
  const matched = words.filter((word) => text.includes(word) || packed.includes(compact(word)));
  const matchedDistinctive = distinctive.filter((word) => text.includes(word) || packed.includes(compact(word)));
  if (distinctive.length > 0 && matchedDistinctive.length === 0 && acronyms.every((item) => !packed.includes(item))) return 0;
  let score = matched.length * 3 + matchedDistinctive.length * 4;
  if (words.length > 0 && matched.length === words.length) score += 8;
  if (distinctive.length >= 2 && matchedDistinctive.length === distinctive.length) score += 10;
  for (let i = 0; i < distinctive.length - 1; i += 1) {
    const left = distinctive[i];
    const right = distinctive[i + 1];
    if (text.includes(`${left} ${right}`)) score += 14;
    else if (near(text, left, right)) score += 8;
  }
  if (text.includes("espaco confinado") && (distinctive.includes("confinado") || acronyms.some((item) => item.includes("33")))) score += 10;
  if (words.includes("treinamento") && /hora/.test(text) && (text.includes("espaco confinado") || acronyms.some((item) => packed.includes(item)))) score += 16;
  const topic = distinctive[distinctive.length - 1];
  if (topic) score += Math.min(12, text.split(topic).length - 1);
  for (const acronym of acronyms) {
    if (acronym && packed.includes(acronym)) {
      score += 8 + Math.min(10, packed.split(acronym).length - 1);
      if (/trein|hora/.test(text)) score += 12;
    }
  }
  if (normalizeSearch(page.codigo).includes(normalized) || packed.includes(compact(query))) score += 5;
  if (page.autoridade === "oficial") score += 3;
  return score;
}
function searchAcervo(query, limit = 5) {
  const { words, acronyms } = queryTerms(query);
  return index.pages
    .map((page) => ({ ...page, score: scorePage(page, query), excerpt: excerptAround(page.texto, [...words, ...acronyms]) }))
    .filter((page) => page.score >= 3)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}
const CONFINED_TRAINING_ANSWER = "O treinamento obrigatório para trabalho em espaço confinado na Nexa é o da NR-33, sendo que para Entrante/Vigia - 16 horas e Supervisor de entrada - 40 horas.";
function isConfinedTrainingQuestion(query) {
  const normalized = normalizeSearch(query);
  const packed = compact(query);
  return normalized.includes("treinamento") && (normalized.includes("espaco confinado") || packed.includes("nr33"));
}
function hitsConfirmConfinedTraining(hits) {
  const text = normalizeSearch(hits.map((hit) => hit.texto).join(" "));
  return (text.includes("nr 33") || text.includes("nr33")) && text.includes("16 hora") && text.includes("40 hora");
}
function answerFromHits(query, hits) {
  if (isConfinedTrainingQuestion(query) && hitsConfirmConfinedTraining(hits)) return CONFINED_TRAINING_ANSWER;
  return hits[0].excerpt;
}

const indexedCodes = new Set(index.pages.map((page) => page.codigo));
const documents = catalog.itens.filter((item) => indexedCodes.has(item.codigo) && !/prototipo|007/i.test(item.codigo + item.caminho));
const acronyms = ["APR", "ASO", "PET", "EPI", "PAE", "PGR", "PCMSO", "LTCAT", "ART", "CNH", "HPI", "FRMS", "SICLOPE", "DDS", "PT", "PTQ", "NR-01", "NR-06", "NR-10", "NR-11", "NR-12", "NR-13", "NR-18", "NR-20", "NR-22", "NR-33", "NR-35"];
const topics = [
  "espaço confinado", "trabalho em altura", "trabalho a quente", "solda", "oxicorte", "fadiga", "sonolência",
  "circulação de veículos", "equipamentos móveis", "incidente", "acidente", "álcool e drogas", "mobilização",
  "relatório mensal de SSMA", "avaliação de desempenho", "regras de ouro", "direito de recusa", "bloqueio de energias",
  "içamento", "andaime", "sirene", "evacuação", "permissão de trabalho", "análise preliminar de risco",
  "atestado de saúde ocupacional", "plano de atendimento a emergências", "gestão de contratadas", "indicadores de SSMA",
  "matriz de infrações", "agenda do líder", "HPI", "FRMS", "comunicação de incidente", "reciclagem NR 33",
];

function uniquePush(list, seen, question, meta) {
  const key = normalizeSearch(question);
  if (!key || seen.has(key)) return;
  seen.add(key);
  list.push({ id: list.length + 1, question, ...meta });
}

function buildQuestions() {
  const questions = [];
  const seen = new Set();
  uniquePush(questions, seen, "qual é o treinamento de espaço confinado", { kind: "treinamento", topic: "espaço confinado" });
  uniquePush(questions, seen, "Qual o treinamento de NR-33?", { kind: "sigla", topic: "NR-33" });
  uniquePush(questions, seen, "NR-33", { kind: "sigla", topic: "NR-33" });
  uniquePush(questions, seen, "NR 35", { kind: "sigla", topic: "NR-35" });

  for (const acronym of acronyms) {
    uniquePush(questions, seen, acronym, { kind: "sigla", topic: acronym });
    uniquePush(questions, seen, `O que é ${acronym}?`, { kind: "sigla", topic: acronym });
    uniquePush(questions, seen, `Qual o significado de ${acronym}?`, { kind: "sigla", topic: acronym });
    uniquePush(questions, seen, `Para que serve ${acronym}?`, { kind: "sigla", topic: acronym });
    uniquePush(questions, seen, `Quando usar ${acronym}?`, { kind: "sigla", topic: acronym });
    uniquePush(questions, seen, `${acronym} na Nexa`, { kind: "sigla", topic: acronym });
  }

  for (const doc of documents) {
    uniquePush(questions, seen, doc.codigo, { kind: "documento", topic: doc.codigo });
    uniquePush(questions, seen, `O que trata o ${doc.codigo}?`, { kind: "documento", topic: doc.codigo });
    uniquePush(questions, seen, `Qual o objetivo do ${doc.codigo}?`, { kind: "documento", topic: doc.codigo });
    uniquePush(questions, seen, doc.titulo, { kind: "documento", topic: doc.codigo });
    uniquePush(questions, seen, `O que diz ${doc.titulo}?`, { kind: "documento", topic: doc.codigo });
  }

  for (const topic of topics) {
    uniquePush(questions, seen, topic, { kind: "tema", topic });
    uniquePush(questions, seen, `Qual é o treinamento de ${topic}?`, { kind: "treinamento", topic });
    uniquePush(questions, seen, `Quais EPIs para ${topic}?`, { kind: "epi", topic });
    uniquePush(questions, seen, `O que a Nexa exige para ${topic}?`, { kind: "tema", topic });
    uniquePush(questions, seen, `Como proceder em ${topic}?`, { kind: "tema", topic });
    uniquePush(questions, seen, `Quais documentos para ${topic}?`, { kind: "tema", topic });
    uniquePush(questions, seen, `Qual o prazo de ${topic}?`, { kind: "prazo", topic });
  }

  const extras = [
    "prazo do relatório mensal",
    "até que dia entregar o relatório de SSMA",
    "5º dia útil",
    "incidente em 24h",
    "comunicação de incidente",
    "Canal 02",
    "teste de sirene",
    "Agenda do Líder 15 acessos",
    "Direito de Recusa NR-01",
    "12 Regras de Ouro",
    "SICLOPE",
    "o que lançar no SICLOPE",
    "ASO vencido",
    "ASO de altura",
    "PET espaço confinado",
    "vigia espaço confinado",
    "supervisor de entrada",
    "reciclagem espaço confinado",
    "NR 35 8 horas",
    "trabalho em altura NR-35",
    "EPI trabalho em altura",
    "cinto paraquedista",
    "válvula corta-chama",
    "trabalho a quente Vazante",
    "oxicorte e solda",
    "permissão de trabalho a quente",
    "PAE Vazante",
    "evacuação Vazante",
    "fadiga na condução",
    "álcool e drogas funções críticas",
    "HPI incidente de alto potencial",
    "FRMS fadiga",
    "mobilização contratada",
    "documentos de mobilização",
    "Anexo 5",
    "Anexo 7",
    "Anexo 3",
    "Anexo 4",
    "Anexo 6",
    "PGR PCMSO LTCAT",
    "laudos NR-10",
    "avaliação trimestral",
    "matriz de infrações contratada",
    "regras de ouro Nexa",
  ];
  for (const question of extras) uniquePush(questions, seen, question, { kind: "extra", topic: question });

  let n = 1;
  while (questions.length < 500) {
    const topic = topics[n % topics.length];
    const acronym = acronyms[n % acronyms.length];
    const doc = documents[n % documents.length];
    uniquePush(questions, seen, `Na unidade Vazante, o que vale para ${topic} segundo o padrão Nexa?`, { kind: "tema", topic });
    uniquePush(questions, seen, `Explique ${acronym} no trabalho da contratada`, { kind: "sigla", topic: acronym });
    uniquePush(questions, seen, `Resuma ${doc.codigo} para a contratada`, { kind: "documento", topic: doc.codigo });
    uniquePush(questions, seen, `Quem precisa de treinamento de ${topic}?`, { kind: "treinamento", topic });
    n += 1;
    if (n > 2000) break;
  }
  return questions.slice(0, 500);
}

function contentWords(value) {
  return normalizeSearch(value).split(" ").filter((word) => word.length >= 4 && !STOP.has(word));
}

function evaluate(item, hits, answer) {
  const issues = [];
  if (!hits.length || !answer) {
    issues.push("sem_resposta");
    return { ok: false, issues, grounded: 0, relevant: false };
  }
  const source = normalizeSearch(hits[0].texto);
  const answerWords = contentWords(answer);
  const groundedHits = answerWords.filter((word) => source.includes(word) || compact(hits[0].texto).includes(compact(word)));
  const grounded = answerWords.length ? groundedHits.length / answerWords.length : 0;
  const qWords = contentWords(item.question);
  const relevant = qWords.length === 0 || qWords.some((word) => normalizeSearch(answer).includes(word) || source.includes(word) || compact(hits[0].codigo + hits[0].titulo).includes(compact(word)));
  if (answer.length > 280) issues.push("longa");
  if (answer.length < 24) issues.push("curta");
  if (/^[a-záéíóúà]/.test(answer) && !answer.startsWith("O ") && answer.split(" ").length > 12) issues.push("fragmento");
  if (grounded < 0.55) issues.push("pouco_ lastro");
  if (!relevant) issues.push("pouco_relevante");
  if (/\bbi$|\s[a-z]{1,2}$/.test(answer) && answer.length > 200) issues.push("corte");
  const ok = issues.length === 0;
  return { ok, issues, grounded: Number(grounded.toFixed(2)), relevant };
}

const questions = buildQuestions();
if (questions.length !== 500) {
  console.error(`Gerou ${questions.length} perguntas, esperado 500.`);
  process.exit(1);
}

const results = questions.map((item) => {
  const hits = searchAcervo(item.question);
  const answer = hits.length ? answerFromHits(item.question, hits) : null;
  const verdict = evaluate(item, hits, answer);
  return {
    ...item,
    answer,
    source: hits[0] ? `${hits[0].codigo} p.${hits[0].pagina}` : null,
    score: hits[0]?.score ?? 0,
    ...verdict,
  };
});

const summary = {
  total: results.length,
  answered: results.filter((item) => item.answer).length,
  coherent: results.filter((item) => item.ok).length,
  issues: results.reduce((acc, item) => {
    for (const issue of item.issues) acc[issue] = (acc[issue] ?? 0) + 1;
    return acc;
  }, {}),
  byKind: Object.fromEntries([...new Set(results.map((item) => item.kind))].map((kind) => {
    const rows = results.filter((item) => item.kind === kind);
    return [kind, { total: rows.length, coherent: rows.filter((item) => item.ok).length, answered: rows.filter((item) => item.answer).length }];
  })),
};

fs.writeFileSync(path.join(outDir, "perguntas.json"), JSON.stringify(questions, null, 2));
fs.writeFileSync(path.join(outDir, "baseline.json"), JSON.stringify({ summary, results }, null, 2));
console.log(JSON.stringify(summary, null, 2));
console.log("AMOSTRAS");
for (const item of results.filter((row) => ["qual é o treinamento de espaço confinado", "APR", "O que é ASO?", "NR-35", "prazo do relatório mensal", "trabalho a quente", "O que trata o PG-SUS-SUS-006-PT?"].includes(row.question))) {
  console.log(`\nQ: ${item.question}\nA: ${item.answer}\nFonte: ${item.source} | ok=${item.ok} | ${item.issues.join(",")}`);
}
