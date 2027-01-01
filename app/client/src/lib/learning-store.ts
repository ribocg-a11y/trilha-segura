import { assetUrl } from "./asset-url";

export type LearningEpisode = {
  id: string;
  query: string;
  normalized: string;
  intent: string;
  answer: string;
  source: string;
  critiqueOk: boolean;
  createdAt: string;
};

export type LearningMemory = {
  query?: string;
  normalized?: string;
  match?: string;
  intent?: string;
  answer: string;
  source: string;
  reward: number;
  uses: number;
  updatedAt: string;
};

export type SourceBoost = {
  key?: string;
  match?: string;
  source: string;
  reward: number;
};

export type LearningGap = {
  id: string;
  query?: string;
  reason: string;
  createdAt: string;
};

export type LearningState = {
  episodes: LearningEpisode[];
  memories: LearningMemory[];
  boosts: SourceBoost[];
  gaps: LearningGap[];
  aliases: { from: string; to: string; reward: number }[];
};

const KEY = "trilha-learning";
const SHEET_HEADERS = ["match", "answer", "source", "reward", "uses", "time"];
const memoryState: LearningState = { episodes: [], memories: [], boosts: [], gaps: [], aliases: [] };
let cachedState: LearningState | null = null;
let sharedState: LearningState = emptyState();
let pendingSync: Promise<void> = Promise.resolve();
let sheetConfig: { webAppUrl: string; csvUrl: string } | null = null;
const GENERIC = new Set(["para", "preciso", "precisa", "trabalho", "contratada", "vazante", "nexa", "campo", "frente", "servico", "documento", "significa", "significado", "comecar", "quando", "sobre", "dizer", "falar", "explica", "explique"]);

function emptyState(): LearningState {
  return { episodes: [], memories: [], boosts: [], gaps: [], aliases: [] };
}

function canUseStorage() {
  try {
    return typeof localStorage !== "undefined" && typeof localStorage.getItem === "function";
  } catch {
    return false;
  }
}

function viteEnv() {
  return typeof import.meta !== "undefined" ? (import.meta as { env?: Record<string, string | undefined> }).env : undefined;
}

function configuredLearningBase() {
  const fromVite = viteEnv()?.VITE_LEARNING_API?.trim();
  const fromProcess = typeof process !== "undefined" ? process.env.LEARNING_API_URL?.trim() || process.env.VITE_LEARNING_API?.trim() : "";
  return (fromVite || fromProcess || "").replace(/\/$/, "");
}

function configuredSheetApi() {
  const fromVite = viteEnv()?.VITE_LEARNING_SHEET_API?.trim();
  const fromProcess = typeof process !== "undefined" ? process.env.LEARNING_SHEET_API?.trim() || process.env.VITE_LEARNING_SHEET_API?.trim() : "";
  return (fromVite || fromProcess || "").replace(/\/$/, "");
}

function configuredSheetCsv() {
  const fromVite = viteEnv()?.VITE_LEARNING_SHEET_CSV?.trim();
  const fromProcess = typeof process !== "undefined" ? process.env.LEARNING_SHEET_CSV?.trim() || process.env.VITE_LEARNING_SHEET_CSV?.trim() : "";
  return (fromVite || fromProcess || "").trim();
}

function sheetActionUrl(base: string, action: string) {
  return `${base}${base.includes("?") ? "&" : "?"}action=${encodeURIComponent(action)}`;
}

async function loadSheetConfig() {
  if (sheetConfig) return sheetConfig;
  let webAppUrl = configuredSheetApi();
  let csvUrl = configuredSheetCsv();
  if (typeof fetch !== "undefined") {
    try {
      const response = await fetch(assetUrl("/learning-sheet.json"));
      if (response.ok) {
        const payload = await response.json() as { webAppUrl?: string; csvUrl?: string };
        webAppUrl = webAppUrl || String(payload.webAppUrl ?? "").trim().replace(/\/$/, "");
        csvUrl = csvUrl || String(payload.csvUrl ?? "").trim();
      }
    } catch {
      // Sem o arquivo, a busca segue com a variável de ambiente ou com o serviço anterior.
    }
  }
  sheetConfig = { webAppUrl, csvUrl };
  return sheetConfig;
}

function parseCsv(text: string) {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  const source = text.replace(/^\uFEFF/, "");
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
  return rows.filter((item) => item.some((value) => value.trim() !== ""));
}

function memoriesFromCsv(text: string): LearningMemory[] {
  const rows = parseCsv(text);
  if (!rows.length) return [];
  const header = rows[0].map((item) => item.trim());
  if (SHEET_HEADERS.some((name, index) => header[index] !== name)) return [];
  return rows.slice(1).flatMap((row) => {
    const match = String(row[0] ?? "").trim();
    const answer = String(row[1] ?? "").trim();
    const source = String(row[2] ?? "").trim();
    if (!match || !answer || !source) return [];
    return [{
      match,
      answer,
      source,
      reward: Number(row[3] ?? 0),
      uses: Number(row[4] ?? 0),
      updatedAt: String(row[5] ?? ""),
    }];
  });
}

