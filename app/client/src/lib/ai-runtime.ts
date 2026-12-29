import { answerFromHits, loadAcervoIndex, normalizeSearch, searchPages, type AcervoHit, type AcervoPage } from "./acervo-search";
import { critiqueAnswer } from "./ai-constitution";
import type { BuiltAnswer } from "./clarify";
import { applyFeedback, expandQuery, findMemory, newLearningId, recordEpisode, rejectedAnswers, sourceBoost } from "./learning-store";

export type AIResult = {
  answer: BuiltAnswer | null;
  hits: AcervoHit[];
  episodeId: string | null;
  intent: string;
  critique: string[];
  fromMemory: boolean;
};

function intentOf(query: string) {
  const normalized = normalizeSearch(query);
  if (normalized.includes("treinamento")) return "treinamento";
  if (/\bepis?\b/.test(normalized)) return "epi";
  if (/\b(apr|aso|pet|epi|pae|pgr|pcmso|ltcat|art|cnh|hpi|frms|siclope|dds|pt|ptq)\b/.test(normalized) || /nr\s*-?\s*\d+/.test(normalized)) return "sigla";
  if (/[a-z]{2,4}(?:-[a-z0-9]{1,4}){2,}/.test(normalized) || normalized.includes("anexo")) return "documento";
  if (normalized.includes("prazo")) return "prazo";
  return "tema";
}

function rerank(hits: AcervoHit[], normalized: string) {
  return [...hits]
    .map((hit) => ({ ...hit, score: hit.score + sourceBoost(normalized, `${hit.codigo} p.${hit.pagina}`) * 8 }))
    .sort((a, b) => b.score - a.score);
}

function sourceText(hits: AcervoHit[]) {
  return hits.map((hit) => hit.texto).join(" ");
}

function buildFromMemory(query: string, memory: { answer: string; source: string }): BuiltAnswer {
  return {
    key: `memory-${memory.source}`,
    label: query,
    type: "Memória validada",
    answer: memory.answer,
    action: "",
    checks: [],
    source: {
      title: memory.source,
      page: "uso anterior",
      revision: "Memória do piloto",
      validity: "Resposta já marcada como útil",
      owner: "Nexa",
      status: "recebida",
    },
  };
}

export function rememberAnswer(query: string, intent: string, answer: BuiltAnswer, critiqueOk: boolean) {
  const episodeId = newLearningId();
  recordEpisode({
    id: episodeId,
    query,
    normalized: normalizeSearch(query),
    intent,
    answer: answer.answer,
    source: `${answer.source.title} ${answer.source.page}`.trim(),
    critiqueOk,
    createdAt: new Date().toISOString(),
  });
  return episodeId;
}

function chooseAnswer(query: string, hits: AcervoHit[], rejected: string[]) {
  const candidates = [answerFromHits(query, hits), ...hits.slice(1, 4).map((hit) => answerFromHits(query, [hit, ...hits.filter((item) => item.id !== hit.id)]))];
  for (const candidate of candidates) {
    if (!candidate.answer || rejected.includes(candidate.answer)) continue;
    const critique = critiqueAnswer(query, candidate.answer, sourceText(hits));
    if (critique.ok) return { answer: candidate, critique };
  }
  const fallback = candidates.find((item) => item.answer && !rejected.includes(item.answer)) ?? candidates[0];
  return { answer: fallback, critique: critiqueAnswer(query, fallback?.answer ?? null, sourceText(hits)) };
}

export function runTrilhaAIFromPages(query: string, pages: AcervoPage[]): AIResult {
  const normalized = normalizeSearch(query);
  const intent = intentOf(query);
  const expanded = expandQuery(query, normalized);
  const hits = rerank(searchPages(pages, expanded), normalized);
  const rejected = rejectedAnswers(normalized);
  const memory = findMemory(normalized, intent);
  if (memory && !rejected.includes(memory.answer)) {
    const critique = critiqueAnswer(query, memory.answer, `${sourceText(hits)} ${memory.answer}`);
    if (critique.ok || memory.reward >= 2) {
      const answer = buildFromMemory(query, memory);
      return { answer, hits, episodeId: rememberAnswer(query, intent, answer, true), intent, critique: [], fromMemory: true };
    }
  }
  if (!hits.length) return { answer: null, hits, episodeId: null, intent, critique: ["sem_fonte"], fromMemory: false };
  const chosen = chooseAnswer(query, hits, rejected);
  if (!chosen.answer) return { answer: null, hits, episodeId: null, intent, critique: chosen.critique.issues, fromMemory: false };
  return {
    answer: chosen.answer,
    hits,
    episodeId: rememberAnswer(query, intent, chosen.answer, chosen.critique.ok),
    intent,
    critique: chosen.critique.issues,
    fromMemory: false,
  };
}

export async function runTrilhaAI(query: string): Promise<AIResult> {
  const index = await loadAcervoIndex().catch(() => ({ pages: [] as AcervoPage[] }));
  return runTrilhaAIFromPages(query, index.pages);
}

export async function retryAfterRejection(query: string, episodeId: string | null, rejectedAnswer: string) {
  if (episodeId) applyFeedback(episodeId, "nao");
  const index = await loadAcervoIndex().catch(() => ({ pages: [] as AcervoPage[] }));
  const normalized = normalizeSearch(query);
  const hits = rerank(searchPages(index.pages, query), normalized);
  const chosen = chooseAnswer(query, hits, [rejectedAnswer, ...rejectedAnswers(normalized)]);
  if (!chosen.answer || chosen.answer.answer === rejectedAnswer) return null;
  return {
    answer: chosen.answer,
    episodeId: rememberAnswer(query, intentOf(query), chosen.answer, chosen.critique.ok),
  };
}

export function confirmUseful(episodeId: string | null) {
  if (episodeId) applyFeedback(episodeId, "sim");
}
