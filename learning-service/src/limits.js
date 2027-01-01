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

const CURATED_ANSWERS = new Set([
  "ASO – Atestado de Saúde Ocupacional, para os empregados que forem trabalhar dentro das instalações da NEXA. Manter o ASO (Atestado de Saúde Ocupacional) atualizado e arquivado em local de fácil acesso para fins de fiscalização trabalhista.",
  "O treinamento obrigatório para trabalho em espaço confinado na Nexa é o da NR-33, sendo que para Entrante/Vigia - 16 horas e Supervisor de entrada - 40 horas.",
  "ASO é Atestado de Saúde Ocupacional.",
  "O treinamento obrigatório para trabalho em altura na Nexa é o da NR-35, com 08 horas.",
  "O relatório mensal de SSMA e suas evidências são entrega mensal até o 5º dia útil.",
  "Até o 5º dia útil do mês: cadastrar os dados da avaliação de desempenho de SSMA.",
  "O teste de sirene é às quartas-feiras, às 07h05, com 1 toque de 10 segundos.",
  "Na superfície, 1 toque libera a área ou testa a sirene; 2 toques convocam a brigada; 3 toques pedem evacuação geral.",
  "Em Vazante, comunique a emergência pelo ramal 9191, pelo telefone (34) 3813-9191 da Portaria ou pelo rádio Canal 02.",
  "A Nexa adotou 12 Regras de Ouro: trabalho em altura; bloqueio e isolamento de energias; espaço confinado; veículos leves e equipamentos móveis; álcool e drogas; queda de choco; cargas suspensas; proteção de máquinas; substâncias químicas perigosas; comunicação de acidentes; autorização de trabalho; avaliação de riscos.",
  "Direito de Recusa é um ato preventivo que assegura aos trabalhadores da Nexa, próprios e terceiros, o direito de não iniciar ou de interromper qualquer atividade de trabalho por considerar que ela envolva grave e iminente risco para a sua segurança e saúde ou de outras pessoas.",
  "PETAR é Permissão Escrita para Trabalho de Alto Risco: documento formal que autoriza a execução de atividades de risco específico.",
  "O Fale Fácil registra e trata condições perigosas, comportamentos de risco, quase acidentes e direitos de recusa percebidos ou constatados pelos trabalhadores.",
  "Comunique imediatamente à supervisão caso o seu estado funcional se altere ao longo do turno.",
  "Na execução de suas atividades, comunique à sua liderança e/ou à SSO qualquer condição de fadiga ou sonolência que possa comprometer a segurança da condução.",
  "Tolerância zero: as 12 Regras de Ouro e o Direito de Recusa (NR-01).",
  "O treinamento de trabalho a quente na unidade Vazante é de 24 horas, com 4 horas de teoria e 4 horas de prática por dia.",
  "FRMS é Sistema de Gestão do Risco de Fadiga.",
  "HPI é incidente de alto potencial.",
  "APR é Análise Preliminar de Risco.",
  "EPI é Equipamento de Proteção Individual.",
  "PET é Permissão de Entrada e Trabalho.",
  "DDS é Diálogo Diário de Segurança.",
  "Anexo 7 traz treinamentos, exames médicos e EPIs por risco crítico.",
  "Guia de aprendizagem da Trilha Segura da Contratada na unidade Vazante.",
  "PT é Permissão de Trabalho.",
  "PT é Permissão para Trabalho.",
  "PT é Permissão Para Trabalho.",
].map((item) => normalize(item)));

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

function looksLikeHeader(text) {
  return /elaborador|sigilo|copia nao|paginas \d|aprovador|uso interno/i.test(normalize(text));
}

function excerptInCorpus(answer, text) {
  const normalized = normalize(answer);
  if (!normalized) return false;
  if (text.includes(normalized)) return true;
  const words = normalized.split(" ").filter(Boolean);
  if (words.length < 6) return false;
  const grams = [];
  for (let i = 0; i <= words.length - 4; i += 1) grams.push(words.slice(i, i + 4).join(" "));
  if (grams.length === 0) return false;
  const hit = grams.filter((gram) => text.includes(gram)).length;
  return hit / grams.length >= 0.85;
}

export function answerInAcervo(answer, source) {
  const code = sourceCode(source);
  const text = code ? corpus[code] ?? "" : "";
  if (!text || typeof answer !== "string") return false;
  if (answer.length < 12 || answer.length > 340) return false;
  if (looksLikeHeader(answer)) return false;
  const normalized = normalize(answer);
  if (CURATED_ANSWERS.has(normalized)) return true;
  return excerptInCorpus(answer, text);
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
    memories: (state.memories ?? []).filter((item) => answerInAcervo(item.answer, item.source)).map((item) => ({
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