function applySharedPayload(payload: Partial<LearningState>) {
  sharedState = {
    episodes: [],
    memories: Array.isArray(payload.memories) ? payload.memories : [],
    boosts: Array.isArray(payload.boosts) ? payload.boosts : [],
    gaps: Array.isArray(payload.gaps) ? payload.gaps : [],
    aliases: Array.isArray(payload.aliases) ? payload.aliases : [],
  };
}

export function learningApiUrl(path: string) {
  const remote = configuredLearningBase();
  const normalized = path.startsWith("/") ? path : `/${path}`;
  if (remote) return `${remote}${normalized}`;
  return assetUrl(normalized);
}

export function newLearningId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") return crypto.randomUUID();
  return `learn-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function readLearning(): LearningState {
  if (cachedState) return cachedState;
  if (!canUseStorage()) {
    cachedState = memoryState;
    return cachedState;
  }
  try {
    const stored = { ...emptyState(), ...(JSON.parse(localStorage.getItem(KEY) ?? "null") ?? {}) };
    cachedState = stored;
    return stored;
  } catch {
    const fallback = emptyState();
    cachedState = fallback;
    return fallback;
  }
}

function writeLearning(state: LearningState) {
  const next = {
    episodes: state.episodes.slice(0, 3000),
    memories: [...state.memories]
      .sort((a, b) => b.reward - a.reward || b.uses - a.uses || String(b.updatedAt).localeCompare(String(a.updatedAt)))
      .slice(0, 3000),
    boosts: state.boosts.slice(0, 3000),
    gaps: state.gaps.slice(0, 400),
    aliases: state.aliases.slice(0, 400),
  };
  cachedState = next;
  if (!canUseStorage()) {
    memoryState.episodes = next.episodes;
    memoryState.memories = next.memories;
    memoryState.boosts = next.boosts;
    memoryState.gaps = next.gaps;
    memoryState.aliases = next.aliases;
    return;
  }
  localStorage.setItem(KEY, JSON.stringify(next));
}

function distinctiveTokens(normalized: string) {
  return new Set(normalized.split(" ").filter((word) => word.length >= 4 && !GENERIC.has(word)));
}

export function matchKey(normalized: string) {
  let hash = 2166136261;
  for (let i = 0; i < normalized.length; i += 1) {
    hash ^= normalized.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(16).padStart(8, "0");
}

function sameQuestion(item: { normalized?: string; match?: string }, normalized: string) {
  if (item.normalized) return item.normalized === normalized;
  return item.match === matchKey(normalized);
}

function memoryKey(item: { normalized?: string; match?: string; answer: string }) {
  return `${item.normalized || item.match || ""}::${item.answer}`;
}

function mergedMemories() {
  const local = readLearning().memories;
  const localKeys = new Set(local.map(memoryKey));
  return [...local, ...sharedState.memories.filter((item) => !localKeys.has(memoryKey(item)))];
}

function mergedBoosts() {
  const local = readLearning().boosts;
  const localKeys = new Set(local.map((item) => item.key));
  return [...local, ...sharedState.boosts.filter((item) => !item.key || !localKeys.has(item.key))];
}

function mergedAliases() {
  const local = readLearning().aliases;
  const localKeys = new Set(local.map((item) => item.from));
  return [...local, ...sharedState.aliases.filter((item) => !localKeys.has(item.from))];
}

function sheetSimPayload(event: Record<string, unknown>) {
  if (event.kind !== "feedback" || event.value !== "sim") return null;
  const episode = event.episode as { normalized?: string; match?: string; answer?: string; source?: string } | undefined;
  if (!episode?.answer || !episode.source) return null;
  const match = episode.match || (episode.normalized ? matchKey(episode.normalized) : "");
  if (!match) return null;
  return { value: "sim" as const, match, answer: episode.answer, source: episode.source };
}

function sync(event: Record<string, unknown>) {
  if (typeof fetch === "undefined") return pendingSync;
  pendingSync = pendingSync
    .then(async () => {
      const sheet = await loadSheetConfig();
      if (sheet.webAppUrl) {
        const payload = sheetSimPayload(event);
        if (!payload) return;
        await fetch(sheet.webAppUrl, {
          method: "POST",
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify(payload),
        });
        return;
      }
      await fetch(learningApiUrl("/api/learning/event"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(event),
      });
    })
    .then(() => undefined)
    .catch(() => undefined);
  return pendingSync;
}

export async function flushLearningSync() {
  await pendingSync;
}

export async function loadSharedLearning() {
  if (typeof fetch === "undefined") return sharedState;
  try {
    const sheet = await loadSheetConfig();
    if (sheet.webAppUrl) {
      const response = await fetch(sheetActionUrl(sheet.webAppUrl, "shared"));
      if (!response.ok) return sharedState;
      applySharedPayload(await response.json() as Partial<LearningState>);
      return sharedState;
    }
    if (sheet.csvUrl) {
      const response = await fetch(sheet.csvUrl);
      if (!response.ok) return sharedState;
      const memories = memoriesFromCsv(await response.text());
      applySharedPayload({
        memories,
        boosts: memories.map((item) => ({ match: item.match, source: item.source, reward: item.reward })),
      });
      return sharedState;
    }
    const response = await fetch(learningApiUrl("/api/learning/shared"));
    if (!response.ok) return sharedState;
    applySharedPayload(await response.json() as Partial<LearningState>);
  } catch {
    // Sem a planilha ou o serviço, a busca segue com a memória deste aparelho.
  }
  return sharedState;
}

export function recordEpisode(episode: LearningEpisode) {
  const state = readLearning();
  state.episodes = [episode, ...state.episodes.filter((item) => item.id !== episode.id)];
  writeLearning(state);
  void sync({ kind: "episode", episode });
}

export function findMemory(normalized: string, intent?: string) {
  const memories = mergedMemories();
  const exact = memories.find((item) => sameQuestion(item, normalized) && item.reward > 0 && (!intent || !item.intent || item.intent === intent));
  if (exact) return exact;
  const tokens = distinctiveTokens(normalized);
  if (tokens.size < 2) return null;
  return memories
    .filter((item) => item.normalized && item.reward > 0 && (!intent || !item.intent || item.intent === intent))
    .map((item) => {
      const other = distinctiveTokens(item.normalized ?? "");
      const overlap = [...tokens].filter((word) => other.has(word)).length;
      const union = new Set([...tokens, ...other]).size || 1;
      const queryCovered = [...tokens].every((word) => other.has(word));
      const memoryCovered = other.size >= 2 && [...other].every((word) => tokens.has(word));
      const score = memoryCovered || (queryCovered && other.size > 0 && [...other].filter((word) => tokens.has(word)).length / other.size >= 0.7)
        ? Math.max(overlap / union, 0.8)
        : overlap / union;
      return { item, score };
    })
    .filter((row) => row.score >= 0.75)
    .sort((a, b) => b.score - a.score || b.item.reward - a.item.reward)[0]?.item ?? null;
}

export function rejectedAnswers(normalized: string) {
  return mergedMemories()
    .filter((item) => sameQuestion(item, normalized) && item.reward < 0)
    .map((item) => item.answer);
}

export function sourceBoost(normalized: string, source: string) {
  const key = `${normalized}::${source}`;
  const match = matchKey(normalized);
  return mergedBoosts().find((item) => item.key === key || (item.match === match && item.source === source))?.reward ?? 0;
}

export function expandQuery(query: string, normalized: string) {
  const alias = mergedAliases().find((item) => item.from === normalized && item.reward > 0 && item.to !== normalized);
  return alias ? `${query} ${alias.to}` : query;
}

export function applyFeedback(episodeId: string, value: "sim" | "nao") {
  const state = readLearning();
  const episode = state.episodes.find((item) => item.id === episodeId);
  if (!episode) return null;
  const delta = value === "sim" ? 2 : -3;
  const memory = state.memories.find((item) => item.normalized === episode.normalized && item.answer === episode.answer);
  if (memory) {
    memory.reward += delta;
    memory.uses += 1;
    memory.updatedAt = new Date().toISOString();
  } else {
    state.memories.unshift({
      query: episode.query,
      normalized: episode.normalized,
      intent: episode.intent,
      answer: episode.answer,
      source: episode.source,
      reward: delta,
      uses: 1,
      updatedAt: new Date().toISOString(),
    });
  }
  const boostKey = `${episode.normalized}::${episode.source}`;
  const boost = state.boosts.find((item) => item.key === boostKey);
  if (boost) boost.reward += delta;
  else state.boosts.unshift({ key: boostKey, source: episode.source, reward: delta });
  if (value === "sim") {
    const alias = state.aliases.find((item) => item.from === episode.normalized);
    if (alias) alias.reward += 1;
    else state.aliases.unshift({ from: episode.normalized, to: episode.normalized, reward: 1 });
  } else {
    state.gaps.unshift({
      id: newLearningId(),
      query: episode.query,
      reason: "A pessoa marcou Ainda não. A resposta anterior não resolveu a dúvida.",
      createdAt: new Date().toISOString(),
    });
  }
  writeLearning(state);
  void sync({ kind: "feedback", episodeId, value, episode });
  return episode;
}

export function learningSnapshot() {
  const state = readLearning();
  const memories = mergedMemories();
  const feedbacks = memories.reduce((total, item) => total + item.uses, 0);
  const useful = memories.filter((item) => item.reward > 0).length;
  return {
    episodes: state.episodes.length,
    memories: memories.length,
    useful,
    gaps: [...state.gaps, ...sharedState.gaps.filter((gap) => !state.gaps.some((item) => item.id === gap.id))],
    recent: state.episodes.slice(0, 8),
    topMemories: [...memories].sort((a, b) => b.reward - a.reward).slice(0, 8),
    feedbacks,
    sharedUseful: sharedState.memories.filter((item) => item.reward > 0).length,
  };
}

export function resetLearningForTests() {
  cachedState = null;
  sharedState = emptyState();
  pendingSync = Promise.resolve();
  sheetConfig = null;
  writeLearning(emptyState());
}
