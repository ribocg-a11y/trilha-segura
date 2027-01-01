import { sql } from "./db.js";

const GENERIC_GAP = "A pessoa marcou Ainda não. A resposta anterior não resolveu a dúvida.";

function emptyShared() {
  return { memories: [], boosts: [], gaps: [], aliases: [] };
}

function newId() {
  return `learn-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function asEpisode(input) {
  if (!input || typeof input !== "object") return null;
  if (typeof input.id !== "string" || typeof input.query !== "string" || typeof input.answer !== "string") return null;
  const normalized = typeof input.normalized === "string" && input.normalized.trim()
    ? input.normalized
    : input.query.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
  return {
    id: input.id.slice(0, 80),
    query: input.query.slice(0, 500),
    normalized: normalized.slice(0, 255),
    intent: typeof input.intent === "string" ? input.intent.slice(0, 64) : "tema",
    answer: input.answer.slice(0, 2000),
    source: typeof input.source === "string" ? input.source.slice(0, 255) : "",
    critiqueOk: Boolean(input.critiqueOk),
    createdAt: typeof input.createdAt === "string" ? input.createdAt : new Date().toISOString(),
  };
}

export function parseLearningEvent(input) {
  if (!input || typeof input !== "object") return null;
  if (input.kind !== "episode" && input.kind !== "feedback") return null;
  const episode = input.episode === undefined ? undefined : asEpisode(input.episode);
  if (input.kind === "episode" && !episode) return null;
  if (input.kind === "feedback") {
    if (input.value !== "sim" && input.value !== "nao") return null;
    if (!episode && typeof input.episodeId !== "string") return null;
  }
  return {
    kind: input.kind,
    episodeId: typeof input.episodeId === "string" ? input.episodeId.slice(0, 80) : episode?.id,
    value: input.value === "sim" || input.value === "nao" ? input.value : undefined,
    episode: episode ?? undefined,
  };
}

function applyFeedbackToState(state, episode, value) {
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
      id: newId(),
      query: episode.query,
      reason: GENERIC_GAP,
      createdAt: new Date().toISOString(),
    });
  }
  state.memories = state.memories.slice(0, 1200);
  state.boosts = state.boosts.slice(0, 1500);
  state.gaps = state.gaps.slice(0, 400);
  state.aliases = state.aliases.slice(0, 400);
}

async function readShared() {
  const rows = await sql("select state from learning_shared where id = $1", [1]);
  const stored = rows[0]?.state;
  if (stored && Array.isArray(stored.memories)) return { ...emptyShared(), ...stored };
  return emptyShared();
}

export async function saveLearningEvent(event) {
  await sql("insert into learning_events (payload) values ($1::jsonb)", [JSON.stringify(event)]);
  const shared = await readShared();
  if (event.kind === "feedback" && event.value) {
    let episode = event.episode;
    if (!episode && event.episodeId) {
      const rows = await sql(
        "select payload from learning_events where payload->'episode'->>'id' = $1 order by id desc limit 1",
        [event.episodeId],
      );
      episode = rows[0]?.payload?.episode;
    }
    if (episode) applyFeedbackToState(shared, episode, event.value);
  }
  await sql(
    "insert into learning_shared (id, state, updated_at) values (1, $1::jsonb, now()) on conflict (id) do update set state = excluded.state, updated_at = now()",
    [JSON.stringify(shared)],
  );
  return event;
}

export async function readSharedLearning() {
  return readShared();
}

export function summarizeShared(state) {
  const useful = state.memories.filter((item) => item.reward > 0).length;
  const feedbacks = state.memories.reduce((total, item) => total + item.uses, 0);
  return {
    memories: state.memories,
    boosts: state.boosts,
    gaps: state.gaps,
    aliases: state.aliases,
    useful,
    feedbacks,
    rejected: state.memories.filter((item) => item.reward < 0).length,
  };
}
