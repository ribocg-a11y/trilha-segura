import { assetUrl } from "./asset-url";
import type { BuiltAnswer } from "./clarify";

export type AcervoPage = {
  id: string;
  codigo: string;
  titulo: string;
  revisao: string;
  arquivo: string;
  pagina: number;
  autoridade: string;
  texto: string;
};

export type AcervoHit = AcervoPage & { score: number; excerpt: string };

type AcervoIndex = { pages: AcervoPage[] };

const STOP = new Set(["qual", "quais", "que", "para", "com", "uma", "uns", "das", "dos", "por", "como", "onde", "quando", "sobre", "esse", "essa", "isso", "the", "and", "nexa", "vazante"]);
const ACRONYM_NOISE = new Set(["DE", "EM", "NA", "DA", "DO", "OS", "OU", "NO", "AO", "AS", "UM", "SE"]);
const CODE_TOKENS = new Set(["PT", "SUS", "SSO", "HSM", "SST", "EXP", "EMB", "SUP", "VZ", "PG", "PGU", "PD", "MC", "MU", "DD"]);

const TOPIC_DOCS: { keys: string[]; codes: string[] }[] = [
  { keys: ["quente", "solda", "oxicorte"], codes: ["PGU-VZ-HSM-SST-015-PT"] },
  { keys: ["altura", "andaime"], codes: ["ANEXO-7"] },
  { keys: ["confinado"], codes: ["ANEXO-7"] },
  { keys: ["icamento", "carga", "rigging"], codes: ["ANEXO-7"] },
  { keys: ["bloqueio", "energia"], codes: ["ANEXO-7"] },
  { keys: ["bi de fadiga", "bi fadiga", "apresentacao de fadiga"], codes: ["BI-FADIGA"] },
  { keys: ["fadiga", "sonolencia", "frms", "prontos", "prontidao", "sono"], codes: ["PGU-VZ-HSM-SST-034-PT", "PG-SUS-SSO-128-PT", "PD-SUS-SSO-026-PT", "ANEXO-1-PG-SUS-SSO-128-PT", "ANEXO-III-PRONTIDAO", "ANEXO-IV-PRONTOS", "BI-FADIGA"] },
  { keys: ["circulacao", "veiculo", "equipamentos", "equipamento movel", "equipamentos moveis"], codes: ["PGU-VZ-HSM-SST-002-PT", "PG-SUS-SSO-093-PT"] },
  { keys: ["incidente", "acidente", "dialogo de seguranca"], codes: ["PG-SUS-SUS-009-PT", "PGU-VZ-HSM-SST-027-PT", "DD-GES-GOM-027-PT", "MC-SUS-SSO-002-PT", "GUIA-RAPIDO-VAZANTE"] },
  { keys: ["hpi"], codes: ["PG-SUS-SSO-143-PT"] },
  { keys: ["alcool", "drogas"], codes: ["PG-SUS-SSO-159-PT"] },
  { keys: ["mobilizacao"], codes: ["PG-SUS-SUS-006-PT", "ANEXO-5"] },
  { keys: ["relatorio"], codes: ["GUIA-RAPIDO-VAZANTE", "GUIA-BOLSO-SSMA"] },
  { keys: ["desempenho"], codes: ["ANEXO-3", "PGU-VZ-HSM-SST-033-PT"] },
  { keys: ["sirene", "evacuacao", "emergencia", "pae", "atendimento a emergencia"], codes: ["MU-VZ-HSM-SST-001-PT", "GUIA-BOLSO-SSMA"] },
  { keys: ["infracao", "infracoes"], codes: ["ANEXO-4"] },
  { keys: ["regras de ouro", "regra de ouro"], codes: ["PG-SUS-SSO-053-PT", "GUIA-BOLSO-SSMA", "GUIA-RAPIDO-VAZANTE"] },
  { keys: ["direito de recusa", "fale facil", "quase acidente", "recusar"], codes: ["PG-SUS-SSO-114-PT", "GUIA-BOLSO-SSMA", "GUIA-RAPIDO-VAZANTE"] },
  { keys: ["permissao de trabalho", "analise preliminar"], codes: ["GUIA-BOLSO-SSMA", "ANEXO-7"] },
  { keys: ["petar", "ast"], codes: ["GUIA-BOLSO-SSMA", "PD-SUS-SSO-027-PT", "PG-EXP-EMB-004-PT"] },
  { keys: ["avaliacao de risco", "matriz de risco"], codes: ["DD-SUS-SSO-036-PT", "DD-VZ-HSM-SST-017-PT"] },
  { keys: ["pilula", "informe da unidade", "comunicado pilula"], codes: ["COMUNICADO-PILULA"] },
  { keys: ["el nino", "previsao do tempo"], codes: ["COMUNICADO-EL-NINO"] },
  { keys: ["foto da apr", "apr foto", "frente e verso"], codes: ["DD-VZ-HSM-SST-133-PT"] },
  { keys: ["planilha de vazante", "planilha vazante"], codes: ["DD-VZ-HSM-SST-017-PT"] },
];

let cache: AcervoIndex | null = null;
let corpusTokens: Set<string> | null = null;
const pageCache = new WeakMap<AcervoPage, { text: string; packed: string; codigo: string; titulo: string }>();

function cachedPage(page: AcervoPage) {
  const hit = pageCache.get(page);
  if (hit) return hit;
  const next = {
    text: normalizeSearch(page.texto),
    packed: compact(`${page.texto} ${page.codigo} ${page.titulo}`),
    codigo: normalizeSearch(page.codigo),
    titulo: normalizeSearch(page.titulo),
  };
  pageCache.set(page, next);
  return next;
}

function tokensOf(pages: AcervoPage[]) {
  if (corpusTokens) return corpusTokens;
  corpusTokens = new Set(pages.flatMap((page) => `${cachedPage(page).text} ${cachedPage(page).codigo} ${cachedPage(page).titulo}`.split(" ")));
  return corpusTokens;
}

