import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const catalog = JSON.parse(await readFile(path.join(root, "client/public/acervo-catalog.json"), "utf8"));
const index = JSON.parse(await readFile(path.join(root, "client/public/acervo-index.json"), "utf8"));
const codes = [...new Set((catalog.itens ?? []).map((item) => item.codigo ?? "").filter((code) => code && !code.includes(" ")))].sort((a, b) => b.length - a.length);
const blocked = ["MC-SUS-SSO-007-PT"];
const corpus = new Map();
for (const page of index.pages ?? []) {
  const code = page.codigo ?? "";
  if (!code || code.includes(" ")) continue;
  corpus.set(code, `${corpus.get(code) ?? ""} ${normalize(page.texto ?? "")}`.trim());
}

const LIMITS = { memories: 200, boosts: 300, gaps: 80 };
const GENERIC_GAP = "A pessoa marcou Ainda não. A resposta anterior não resolveu a dúvida.";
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

export function sharedFilePath() {
  return process.env.LEARNING_SHARED_FILE?.trim() || path.join(root, "client/public/learning-shared.json");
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

function normalize(value) {
  return String(value ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function sourceCode(source) {
  if (typeof source !== "string" || source.trim() === "") return "";
  if (blocked.some((code) => source.includes(code))) return "";
  return codes.find((code) => source.includes(code)) ?? "";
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
  const text = code ? corpus.get(code) ?? "" : "";
  if (!text || typeof answer !== "string") return false;
  if (answer.length < 12 || answer.length > 340) return false;
  if (looksLikeHeader(answer)) return false;
  const normalized = normalize(answer);
  if (CURATED_ANSWERS.has(normalized)) return true;
  return excerptInCorpus(answer, text);
}

export function reinforcementAllowed(answer, source) {
  return Boolean(sourceCode(source) && answerInAcervo(answer, source));
}

function emptyShared() {
  return { memories: [], boosts: [], gaps: [], aliases: [] };
}

function publicMemory(item) {
  return {
    match: String(item.match ?? ""),
    intent: typeof item.intent === "string" ? item.intent.slice(0, 64) : "tema",
    answer: String(item.answer ?? ""),
    source: String(item.source ?? ""),
    reward: Number(item.reward) || 0,
    uses: Number(item.uses) || 0,
    updatedAt: typeof item.updatedAt === "string" ? item.updatedAt : new Date().toISOString(),
  };
}

export function publicShared(state) {
  return {
    memories: (state.memories ?? [])
      .filter((item) => reinforcementAllowed(item.answer, item.source) && /^[0-9a-f]{8}$/.test(String(item.match ?? "")))
      .map(publicMemory)
      .slice(0, LIMITS.memories),
    boosts: (state.boosts ?? [])
      .filter((item) => sourceCode(item.source) && /^[0-9a-f]{8}$/.test(String(item.match ?? "")))
      .map((item) => ({
        match: String(item.match),
        source: String(item.source),
        reward: Number(item.reward) || 0,
      }))
      .slice(0, LIMITS.boosts),
    gaps: (state.gaps ?? []).map((item) => ({
      id: String(item.id ?? ""),
      reason: GENERIC_GAP,
      createdAt: typeof item.createdAt === "string" ? item.createdAt : new Date().toISOString(),
    })).slice(0, LIMITS.gaps),
    aliases: [],
  };
}

export async function readSharedFile(file = sharedFilePath()) {
  try {
    const stored = JSON.parse(await readFile(file, "utf8"));
    return publicShared({ ...emptyShared(), ...stored });
  } catch {
    return emptyShared();
  }
}

function refuse(message) {
  const error = new Error(message);
  error.status = 400;
  return error;
}

export async function applySharedReinforcement(input, file = sharedFilePath()) {
  const match = String(input?.match ?? "").trim();
  const answer = String(input?.answer ?? "");
  const source = String(input?.source ?? "");
  const intent = typeof input?.intent === "string" && input.intent.trim() ? input.intent.trim().slice(0, 64) : "tema";
  const value = input?.value === "nao" ? "nao" : input?.value === "sim" ? "sim" : "";
  if (!/^[0-9a-f]{8}$/.test(match) || !value) {
    throw refuse("Evento de aprendizado inválido.");
  }
  if (!reinforcementAllowed(answer, source)) {
    throw refuse("Reforço recusado: a resposta precisa vir do acervo.");
  }
  const state = await readSharedFile(file);
  const delta = value === "sim" ? 2 : -3;
  const memory = state.memories.find((item) => item.match === match && item.answer === answer);
  if (memory) {
    memory.reward += delta;
    memory.uses += 1;
    memory.updatedAt = new Date().toISOString();
  } else {
    state.memories.unshift({
      match,
      intent,
      answer,
      source,
      reward: delta,
      uses: 1,
      updatedAt: new Date().toISOString(),
    });
  }
  const boost = state.boosts.find((item) => item.match === match && item.source === source);
  if (boost) boost.reward += delta;
  else state.boosts.unshift({ match, source, reward: delta });
  if (value === "nao") {
    state.gaps.unshift({
      id: `learn-${Date.now()}`,
      reason: GENERIC_GAP,
      createdAt: new Date().toISOString(),
    });
  }
  const next = publicShared(state);
  const serialized = `${JSON.stringify(next, null, 2)}\n`;
  if (/"query"|"normalized"|quais sao as regras/i.test(serialized)) {
    throw new Error("O arquivo público não pode guardar o texto da pergunta.");
  }
  await writeFile(file, serialized, "utf8");
  return next;
}

function arg(name) {
  const index = process.argv.indexOf(`--${name}`);
  return index >= 0 ? process.argv[index + 1] : "";
}

const invokedDirectly = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (invokedDirectly) {
  try {
    const next = await applySharedReinforcement({
      match: process.env.MATCH || arg("match"),
      intent: process.env.INTENT || arg("intent"),
      answer: process.env.ANSWER || arg("answer"),
      source: process.env.SOURCE || arg("source"),
      value: process.env.VALUE || arg("value"),
    });
    process.stdout.write(`${JSON.stringify({ ok: true, useful: next.memories.filter((item) => item.reward > 0).length })}\n`);
  } catch (error) {
    const status = error && typeof error === "object" && "status" in error ? Number(error.status) : 1;
    process.stderr.write(`${error instanceof Error ? error.message : "Não foi possível gravar o reforço."}\n`);
    process.exit(status === 400 ? 2 : 1);
  }
}
