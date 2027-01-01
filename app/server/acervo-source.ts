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

function looksLikeHeader(text: string) {
  return /elaborador|sigilo|copia nao|paginas \d|aprovador|uso interno/i.test(normalize(text));
}

function excerptInCorpus(answer: string, text: string) {
  const normalized = normalize(answer);
  if (!normalized) return false;
  if (text.includes(normalized)) return true;
  const words = normalized.split(" ").filter(Boolean);
  if (words.length < 6) return false;
  const grams: string[] = [];
  for (let i = 0; i <= words.length - 4; i += 1) grams.push(words.slice(i, i + 4).join(" "));
  if (grams.length === 0) return false;
  const hit = grams.filter((gram) => text.includes(gram)).length;
  return hit / grams.length >= 0.85;
}

export function answerInAcervo(answer: string, source: string) {
  const text = corpus.get(sourceCode(source)) ?? "";
  if (!text || typeof answer !== "string") return false;
  if (answer.length < 12 || answer.length > 340) return false;
  if (looksLikeHeader(answer)) return false;
  const normalized = normalize(answer);
  if (CURATED_ANSWERS.has(normalized)) return true;
  return excerptInCorpus(answer, text);
}

export function reinforcementAllowed(episode: { answer: string; source: string } | undefined) {
  return Boolean(episode && sourceInAcervo(episode.source) && answerInAcervo(episode.answer, episode.source));
}