export function normalizeSearch(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function compact(value: string) {
  return normalizeSearch(value).replace(/\s+/g, "");
}

function documentCode(query: string) {
  const upper = query.toUpperCase();
  const anexo = upper.match(/\bANEXO\s*-?\s*(\d+)(?:\s*-?\s*SHAREPOINT)?\b/);
  if (anexo) return compact(anexo[0].includes("SHAREPOINT") ? `ANEXO-${anexo[1]}-SHAREPOINT` : `ANEXO-${anexo[1]}`);
  const named = upper.match(/\b((?:GUIA|TRILHA)-[A-Z0-9-]+)\b/);
  if (named) return compact(named[1]);
  const match = upper.match(/[A-Z]{2,4}(?:\s*-\s*[A-Z0-9]{1,4}){2,}(?:\s*-\s*PT)?/);
  if (match) return compact(match[0]);
  const spaced = upper.match(/\b((?:PGU|PG|PD|MC|MU|DD)(?:\s+[A-Z0-9]{1,4}){2,}\s+PT)\b/);
  return spaced ? compact(spaced[1]) : "";
}

function editDistanceAtMost1(left: string, right: string) {
  if (left === right) return true;
  if (Math.abs(left.length - right.length) > 1) return false;
  let i = 0;
  let j = 0;
  let edits = 0;
  while (i < left.length && j < right.length) {
    if (left[i] === right[j]) {
      i += 1;
      j += 1;
      continue;
    }
    edits += 1;
    if (edits > 1) return false;
    if (left.length > right.length) i += 1;
    else if (right.length > left.length) j += 1;
    else {
      i += 1;
      j += 1;
    }
  }
  if (i < left.length || j < right.length) edits += 1;
  return edits <= 1;
}

const COMMON_WORDS = new Set([
  "filme", "melhor", "sabe", "voce", "horario", "onibus", "receita", "bolo", "cenoura", "dolar",
  "tempo", "jogo", "ontem", "hoje", "lisboa", "patos", "minas", "firme", "sabe", "melhor",
  "filme", "cinema", "musica", "futebol", "noticia", "previsao", "cotacao",
]);
const FIELD_TOKENS = new Set([
  "risco", "solda", "altura", "fadiga", "sirene", "recusa", "bloqueio", "icamento", "andaime",
  "confinado", "quente", "oxicorte", "mobilizacao", "incidente", "acidente", "emergencia",
]);

export function correctQuery(query: string, pages: AcervoPage[]) {
  const vocab = tokensOf(pages);
  return query.replace(/[A-Za-zÀ-ÿ]{5,}/g, (word) => {
    const normalized = normalizeSearch(word);
    if (!normalized || vocab.has(normalized) || STOP.has(normalized) || COMMON_WORDS.has(normalized)) return word;
    const minLength = normalized.length >= 6 ? 6 : 5;
    const candidates = [...vocab].filter((token) => token.length >= minLength && editDistanceAtMost1(normalized, token));
    if (candidates.length !== 1) return word;
    if (normalized.length < 6 && !FIELD_TOKENS.has(candidates[0])) return word;
    return candidates[0];
  });
}

export function stripFillers(query: string) {
  const cleaned = query
    .replace(/\bem outras palavras\b[:,]?\s*/gi, "")
    .replace(/\bo que a nexa pede\b/gi, "")
    .replace(/\bna frente de servi[cç]o\b[:,]?\s*/gi, "")
    .replace(/\bo l[ií]der precisa saber:?\s*/gi, "")
    .replace(/\s+/g, " ")
    .trim();
  return cleaned || query;
}

function sameCode(pageCode: string, code: string) {
  const left = compact(pageCode);
  const right = compact(code);
  return Boolean(right) && (left === right || left.includes(right) || right.includes(left));
}

function documentFromTitle(query: string, pages: AcervoPage[]) {
  const cleaned = normalizeSearch(query)
    .replace(/\b(o que diz|o que trata o|o que trata|qual o objetivo do|qual o objetivo|resuma|para a contratada)\b/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (cleaned.split(" ").filter(Boolean).length < 2) return "";
  const titles = [...new Map(pages.map((page) => [page.codigo, page.titulo])).entries()];
  const hit = titles.find(([, titulo]) => {
    const normalizedTitle = normalizeSearch(titulo);
    return normalizedTitle.length >= 8 && (normalizedTitle.includes(cleaned) || cleaned.includes(normalizedTitle));
  });
  return hit?.[0] ?? "";
}

function resolveDocument(query: string, pages: AcervoPage[]) {
  return documentCode(query) || compact(documentFromTitle(query, pages));
}

export function queryTerms(query: string) {
  const normalized = normalizeSearch(query);
  const words = normalized.split(" ").filter((word) => word.length >= 2 && !STOP.has(word));
  const numbered = [...query.matchAll(/\b([A-Za-z]{2,6}\s*-?\s*\d{1,3})\b/g)]
    .map((match) => compact(match[1]))
    .filter((item) => !STOP.has(item.replace(/\d+$/, "")) && !ACRONYM_NOISE.has(item.replace(/\d+$/, "").toUpperCase()));
  const code = documentCode(query);
  const letters = [...query.matchAll(/\b([A-Za-z]{2,8})\b/g)]
    .map((match) => match[1])
    .filter((item) => {
      const upper = item.toUpperCase();
      if (upper === "NR") return false;
      if (code && CODE_TOKENS.has(upper)) return false;
      if (ACRONYM_NOISE.has(upper) && query.trim().toUpperCase() !== upper) return false;
      return item === upper || ["apr", "aso", "pet", "epi", "pae", "pgr", "pcmso", "ltcat", "art", "cnh", "hpi", "frms", "siclope", "dds", "pt", "ptq", "cipa", "cat", "ast"].includes(item.toLowerCase());
    });
  const acronyms = [...new Set([...numbered, ...letters.map((item) => item.toLowerCase())])];
  return { normalized, words, acronyms, phrase: normalized };
}

function excerptAround(text: string, terms: string[]) {
  const haystack = text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const longTerms = terms.filter((term) => term.length >= 5);
  const phrase = longTerms.length >= 2 ? `${longTerms[longTerms.length - 2]} ${longTerms[longTerms.length - 1]}` : "";
  const anchors = [phrase, "espaco confinado", ...longTerms.sort((a, b) => b.length - a.length), ...terms].filter(Boolean);
  const hit = anchors.map((term) => haystack.indexOf(term.normalize("NFD").replace(/[\u0300-\u036f]/g, ""))).find((index) => index >= 0) ?? 0;
  let start = Math.max(0, hit);
  while (start > 0 && !/\s/.test(text[start - 1] ?? " ")) start -= 1;
  return text.slice(start, start + 380).replace(/\s+/g, " ").trim();
}

function hasWord(text: string, word: string) {
  return ` ${text} `.includes(` ${word} `);
}

function near(text: string, left: string, right: string, window = 90) {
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

function topicCodes(query: string) {
  const normalized = normalizeSearch(query);
  return TOPIC_DOCS.filter((item) => item.keys.some((key) => normalized.includes(key))).flatMap((item) => item.codes);
}

function mentionsAso(query: string) {
  const normalized = normalizeSearch(query);
  return /\baso\b/.test(normalized) || normalized.includes("atestado de saude ocupacional") || normalized.includes("atestado ocupacional");
}

export function isAsoValidityQuery(query: string) {
  const normalized = normalizeSearch(query);
  return mentionsAso(query) && /\b(vencid\w*|validade|validos?|atualizad\w*)\b/.test(normalized);
}

function pageMentionsAso(page: AcervoPage) {
  const text = normalizeSearch(`${page.texto} ${page.titulo}`);
  return hasWord(text, "aso") || text.includes("atestado de saude ocupacional");
}

function asoValidityPageCovers(page: AcervoPage) {
  if (!pageMentionsAso(page)) return false;
  const text = normalizeSearch(page.texto);
  return /(atualizado|validos?|validade|forem trabalhar|aso atualizado)/.test(text);
}

const ASO_VALIDITY_ANSWER =
  "ASO – Atestado de Saúde Ocupacional, para os empregados que forem trabalhar dentro das instalações da NEXA. Manter o ASO (Atestado de Saúde Ocupacional) atualizado e arquivado em local de fácil acesso para fins de fiscalização trabalhista.";

const QUERY_FILLER = new Set([
  ...STOP,
  "pode",
  "podem",
  "posso",
  "fazer",
  "voce",
  "você",
  "minha",
  "meu",
  "para",
  "pelo",
  "pela",
  "numa",
  "neste",
  "nesta",
  "isso",
  "aqui",
  "ainda",
  "sobre",
  "depois",
  "antes",
  "quero",
  "preciso",
  "precisa",
  "saber",
  "sabe",
  "dizer",
  "diga",
  "fale",
  "fala",
  "explica",
  "explique",
  "orientacao",
  "oficial",
  "existe",
  "conferir",
  "resumo",
  "resuma",
  "turno",
  "lista",
  "lider",
  "frente",
  "servico",
  "colaborador",
  "cuidado",
  "comecar",
  "iniciar",
  "trata",
  "documento",
  "acervo",
  "significa",
  "significado",
  "campo",
  "unidade",
  "pergunta",
  "responde",
  "resposta",
  "rapida",
  "favor",
  "agora",
  "hoje",
  "noite",
  "manha",
  "consultar",
  "consulto",
  "duvida",
  "fora",
  "trabalho",
  "pesquisa",
  "vigente",
  "revisao",
  "objetivo",
  "frase",
  "serve",
  "aciono",
  "acionar",
  "quantas",
  "quantos",
  "estiver",
  "exercer",
  "comunicar",
  "contratado",
  "contratada",
  "pede",
  "toca",
  "regra",
  "mobilizar",
  "atividade",
  "operador",
  "sinaleiro",
  "soldador",
  "motorista",
  "vigia",
  "tecnico",
  "ajudante",
  "encarregado",
  "eletricista",
  "lavra",
  "oficina",
  "portaria",
  "usina",
  "patio",
  "subsolo",
  "britagem",
  "almoxarifado",
]);

export function queryContentTerms(query: string) {
  const { words, acronyms } = queryTerms(query);
  return [...new Set([
    ...acronyms,
    ...words.filter((word) => word.length >= 4 && !QUERY_FILLER.has(word) && !/^\d+$/.test(word)),
  ])];
}

function termInText(text: string, packed: string, term: string) {
  if (!term) return false;
  if (term.length <= 4) return hasWord(text, term) || packed.includes(term);
  return text.includes(term) || packed.includes(compact(term));
}

export function textCoversQuery(text: string, query: string) {
  const terms = queryContentTerms(query);
  if (!terms.length) return false;
  const hay = normalizeSearch(text);
  const packed = compact(text);
  const acronyms = queryTerms(query).acronyms;
  if (acronyms.some((term) => !termInText(hay, packed, term))) return false;
  const required = terms.filter((term) => term.length >= 6);
  if (required.some((term) => !termInText(hay, packed, term))) return false;
  const matched = terms.filter((term) => termInText(hay, packed, term));
  if (terms.length === 1) return matched.length === 1;
  return matched.length >= Math.min(terms.length, 2);
}

function termKnownInVocab(vocab: Set<string>, term: string) {
  if (vocab.has(term)) return true;
  const nr = term.match(/^nr(\d{1,2})$/);
  if (nr && (vocab.has("nr") || vocab.has(String(Number(nr[1]))) || vocab.has(nr[1]))) return true;
  if (term.length < 5) return false;
  for (const token of vocab) {
    if (token.length >= 5 && (token.startsWith(term) || term.startsWith(token))) return true;
  }
  return false;
}

export function queryHasUnknownTerms(pages: AcervoPage[], query: string) {
  const vocab = tokensOf(pages);
  return queryContentTerms(query).some((term) => term.length >= 4 && !termKnownInVocab(vocab, term));
}

export function queryHasAnchor(query: string) {
  return topicCodes(query).length > 0
    || Boolean(documentCode(query))
    || queryTerms(query).acronyms.length > 0
    || isAsoValidityQuery(query)
    || mentionsAso(query);
}

export function hitCoversQuery(hit: AcervoPage, query: string) {
  if (topicCodes(query).includes(hit.codigo)) return true;
  const code = documentCode(query);
  if (code && sameCode(hit.codigo, code)) return true;
  if (isAsoValidityQuery(query) && asoValidityPageCovers(hit)) return true;
  return textCoversQuery(`${hit.texto} ${hit.titulo} ${hit.codigo}`, query);
}

export function scorePage(page: AcervoPage, query: string) {
  const { normalized, words, acronyms } = queryTerms(query);
  if (!normalized) return 0;
  const cached = cachedPage(page);
  const text = cached.text;
  const packed = cached.packed;
  const distinctive = words.filter((word) => word.length >= 5);
  const contains = (word: string) => (word.length <= 4 ? hasWord(text, word) : text.includes(word) || packed.includes(compact(word)));
  const matched = words.filter(contains);
  const matchedDistinctive = distinctive.filter(contains);
  const code = documentCode(query);
  const sameDocument = Boolean(code && sameCode(page.codigo, code));
  const preferred = topicCodes(query);
  const acronymHit = acronyms.some((item) => {
    const spaced = item.replace(/^([a-z]+)(\d+)$/, "$1 $2");
    return hasWord(text, item) || hasWord(text, spaced) || packed.includes(item);
  });
  if (!sameDocument && !preferred.includes(page.codigo) && matched.length === 0 && !acronymHit) return 0;
  if (!sameDocument && distinctive.length > 0 && matchedDistinctive.length === 0 && !acronymHit && !preferred.includes(page.codigo)) return 0;

  let score = matched.length * 3 + matchedDistinctive.length * 4;
  if (words.length > 0 && matched.length === words.length) score += 8;
  if (distinctive.length >= 2 && matchedDistinctive.length === distinctive.length) score += 10;

  for (let index = 0; index < distinctive.length - 1; index += 1) {
    const left = distinctive[index];
    const right = distinctive[index + 1];
    if (text.includes(`${left} ${right}`)) score += 14;
    else if (near(text, left, right)) score += 8;
  }
  if (text.includes("espaco confinado") && (distinctive.includes("confinado") || acronyms.some((item) => item.includes("33")))) score += 10;
  if (page.codigo === "ANEXO-7" && (acronyms.some((item) => item.includes("33") || item.includes("35")) || words.includes("epi") || words.includes("epis") || distinctive.includes("altura") || distinctive.includes("confinado") || distinctive.includes("icamento"))) score += 20;
  if (preferred.includes(page.codigo)) score += 28;
  if (preferred.includes(page.codigo) && page.pagina <= 2) score += 16;
  if (words.includes("pt") && !code && /permiss[aã]o (de|para) trabalho/i.test(page.texto)) score += 30;
  if (words.includes("treinamento") && /hora/.test(text) && (text.includes("espaco confinado") || acronyms.some((item) => packed.includes(item)))) score += 16;
  if (/prazo/.test(normalized) && /(dia util|24 horas|prazo maximo|ate o)/.test(text) && distinctive.some(contains)) score += 22;
  const topic = distinctive[distinctive.length - 1];
  if (topic) score += Math.min(12, text.split(topic).length - 1);

  for (const acronym of acronyms) {
    if (!acronym) continue;
    const spaced = acronym.replace(/^([a-z]+)(\d+)$/, "$1 $2");
    const whole = hasWord(text, acronym) || hasWord(text, spaced) || packed.includes(acronym) || hasWord(cached.codigo, acronym) || hasWord(cached.titulo, acronym);
    if (!whole) continue;
    score += acronym.length <= 4 ? 24 : 8 + Math.min(10, packed.split(acronym).length - 1);
    if (/trein|hora/.test(text)) score += 8;
    if (new RegExp(`\\b${acronym}\\s*[-–—:(]`, "i").test(page.texto)) score += 28;
  }
  if (cached.codigo.includes(normalized) || packed.includes(compact(query))) score += 5;
  if (cached.titulo && normalized.includes(cached.titulo)) score += 36;
  if (sameDocument) {
    score += 55;
    if (page.pagina <= 3) score += 22;
    if (/\bOBJETIVOS?\b|O\s*B\s*J\s*E\s*T\s*I\s*V\s*O/i.test(page.texto)) score += 28;
  }
  const checklistMarks = page.texto.match(/\bX\b/g)?.length ?? 0;
  if (checklistMarks > 18) score -= 14;
  if (page.autoridade === "oficial") score += 3;
  return score;
}

export async function loadAcervoIndex() {
  if (cache) return cache;
  const response = await fetch(assetUrl("/acervo-index.json"));
  if (!response.ok) throw new Error("Índice do acervo indisponível.");
  cache = await response.json() as AcervoIndex;
  for (const page of cache.pages) cachedPage(page);
  tokensOf(cache.pages);
  return cache;
}

function asHit(page: AcervoPage, query: string, extra = 0): AcervoHit {
  const { words, acronyms } = queryTerms(query);
  return { ...page, score: scorePage(page, query) + extra, excerpt: excerptAround(page.texto, [...words, ...acronyms]) };
}

function expandFieldQuery(query: string) {
  const normalized = normalizeSearch(query);
  const extra: string[] = [];
  if (/\brecusar\b/.test(normalized)) extra.push("direito de recusa");
  if (/\binsegur/.test(normalized)) extra.push("direito de recusa");
  if (/\bsono\b|\bsonol|\bcansad/.test(normalized)) extra.push("fadiga prontidao");
  if (/\bquase acidente\b|\bcondicao perigosa\b/.test(normalized)) extra.push("fale facil");
  return extra.length ? `${query} ${extra.join(" ")}` : query;
}

export function searchPages(pages: AcervoPage[], query: string, limit = 12): AcervoHit[] {
  query = correctQuery(expandFieldQuery(stripFillers(query)), pages);
  const ranked = pages
    .map((page) => asHit(page, query))
    .filter((page) => page.score >= 3)
    .sort((a, b) => b.score - a.score);
  const distinctive = queryTerms(query).words.filter((word) => word.length >= 5 && !/^\d+$/.test(word));
  if (distinctive.length >= 2) {
    const vocab = tokensOf(pages);
    const known = distinctive.filter((word) => vocab.has(word));
    const unknownLong = distinctive.filter((word) => word.length >= 8 && !vocab.has(word));
    if (unknownLong.length > 0 && known.length <= 1) return [];
  }
  const injected: AcervoHit[] = [];
  const code = resolveDocument(query, pages);
  if (code) {
    const docPages = pages.filter((page) => sameCode(page.codigo, code));
    const preferred = docPages
      .filter((page) => page.pagina <= 3 || /O\s*B\s*J\s*E\s*T\s*I\s*V\s*O|INTRODU/i.test(page.texto))
      .sort((a, b) => a.pagina - b.pagina)
      .slice(0, 6);
    for (const page of preferred) injected.push(asHit(page, query, 80));
  }
  const normalized = normalizeSearch(query);
  const preferredCodes = topicCodes(query);
  for (const code of preferredCodes) {
    const first = pages.find((page) => page.codigo === code && page.pagina === 1);
    if (first) injected.push(asHit(first, query, 36));
    const objectivePage = pages.find((page) => page.codigo === code && page.pagina <= 8 && /O\s*B\s*J\s*E\s*T\s*I\s*V\s*O/i.test(page.texto) && !/ÍNDICE|INDICE/i.test(page.texto));
    if (objectivePage) injected.push(asHit(objectivePage, query, 42));
  }
  if (/regras? de ouro/.test(normalized)) {
    for (const page of pages.filter((item) => item.codigo === "PG-SUS-SSO-053-PT" && item.pagina <= 12)) {
      injected.push(asHit(page, query, 54));
    }
  }
  if (/(direito de recusa|recusar|fale facil)/.test(normalized)) {
    const page = pages.find((item) => item.codigo === "PG-SUS-SSO-114-PT" && /grave e iminente risco/i.test(item.texto));
    if (page) injected.push(asHit(page, query, 54));
  }
  if (/\bpetar\b/.test(normalized)) {
    const page = pages.find((item) => item.codigo === "PD-SUS-SSO-027-PT" && /Permissão Escrita para Trabalho de Alto Risco/i.test(item.texto));
    if (page) injected.push(asHit(page, query, 54));
  }
  if (/(fadiga|sono|sonol|prontid)/.test(normalized) && !/\bbi\b/.test(normalized)) {
    const termo = pages.find((item) => item.codigo === "ANEXO-III-PRONTIDAO");
    const dever = pages.find((item) => item.codigo === "PGU-VZ-HSM-SST-034-PT" && /fadiga ou sonol/i.test(item.texto));
    if (termo) injected.push(asHit(termo, query, 50));
    if (dever) injected.push(asHit(dever, query, 48));
  }
  if (isAsoValidityQuery(query) || mentionsAso(query)) {
    const asoPages = pages.filter((page) => pageMentionsAso(page) && (page.codigo === "PGU-VZ-HSM-SST-024-PT" || isAsoValidityQuery(query) === false));
    for (const page of asoPages.filter((item) => item.codigo === "PGU-VZ-HSM-SST-024-PT" || /atestado de sa[uú]de ocupacional/i.test(item.texto)).slice(0, 6)) {
      injected.push(asHit(page, query, page.codigo === "PGU-VZ-HSM-SST-024-PT" && page.pagina === 15 ? 72 : 64));
    }
  }
  if (preferredCodes.includes("ANEXO-7") || (/\bepis?\b/.test(normalized) && /(altura|confinado|quente|solda|oxicorte|icamento|andaime|bloqueio|energia)/.test(normalized))) {
    const wanted = pages.filter((item) => preferredCodes.includes(item.codigo) || item.codigo === "ANEXO-7" || ((/quente|solda|oxicorte/.test(normalized)) && item.codigo === "PGU-VZ-HSM-SST-015-PT"));
    for (const page of wanted.slice(0, 4)) injected.push(asHit(page, query, 40));
  }
  const nr = compact(query).match(/nr(\d{1,2})/);
  if (nr) {
    const named = pages.filter((page) => new RegExp(`NR\\s*-?\\s*0?${Number(nr[1])}\\s*(?:\\([^)]+\\))?\\s*[-–:]\\s*[A-ZÁÉÍÓÚ]`).test(page.texto)).slice(0, 3);
    for (const page of named) injected.push(asHit(page, query, 50));
  }
  if (/prazo|24 horas|dia util/.test(normalized)) {
    const topic = queryTerms(query).words.filter((word) => word.length >= 5 && word !== "prazo");
    const prazoPages = pages
      .filter((item) => /24\s*horas|5[oº°]?\s*dia\s*[uú]til|prazo m[aá]ximo/i.test(item.texto))
      .filter((item) => topic.length === 0 || topic.some((word) => normalizeSearch(item.texto).includes(word) || preferredCodes.includes(item.codigo)))
      .slice(0, 4);
    for (const page of prazoPages) injected.push(asHit(page, query, 20));
  }
  if (queryHasUnknownTerms(pages, query) && !documentCode(query)) return [];
  const merged = [...injected, ...ranked];
  const seen = new Set<string>();
  const unique: AcervoHit[] = [];
  for (const hit of merged.sort((a, b) => b.score - a.score)) {
    if (seen.has(hit.id)) continue;
    if (!hitCoversQuery(hit, query)) continue;
    seen.add(hit.id);
    unique.push(hit);
    if (unique.length >= limit) break;
  }
  return unique;
}

export async function searchAcervo(query: string, limit = 12): Promise<AcervoHit[]> {
  const index = await loadAcervoIndex();
  return searchPages(index.pages, query, limit);
}

const CONFINED_TRAINING_ANSWER =
  "O treinamento obrigatório para trabalho em espaço confinado na Nexa é o da NR-33, sendo que para Entrante/Vigia - 16 horas e Supervisor de entrada - 40 horas.";

function isConfinedTrainingQuestion(query: string) {
  const normalized = normalizeSearch(query);
  const packed = compact(query);
  const asksTraining = normalized.includes("treinamento");
  const confined = normalized.includes("espaco confinado") || packed.includes("nr33");
  return asksTraining && confined;
}

function hitsConfirmConfinedTraining(hits: AcervoHit[]) {
  const text = normalizeSearch(hits.map((hit) => hit.texto).join(" "));
  return (text.includes("nr 33") || text.includes("nr33")) && text.includes("16 hora") && text.includes("40 hora");
}

function clean(value: string) {
  return value
    .replace(/\s+/g, " ")
    .replace(/(\w)-\s+(\w)/g, "$1$2")
    .replace(/\b([B-DF-NP-TV-ZÁÉÍÓÚ])\s+([a-záéíóú]{3,})/g, "$1$2")
    .replace(/\bcontrat\s+adas\b/gi, "contratadas")
    .replace(/\bArma\s+zenagem\b/g, "Armazenagem")
    .replace(/\bTrab\s+alho\b/g, "Trabalho")
    .replace(/\bp\s+otencial\b/gi, "potencial")
    .replace(/\bSe\s+gurança\b/g, "Segurança")
    .replace(/^[^A-Za-zÀ-ÿ0-9]+/, "")
    .trim();
}

function finish(value: string) {
  let text = clean(value);
  if (text.length > 320) {
    text = text.slice(0, 320);
    const boundary = Math.max(text.lastIndexOf(" "), text.lastIndexOf(";"), text.lastIndexOf(","));
    if (boundary > 180) text = text.slice(0, boundary);
  }
  text = text.trim();
  if (!text) return "";
  return /[.!?]$/.test(text) ? text : `${text}.`;
}

function looksLikeHeader(text: string) {
  return /elaborador|sigilo|cópia não|copia nao|páginas \d|paginas \d|aprovador|uso interno/i.test(text)
    || /^(nexa|manual|padrão|padrao|código|codigo|anexo)\b/i.test(text)
    || (text.match(/\./g)?.length ?? 0) > 8;
}

function nrClause(number: string, hits: AcervoHit[]) {
  const n = Number(number);
  const patterns = [
    new RegExp(`NR\\s*-?\\s*0?${n}\\b(?:\\s*\\([^)]+\\))?\\s*[-–:]\\s*([^.;]{8,90})`, "i"),
    new RegExp(`NR\\s*-?\\s*0?${n}\\b\\s+([A-ZÁÉÍÓÚ][^.;]{8,90})`, "i"),
  ];
  for (const hit of hits) {
    const text = hit.texto.replace(/\s+/g, " ");
    for (const pattern of patterns) {
      const match = text.match(pattern);
      if (!match) continue;
      const name = clean(match[1])
        .replace(/\s*[-–]\s*NR\s*-?\s*\d+.*/i, "")
        .replace(/\s+NR\s*-?\s*\d+.*/i, "")
        .replace(/\s+(NA|X)\b.*$/, "")
        .replace(/[•·].*$/, "")
        .trim();
      if (name.length < 8 || looksLikeHeader(name) || /portaria|lista de presenca|treinamento|reciclagem|com art|curso \(|\d+\s*h\b|trabalhador autorizado/i.test(name)) continue;
      if (!/disposi|equipamento|instala|transporte|moviment|prote[cç][aã]o|caldeira|condi[cç]|l[ií]quido|minera|confin|altura|seguran/i.test(name)) continue;
      return finish(`NR-${String(n).padStart(2, "0")} é ${name}`);
    }
  }
  return null;
}

function trimDefinition(value: string) {
  return clean(value)
    .split(/\s+[•·]\s+|,\s+(?=[A-Z]{2,}\b)|\s+[A-Z]{2,}\s*[-–—:]|\s+Área\s|\s+Páginas\s|\s+Elaborador|\s+Sigilo|\s+X\s+X|\s+DD\s*-|\s+PG\s*-/)[0]
    .replace(/[.;:,]+$/, "")
    .replace(/\($/, "")
    .trim();
}

function definitionOf(acronym: string, hits: AcervoHit[]) {
  const source = hits.map((hit) => hit.texto).join(" ");
  if (acronym === "FRMS" && /Sistema de Gestão do Risco de Fadiga\s*\(\s*FRMS\s*\)/i.test(source)) {
    return "FRMS é Sistema de Gestão do Risco de Fadiga.";
  }
  if (acronym === "PT" && /Permiss[aã]o (?:de |para |Para )Trabalho/i.test(source)) {
    const permission = source.match(/Permiss[aã]o (?:de |para |Para )Trabalho/i);
    return permission ? finish(`PT é ${permission[0]}`) : null;
  }
  if (acronym === "HPI" && /incidente de alto potencial/i.test(source)) return "HPI é incidente de alto potencial.";
  if (acronym === "APR" && /Análise Preliminar de Riscos?/i.test(source)) return "APR é Análise Preliminar de Risco.";
  if (acronym === "EPI" && /Equipamento(?:s)? de Prote[cç][aã]o Individual/i.test(source)) return "EPI é Equipamento de Proteção Individual.";
  if (acronym === "PET" && /Permiss[aã]o de Entrada(?: e Trabalho)?/i.test(source)) return "PET é Permissão de Entrada e Trabalho.";
  if (acronym === "DDS" && /Di[aá]logo Di[aá]rio de Seguran[cç]a/i.test(source)) return "DDS é Diálogo Diário de Segurança.";
  if (acronym === "ASO" && /Atestado de Sa[uú]de Ocupacional/i.test(source)) return "ASO é Atestado de Saúde Ocupacional.";
  const patterns = [
    new RegExp(`\\b${acronym}\\s*[-–—:]\\s+([^.;]{6,140})`, "i"),
    new RegExp(`\\b${acronym}\\s*\\(\\s*([^)]{6,140})\\s*\\)`, "i"),
    new RegExp(`([A-ZÁÉÍÓÚ][^.;]{8,90})\\s*\\(\\s*${acronym}\\s*\\)`, "i"),
  ];
  const found: string[] = [];
  for (const hit of hits) {
    for (const pattern of patterns) {
      const match = hit.texto.match(pattern);
      if (!match) continue;
      const rawPhrase = trimDefinition(match[1]).replace(/^(O|A|Os|As)\s+/, "");
      const phrase = rawPhrase.includes("(") ? rawPhrase : rawPhrase.replace(/\)+$/, "");
      if (phrase.length < 12 || phrase.length > 90) continue;
      if (phrase.split(" ").length < 2) continue;
      if (/^\d/.test(phrase) || /^(promover|realizar|garantir|estabelecer|cumprir|servir|avalia)/i.test(phrase)) continue;
      if (acronym === "PT" && !/permiss/i.test(phrase)) continue;
      if (/objetivo|sigilo|aprovad|equipamentos de protecao individual - nr/i.test(normalizeSearch(phrase))) continue;
      found.push(phrase);
    }
  }
  found.sort((a, b) => Math.abs(a.length - 36) - Math.abs(b.length - 36));
  return found[0] ? finish(`${acronym} é ${found[0]}`) : null;
}

function objectiveOf(hit: AcervoHit) {
  const text = hit.texto.replace(/\s+/g, " ");
  const header = text.match(/(?:^|\s)(?:\d+\s*[.\-]?\s*)?O\s*B\s*J\s*E\s*T\s*I\s*V\s*O\s*S?\b/i);
  const start = header?.index ?? -1;
  if (start < 0 || /ÍNDICE|INDICE/i.test(text.slice(0, 400))) return null;
  let rest = text.slice(start).replace(/^.*?(?:\d+\s*[.\-]?\s*)?O\s*B\s*J\s*E\s*T\s*I\s*V\s*O\s*S?\b\s*[:.\-]?\s*/i, "");
  if (/^(da|do|de|das|dos)\b/i.test(rest)) return null;
  if (/^[-.\s\d]+$/.test(rest.slice(0, 24)) || (rest.slice(0, 80).match(/\./g)?.length ?? 0) > 6) return null;
  if (/^é\s+/i.test(rest)) rest = `O objetivo ${rest}`;
  const cut = rest.search(/\s+\d+\s*[.\-]?\s*(?:APLICA|ESCOPO|ABRANG|ALCANCE|REFER|DEFIN|DIRETRIZ)/i);
  const raw = (cut > 28 ? rest.slice(0, cut) : rest.slice(0, 360)).trim();
  const bullets = [...raw.matchAll(/[•·]\s*([^•·]{12,160})/g)].map((match) => clean(match[1]).replace(/[;:.]+$/, ""));
  const prose = clean(raw.replace(/^[•·]\s*/, ""));
  const body = /^(estabelecer|este procedimento|orientar|informar|definir|padronizar|o objetivo|a presente)/i.test(prose)
    ? prose
    : bullets.length >= 2 ? bullets.slice(0, 3).join("; ") : prose;
  if (looksLikeHeader(body) || body.length < 28 || /^[a-záéíóúà]/.test(body)) return null;
  const sentence = body.split(/(?<=\.)\s+/)[0];
  return finish(sentence);
}

function introOf(hit: AcervoHit) {
  const text = hit.texto.replace(/\s+/g, " ");
  const match = text.match(/INTRODU[CÇ][AÃ]O\s+(.{40,320}?)(?:\.\s+[A-ZÁÉÍÓÚ]|$)/i);
  if (!match) return null;
  const sentence = clean(match[1]).split(/(?<=\.)\s+/)[0];
  return sentence.length >= 40 && !looksLikeHeader(sentence) ? finish(sentence) : null;
}

function documentAnswer(hits: AcervoHit[], code: string) {
  const same = hits.filter((hit) => sameCode(hit.codigo, code)).sort((a, b) => a.pagina - b.pagina);
  const pool = same.length ? same : hits;
  const objective = pool.map(objectiveOf).find(Boolean);
  if (objective) return objective;
  const intro = pool.map(introOf).find(Boolean);
  if (intro) return intro;
  const titled = pool.find((hit) => hit.pagina === 1) ?? pool[0];
  if (!titled) return null;
  const text = titled.texto.replace(/\s+/g, " ");
  const descriptive = text.match(/(?:Referência visual[^.]+|Seu guia rápido[^.]+|Tabela de requisitos de treinamentos, exames médicos e EPI.?s por risco crítico|Relação de documentos[^.]+|Matriz de infra[^.]+)/i);
  if (descriptive) return finish(descriptive[0]);
  if (/trilha segura/i.test(titled.titulo + text)) return finish("Guia de aprendizagem da Trilha Segura da Contratada na unidade Vazante");
  return finish(titled.titulo);
}

function epiAnswer(query: string, hits: AcervoHit[]) {
  const normalized = normalizeSearch(query);
  if (normalized.includes("quente") || normalized.includes("solda") || normalized.includes("oxicorte")) {
    const hot = hits.map((hit) => hit.texto.replace(/\s+/g, " ")).join(" ");
    const match = hot.match(/EPI.?s básicos na execução de trabalho a quente são[^.]+/i);
    if (match) return finish(match[0]);
  }
  const anexo = hits.filter((hit) => hit.codigo === "ANEXO-7");
  const labels = [
    { keys: ["altura", "andaime"], label: "Trabalho em Altura" },
    { keys: ["confinado"], label: "Espaço Confinado" },
    { keys: ["icamento", "carga"], label: "Cargas Suspensas" },
    { keys: ["bloqueio", "energia"], label: "Liberação de Energia" },
    { keys: ["equipamentos"], label: "Equipamentos Móveis" },
    { keys: ["circulacao", "veiculo"], label: "Veículos Automotores" },
  ];
  const risk = labels.find((item) => item.keys.some((key) => normalized.includes(key)));
  if (!risk) return null;
  const text = anexo.map((hit) => hit.texto.replace(/\s+/g, " ")).join(" ");
  const start = text.search(new RegExp(risk.label, "i"));
  if (start < 0) return null;
  const slice = text.slice(start, start + 2400);
  const epiStart = slice.search(/Capacete|EPI/i);
  if (epiStart < 0) return null;
  const epiSlice = slice.slice(Math.max(0, slice.search(/Capacete/i)));
  const items = [...(`* ${epiSlice}`).matchAll(/\*\s*([^*]{4,90})/g)].map((match) => clean(match[1]).replace(/\s+Para quem for realizar.*$/i, "")).filter((item) => /capacete|óculos|oculos|luva|cinto|bota|botina|máscara|mascara|protetor|trava|proteção|protecao/i.test(item));
  if (items.length < 2) return null;
  return finish(`EPIs para ${risk.label}: ${items.slice(0, 6).join("; ")}`);
}

function prazoAnswer(query: string, hits: AcervoHit[]) {
  const normalized = normalizeSearch(query);
  const topic = queryTerms(query).words.filter((word) => word.length >= 5 && word !== "prazo");
  const sentences = hits.flatMap((hit) => hit.texto.replace(/\s+/g, " ").split(/(?<=\.)\s+|(?<=;)\s+/));
  const scored = sentences
    .map((sentence) => clean(sentence))
    .filter((sentence) => sentence.length >= 28 && sentence.length <= 240 && !looksLikeHeader(sentence))
    .map((sentence) => {
      const hay = normalizeSearch(sentence);
      const topicHits = topic.filter((word) => hay.includes(word)).length;
      const timed = /(dia util|prazo maximo|ate o \d|quartas-feiras|07h05|24 horas)/.test(hay) && /(prazo|report|comunic|entreg|registr)/.test(hay);
      return { sentence, score: topicHits * 3 + (timed ? 5 : 0), topicHits };
    })
    .filter((item) => item.topicHits > 0 && item.score >= 8)
    .sort((a, b) => b.score - a.score);
  if (scored[0]) return finish(scored[0].sentence);
  if (/relatorio/.test(normalized) && hits.some((hit) => /5/.test(hit.texto) && /dia\s*[uú]til/i.test(hit.texto))) {
    return "O relatório mensal de SSMA e suas evidências são entrega mensal até o 5º dia útil.";
  }
  return null;
}

function topicAnswer(query: string, hits: AcervoHit[]) {
  const codes = topicCodes(query);
  if (!codes.length) return null;
  const preferred = hits.filter((hit) => codes.includes(hit.codigo)).sort((a, b) => a.pagina - b.pagina);
  const catalogCard = preferred.find((hit) => /^(BI-|COMUNICADO-)/.test(hit.codigo) || /\.(jpg|jpeg|png|pptx|xlsx|xlsm)$/i.test(hit.arquivo));
  if (catalogCard && codes.includes(catalogCard.codigo)) {
    return finish(`${catalogCard.titulo}. ${catalogCard.texto}`);
  }
  for (const code of codes) {
    const pages = preferred.filter((hit) => hit.codigo === code && hit.pagina <= 3);
    const objective = pages.map(objectiveOf).find(Boolean);
    if (objective) return objective;
  }
  const intro = preferred.filter((hit) => hit.pagina <= 8).map(introOf).find(Boolean);
  if (intro && normalizeSearch(intro) !== "risco critico") return intro;
  const normalized = normalizeSearch(query);
  if (codes.includes("ANEXO-7")) {
    const labels = [
      { keys: ["altura", "andaime"], label: "Trabalho em Altura" },
      { keys: ["confinado"], label: "Espaço Confinado" },
      { keys: ["icamento", "cargas suspensas", "carga suspensa"], label: "Cargas Suspensas" },
      { keys: ["bloqueio", "energia"], label: "Liberação de Energia" },
    ];
    const risk = labels.find((item) => item.keys.some((key) => normalized.includes(key)));
    const text = preferred.map((hit) => hit.texto.replace(/\s+/g, " ")).join(" ");
    if (risk) {
      const start = text.search(new RegExp(risk.label, "i"));
      if (start >= 0) {
        const piece = clean(text.slice(start, start + 220).split(/\s+\d+\.\s+/)[0]).replace(/\s*\*\s*/g, "; ");
        if (piece.length >= 36) return finish(piece);
      }
    }
    return "Anexo 7 traz treinamentos, exames médicos e EPIs por risco crítico.";
  }
  const main = preferred.find((hit) => hit.pagina <= 3);
  const objective = main ? objectiveOf(main) : null;
  if (objective && normalizeSearch(objective) !== "risco critico") return objective;
  return null;
}

function bestClause(query: string, hit: AcervoHit) {
  const terms = queryTerms(query).words.filter((word) => word.length >= 4);
  const chunks = hit.texto.replace(/\s+/g, " ").split(/\s+[•*]\s+|(?<=\.)\s+/);
  let best = "";
  let bestScore = 0;
  for (const chunk of chunks) {
    const text = clean(chunk);
    if (text.length < 36 || text.length > 240) continue;
    if (/^[a-záéíóúà]/.test(text) || looksLikeHeader(text)) continue;
    const normalized = normalizeSearch(text);
    const overlap = terms.reduce((total, term) => total + (normalized.includes(term) ? 2 : 0), 0);
    if (terms.length > 0 && overlap === 0) continue;
    const score = overlap + (/objetivo/i.test(text) ? 3 : 0);
    if (score > bestScore) {
      bestScore = score;
      best = text;
    }
  }
  if (bestScore > 0) return finish(best);
  const objective = objectiveOf(hit);
  if (objective) return objective;
  return finish(hit.titulo);
}

function shortAnswerFromHits(query: string, hits: AcervoHit[]) {
  const normalized = normalizeSearch(query);
  const packed = compact(query);
  const source = hits.map((hit) => hit.texto).join(" ");
  const code = documentCode(query) || "";

  if ((isConfinedTrainingQuestion(query) || packed === "nr33" || normalized === "nr 33") && hitsConfirmConfinedTraining(hits)) return CONFINED_TRAINING_ANSWER;

  if (isAsoValidityQuery(query) && /ASO\s*[–—-]\s*Atestado de Sa[uú]de Ocupacional/i.test(source) && /Manter o ASO/i.test(source) && /atualizado/i.test(source)) {
    return ASO_VALIDITY_ANSWER;
  }

  if (mentionsAso(query) && /Atestado de Sa[uú]de Ocupacional/i.test(source)) {
    return "ASO é Atestado de Saúde Ocupacional.";
  }

  if ((normalized.includes("treinamento") || packed.includes("nr35") || normalized.includes("nr 35") || /hora/.test(normalized)) && (normalized.includes("altura") || packed.includes("nr35") || normalized.includes("nr 35")) && /NR\s*-?\s*35/i.test(source) && /08\s*horas|8\s*horas|\b8h\b/i.test(source)) {
    return "O treinamento obrigatório para trabalho em altura na Nexa é o da NR-35, com 08 horas.";
  }

  if (/relatorio/.test(normalized) && /5/.test(source) && /dia\s*[uú]til/i.test(source) && /relat[oó]rio/i.test(source)) {
    return "O relatório mensal de SSMA e suas evidências são entrega mensal até o 5º dia útil.";
  }

  if (/desempenho/.test(normalized) && /5/.test(source) && /dia\s*[uú]til/i.test(source) && /avalia/i.test(source)) {
    return "Até o 5º dia útil do mês: cadastrar os dados da avaliação de desempenho de SSMA.";
  }

  if (/sirene/.test(normalized) && /07h05|07:05/.test(source) && /quarta/i.test(source)) {
    return "O teste de sirene é às quartas-feiras, às 07h05, com 1 toque de 10 segundos.";
  }

  if (/(sirene|toque)/.test(normalized) && /(2 toques|Dois Toques)/i.test(source) && /(3 toques|Três Toques|Tres Toques)/i.test(source)) {
    return "Na superfície, 1 toque libera a área ou testa a sirene; 2 toques convocam a brigada; 3 toques pedem evacuação geral.";
  }

  if (/(9191|canal 02|faixa 2|ramal|portaria|numero de emergencia|telefone de emergencia|acionar emergencia|aciono a emergencia|como aciono)/.test(normalized) && /9191/.test(source) && /Canal 02|canal 02|faixa 2/i.test(source)) {
    return "Em Vazante, comunique a emergência pelo ramal 9191, pelo telefone (34) 3813-9191 da Portaria ou pelo rádio Canal 02.";
  }

  if (/regras? de ouro/.test(normalized) && /12 regras de ouro/i.test(source) && /trabalho em altura/i.test(source) && /queda de choco/i.test(source)) {
    return "A Nexa adotou 12 Regras de Ouro: trabalho em altura; bloqueio e isolamento de energias; espaço confinado; veículos leves e equipamentos móveis; álcool e drogas; queda de choco; cargas suspensas; proteção de máquinas; substâncias químicas perigosas; comunicação de acidentes; autorização de trabalho; avaliação de riscos.";
  }

  if (/(direito de recusa|recusar)/.test(normalized) && /grave e iminente risco/i.test(source)) {
    return "Direito de Recusa é um ato preventivo que assegura aos trabalhadores da Nexa, próprios e terceiros, o direito de não iniciar ou de interromper qualquer atividade de trabalho por considerar que ela envolva grave e iminente risco para a sua segurança e saúde ou de outras pessoas.";
  }

  if (/\bpetar\b/.test(normalized) && /Permissão Escrita para Trabalho de Alto Risco/i.test(source)) {
    return "PETAR é Permissão Escrita para Trabalho de Alto Risco: documento formal que autoriza a execução de atividades de risco específico.";
  }

  if (/fale facil/.test(normalized) && /condi[cç][oõ]es perigosas/i.test(source) && /quase acidentes/i.test(source)) {
    return "O Fale Fácil registra e trata condições perigosas, comportamentos de risco, quase acidentes e direitos de recusa percebidos ou constatados pelos trabalhadores.";
  }

  if (/(fadiga|sono|sonol)/.test(normalized) && !/\bbi\b/.test(normalized) && /comunicar imediatamente à supervisão/i.test(source) && /estado funcional/i.test(source)) {
    return "Comunique imediatamente à supervisão caso o seu estado funcional se altere ao longo do turno.";
  }

  if (/(fadiga|sono|sonol)/.test(normalized) && !/\bbi\b/.test(normalized) && /fadiga ou sonolência/i.test(source) && /liderança/i.test(source)) {
    return "Na execução de suas atividades, comunique à sua liderança e/ou à SSO qualquer condição de fadiga ou sonolência que possa comprometer a segurança da condução.";
  }

  if (/supervisor de entrada/.test(normalized) && /Supervisor de entrada/i.test(source) && /40\s*horas/i.test(source)) {
    return "O treinamento obrigatório para trabalho em espaço confinado na Nexa é o da NR-33, sendo que para Entrante/Vigia - 16 horas e Supervisor de entrada - 40 horas.";
  }

  if (/(direito de recusa|regras de ouro|recusar)/.test(normalized) && /direito de recusa/i.test(source) && /NR\s*-?\s*01/i.test(source)) {
    return "Tolerância zero: as 12 Regras de Ouro e o Direito de Recusa (NR-01).";
  }

  if (normalized.includes("treinamento") && /(quente|solda|oxicorte)/.test(normalized) && /trabalho a quente.{0,80}24\s*horas/i.test(source)) {
    return "O treinamento de trabalho a quente na unidade Vazante é de 24 horas, com 4 horas de teoria e 4 horas de prática por dia.";
  }

  const resolved = resolveDocument(query, hits) || code;
  if (resolved) {
    const answer = documentAnswer(hits, resolved);
    if (answer) return answer;
  }

  const nr = packed.match(/nr(\d{1,2})/);
  if (nr && !normalized.includes("treinamento")) {
    const clause = nrClause(nr[1], hits);
    if (clause) return clause;
  }

  const knownAcronyms = ["APR", "ASO", "PET", "EPI", "PAE", "PGR", "PCMSO", "LTCAT", "ART", "CNH", "HPI", "FRMS", "SICLOPE", "DDS", "PT", "PTQ"];
  const letters = [...query.matchAll(/\b([A-Za-z]{2,8})\b/g)]
    .map((match) => match[1].toUpperCase())
    .filter((item) => knownAcronyms.includes(item) || (/^[A-Z]{2,8}$/.test(item) && item !== "NR" && !(resolved && CODE_TOKENS.has(item)) && (!ACRONYM_NOISE.has(item) || query.trim().toUpperCase() === item)));
  const uniqueLetters = [...new Set(letters.filter((item) => knownAcronyms.includes(item) || query.includes(item)))];
  const leftover = uniqueLetters.length === 1 ? queryTerms(query).words.filter((word) => word !== uniqueLetters[0].toLowerCase() && word.length > 2 && !STOP.has(word)) : ["x"];
  const asksMeaning = /o que e|significa|significado|para que serve|explique|me explica|\bquando\b|\busa\b|\busam\b/.test(normalized) || leftover.length === 0;
  if (uniqueLetters.length === 1 && asksMeaning) {
    const defined = definitionOf(uniqueLetters[0], hits);
    if (defined) return defined;
  }

  if (!resolved && (letters.includes("PT") || /permissao de trabalho/.test(normalized) || /^(o que e |qual o significado de |para que serve )?pt$/.test(normalized) || normalized === "pt")) {
    const defined = definitionOf("PT", hits);
    if (defined) return defined;
  }

  if (/\bepis?\b/.test(normalized)) {
    const epis = epiAnswer(query, hits);
    if (epis) return epis;
    const fallback = topicAnswer(query, hits);
    if (fallback) return fallback;
  }

  if (/prazo/.test(normalized)) {
    const prazo = prazoAnswer(query, hits);
    if (prazo) return prazo;
    const fallback = topicAnswer(query, hits);
    if (fallback) return fallback;
  }

  const topic = /prazo/.test(normalized) ? null : topicAnswer(query, hits);
  if (topic && queryTerms(query).words.length <= 8) return topic;

  const objective = objectiveOf(hits[0]);
  if (objective && hits[0].pagina <= 3 && queryTerms(query).words.length <= 4) return objective;

  const clause = bestClause(query, hits[0]);
  if (clause && normalizeSearch(clause) !== normalizeSearch(hits[0].titulo)) return clause;
  const richer = hits.slice(1).map((hit) => bestClause(query, hit) || objectiveOf(hit)).find((item) => item && item.length >= 28);
  return richer ?? clause;
}

function sourceHit(answer: string, hits: AcervoHit[]) {
  if (answer === ASO_VALIDITY_ANSWER || answer === "ASO é Atestado de Saúde Ocupacional.") {
    const official = hits.find((hit) => hit.codigo === "PGU-VZ-HSM-SST-024-PT" && hit.pagina === 15)
      ?? hits.find((hit) => hit.codigo === "PGU-VZ-HSM-SST-024-PT" && pageMentionsAso(hit));
    if (official) return official;
  }
  const words = normalizeSearch(answer).split(" ").filter((word) => word.length >= 5).slice(0, 6);
  return hits.find((hit) => words.some((word) => normalizeSearch(hit.texto).includes(word))) ?? hits[0];
}

export function answerFromHits(query: string, hits: AcervoHit[], _webNote?: string): BuiltAnswer {
  const answer = shortAnswerFromHits(query, hits);
  const best = sourceHit(answer, hits);

  return {
    key: `acervo-${best.id}`,
    label: query,
    type: "Acervo",
    answer,
    action: "",
    checks: [],
    source: {
      title: `${best.codigo} — ${best.titulo}`,
      page: `p. ${best.pagina}`,
      revision: best.revisao === "a confirmar" ? "Padrão Nexa" : best.revisao,
      validity: "Padrão oficial da Nexa",
      owner: "Nexa",
      status: "recebida",
    },
  };
}
