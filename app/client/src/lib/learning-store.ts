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
  query: string;
  normalized: string;
  intent?: string;
  answer: string;
  source: string;
  reward: number;
  uses: number;
  updatedAt: string;
};

export type SourceBoost = {
  key: string;
  source: string;
  reward: number;
};

export type LearningGap = {
  id: string;
  query: string;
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
const memoryState: LearningState = { episodes: [], memories: [], boosts: [], gaps: [], aliases: [] };
let cachedState: LearningState | null = null;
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
    cachedState = { ...emptyState(), ...(JSON.parse(localStorage.getItem(KEY) ?? "null") ?? {}) };
    return cachedState;
  } catch {
    cachedState = emptyState();
    return cachedState;
  }
}

function writeLearning(state: LearningState) {
  const next = {
    episodes: state.episodes.slice(0, 1500),
    memories: state.memories.slice(0, 1200),
    boosts: state.boosts.slice(0, 1500),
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

function sync(event: Record<string, unknown>) {
  if (typeof fetch === "undefined") return;
  void fetch(assetUrl("/api/learning/event"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(event),
  }).catch(() => undefined);
}

export function recordEpisode(episode: LearningEpisode) {
  const state = readLearning();
  state.episodes = [episode, ...state.episodes.filter((item) => item.id !== episode.id)];
  writeLearning(state);
  sync({ kind: "episode", episode });
}

export function findMemory(normalized: string, intent?: string) {
  const state = readLearning();
  const exact = state.memories.find((item) => item.normalized === normalized && item.reward > 0 && (!intent || !item.intent || item.intent === intent));
  if (exact) return exact;
  const tokens = distinctiveTokens(normalized);
  if (tokens.size < 2) return null;
  return state.memories
    .filter((item) => item.reward > 0 && (!intent || !item.intent || item.intent === intent))
    .map((item) => {
      const other = distinctiveTokens(item.normalized);
      const overlap = [...tokens].filter((word) => other.has(word)).length;
      const union = new Set([...tokens, ...other]).size || 1;
      const queryCovered = [...tokens].every((word) => other.has(word));
      const memoryCovered = other.size > 0 && [...other].filter((word) => tokens.has(word)).length / other.size >= 0.7;
      const score = queryCovered && memoryCovered ? Math.max(overlap / union, 0.8) : overlap / union;
      return { item, score };
    })
    .filter((row) => row.score >= 0.75)
    .sort((a, b) => b.score - a.score || b.item.reward - a.item.reward)[0]?.item ?? null;
}

export function rejectedAnswers(normalized: string) {
  return readLearning()
    .memories
    .filter((item) => item.normalized === normalized && item.reward < 0)
    .map((item) => item.answer);
}

export function sourceBoost(normalized: string, source: string) {
  const key = `${normalized}::${source}`;
  return readLearning().boosts.find((item) => item.key === key)?.reward ?? 0;
}

export function expandQuery(query: string, normalized: string) {
  const alias = readLearning().aliases.find((item) => item.from === normalized && item.reward > 0 && item.to !== normalized);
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
  sync({ kind: "feedback", episodeId, value, episode });
  return episode;
}

export function learningSnapshot() {
  const state = readLearning();
  const feedbacks = state.memories.reduce((total, item) => total + item.uses, 0);
  const useful = state.memories.filter((item) => item.reward > 0).length;
  return {
    episodes: state.episodes.length,
    memories: state.memories.length,
    useful,
    gaps: state.gaps,
    recent: state.episodes.slice(0, 8),
    topMemories: [...state.memories].sort((a, b) => b.reward - a.reward).slice(0, 8),
    feedbacks,
  };
}

export function resetLearningForTests() {
  cachedState = null;
  writeLearning(emptyState());
}
