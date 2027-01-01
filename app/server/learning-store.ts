import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";
import { matchKey, reinforcementAllowed } from "./acervo-source";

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
  query?: string;
  reason: string;
  createdAt: string;
};

export type SharedLearningState = {
  memories: LearningMemory[];
  boosts: SourceBoost[];
  gaps: LearningGap[];
  aliases: { from: string; to: string; reward: number }[];
};

export type LearningEvent = {
  kind: "episode" | "feedback";
  episodeId?: string;
  value?: "sim" | "nao";
  episode?: LearningEpisode;
};

const GENERIC_GAP = "A pessoa marcou Ainda não. A resposta anterior não resolveu a dúvida.";
const LIMITS = { memories: 200, boosts: 300, gaps: 80, aliases: 80, events: 2000 };

function dataDir() {
  return process.env.LEARNING_DATA_DIR || path.resolve(process.cwd(), "data");
}

function eventsFile() {
  return path.join(dataDir(), "learning-events.json");
}

function sharedFile() {
  return path.join(dataDir(), "learning-shared.json");
}

function emptyShared(): SharedLearningState {
  return { memories: [], boosts: [], gaps: [], aliases: [] };
}

function newId() {
  return `learn-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

let queue: Promise<unknown> = Promise.resolve();

function enqueue<T>(work: () => Promise<T>): Promise<T> {
  const run = queue.then(work, work);
  queue = run.then(() => undefined, () => undefined);
  return run;
}

async function readJson<T>(file: string, fallback: T): Promise<T> {
  try {
    return JSON.parse(await readFile(file, "utf8")) as T;
  } catch {
    return fallback;
  }
}

async function writeJson(file: string, value: unknown) {
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, JSON.stringify(value, null, 2), "utf8");
}

function asEpisode(input: unknown): LearningEpisode | null {
  if (!input || typeof input !== "object") return null;
  const value = input as Record<string, unknown>;
  if (typeof value.id !== "string" || typeof value.query !== "string" || typeof value.answer !== "string") return null;
  const normalized = typeof value.normalized === "string" && value.normalized.trim()
    ? value.normalized
    : value.query.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
  return {
    id: value.id.slice(0, 80),
    query: value.query.slice(0, 500),
    normalized: normalized.slice(0, 255),
    intent: typeof value.intent === "string" ? value.intent.slice(0, 64) : "tema",
    answer: value.answer.slice(0, 2000),
    source: typeof value.source === "string" ? value.source.slice(0, 255) : "",
    critiqueOk: Boolean(value.critiqueOk),
    createdAt: typeof value.createdAt === "string" ? value.createdAt : new Date().toISOString(),
  };
}

export function parseLearningEvent(input: unknown): LearningEvent | null {
  if (!input || typeof input !== "object") return null;
  const value = input as Record<string, unknown>;
  if (value.kind !== "episode" && value.kind !== "feedback") return null;
  const episode = value.episode === undefined ? undefined : asEpisode(value.episode);
  if (value.kind === "episode" && !episode) return null;
  if (value.kind === "feedback") {
    if (value.value !== "sim" && value.value !== "nao") return null;
    if (!episode && typeof value.episodeId !== "string") return null;
  }
  return {
    kind: value.kind,
    episodeId: typeof value.episodeId === "string" ? value.episodeId.slice(0, 80) : episode?.id,
    value: value.value === "sim" || value.value === "nao" ? value.value : undefined,
    episode: episode ?? undefined,
  };
}

function storedEvent(event: LearningEvent): LearningEvent {
  if (!event.episode) return event;
  const { query: _query, ...episode } = event.episode;
  return { ...event, episode: { ...episode, query: "" } };
}

function applyFeedbackToState(state: SharedLearningState, episode: LearningEpisode, value: "sim" | "nao") {
  const delta = value === "sim" ? 2 : -3;
  const memory = state.memories.find((item) => item.normalized === episode.normalized && item.answer === episode.answer);
  if (memory) {
    memory.reward += delta;
    memory.uses += 1;
    memory.updatedAt = new Date().toISOString();
  } else {
    state.memories.unshift({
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
      id: newId(),
      reason: GENERIC_GAP,
      createdAt: new Date().toISOString(),
    });
  }
  state.memories = state.memories.slice(0, LIMITS.memories);
  state.boosts = state.boosts.slice(0, LIMITS.boosts);
  state.gaps = state.gaps.slice(0, LIMITS.gaps);
  state.aliases = state.aliases.slice(0, LIMITS.aliases);
}

function rebuildShared(events: LearningEvent[]): SharedLearningState {
  const state = emptyShared();
  const episodes = new Map<string, LearningEpisode>();
  for (const event of [...events].reverse()) {
    if (event.episode) episodes.set(event.episode.id, event.episode);
    if (event.kind !== "feedback" || !event.value) continue;
    const episode = event.episode ?? (event.episodeId ? episodes.get(event.episodeId) : undefined);
    if (!reinforcementAllowed(episode)) continue;
    applyFeedbackToState(state, episode, event.value);
  }
  return state;
}

async function readEvents(): Promise<LearningEvent[]> {
  return readJson<LearningEvent[]>(eventsFile(), []);
}

async function readShared(): Promise<SharedLearningState> {
  const stored = await readJson<SharedLearningState | null>(sharedFile(), null);
  if (stored && Array.isArray(stored.memories)) {
    return { ...emptyShared(), ...stored };
  }
  return rebuildShared(await readEvents());
}

export async function saveLearningEvent(event: LearningEvent) {
  return enqueue(async () => {
    if (event.kind === "feedback" && event.episode && !reinforcementAllowed(event.episode)) {
      const error = new Error("Reforço recusado: a resposta precisa vir do acervo.") as Error & { status: number };
      error.status = 400;
      throw error;
    }
    if (event.kind === "episode" && event.episode && !reinforcementAllowed(event.episode)) {
      return event;
    }
    const events = [storedEvent(event), ...(await readEvents())].slice(0, LIMITS.events);
    const shared = await readShared();
    if (event.kind === "feedback" && event.value) {
      const episode = event.episode ?? (event.episodeId ? events.find((item) => item.episode?.id === event.episodeId)?.episode : undefined);
      if (!reinforcementAllowed(episode)) {
        const error = new Error("Reforço recusado: a resposta precisa vir do acervo.") as Error & { status: number };
        error.status = 400;
        throw error;
      }
      applyFeedbackToState(shared, episode, event.value);
    }
    await writeJson(eventsFile(), events);
    await writeJson(sharedFile(), shared);
    return event;
  });
}

export async function listLearningEvents() {
  return (await readEvents()).map((event) => storedEvent(event));
}

export async function readSharedLearning(): Promise<SharedLearningState> {
  return enqueue(() => readShared());
}

export function summarizeShared(state: SharedLearningState) {
  const memories = state.memories.map(({ query: _query, normalized, ...item }) => ({
    ...item,
    match: matchKey(normalized ?? ""),
  }));
  const gaps = state.gaps.map(({ query: _query, ...item }) => item);
  const useful = memories.filter((item) => item.reward > 0).length;
  const feedbacks = memories.reduce((total, item) => total + item.uses, 0);
  return {
    memories,
    boosts: state.boosts.map((item) => ({
      match: matchKey(item.key.split("::")[0] ?? ""),
      source: item.source,
      reward: item.reward,
    })),
    gaps,
    aliases: [],
    useful,
    feedbacks,
    rejected: memories.filter((item) => item.reward < 0).length,
  };
}
