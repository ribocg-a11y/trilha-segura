import { answerFromHits, correctQuery, hitCoversQuery, isAsoValidityQuery, loadAcervoIndex, normalizeSearch, queryContentTerms, queryHasAnchor, queryTerms, searchPages, stripFillers, textCoversQuery, type AcervoHit, type AcervoPage } from "./acervo-search";
import { critiqueAnswer } from "./ai-constitution";
import type { BuiltAnswer } from "./clarify";
import { applyFeedback, expandQuery, findMemory, flushLearningSync, loadSharedLearning, newLearningId, recordEpisode, rejectedAnswers, sourceBoost } from "./learning-store";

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
      revision: "Memória do uso",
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

function answerFitsQuery(query: string, answer: BuiltAnswer, hits: AcervoHit[]) {
  if (!answer.answer || hits.length === 0) return false;
  if (!hits.some((hit) => hitCoversQuery(hit, query))) return false;
  const hay = `${answer.answer} ${answer.source.title} ${hits.map((hit) => `${hit.texto} ${hit.titulo} ${hit.codigo}`).join(" ")}`;
  if (queryHasAnchor(query)) {
    if (isAsoValidityQuery(query)) return true;
    const acronyms = queryTerms(query).acronyms;
    if (acronyms.length) {
      const answerHay = normalizeSearch(`${answer.answer} ${answer.source.title}`);
      const packed = answerHay.replace(/\s+/g, "");
      const covered = acronyms.some((acronym) => {
        const spaced = acronym.replace(/^([a-z]+)(\d+)$/, "$1 $2");
        return answerHay.includes(acronym) || answerHay.includes(spaced) || packed.includes(acronym);
      });
      if (!covered) return false;
    }
    const leftover = queryContentTerms(query).filter((term) => term.length >= 6);
    if (leftover.length && leftover.every((term) => !textCoversQuery(hay, term))) return false;
    return true;
  }
  if (queryContentTerms(query).length <= 3) return true;
  return textCoversQuery(hay, query);
}

function chooseAnswer(query: string, hits: AcervoHit[], rejected: string[]) {
  const candidates = [answerFromHits(query, hits), ...hits.slice(1, 4).map((hit) => answerFromHits(query, [hit, ...hits.filter((item) => item.id !== hit.id)]))];
  for (const candidate of candidates) {
    if (!candidate.answer || rejected.includes(candidate.answer)) continue;
    if (!answerFitsQuery(query, candidate, hits)) continue;
    const critique = critiqueAnswer(query, candidate.answer, sourceText(hits));
    if (critique.ok) return { answer: candidate, critique };
  }
  const fallback = candidates.find((item) => item.answer && !rejected.includes(item.answer) && answerFitsQuery(query, item, hits));
  if (!fallback) return { answer: null, critique: { ok: false, issues: ["fora_do_assunto"], grounded: 0 } };
  return { answer: fallback, critique: critiqueAnswer(query, fallback.answer, sourceText(hits)) };
}

export function runTrilhaAIFromPages(query: string, pages: AcervoPage[]): AIResult {
  query = correctQuery(stripFillers(query), pages);
  const normalized = normalizeSearch(query);
  const intent = intentOf(query);
  const expanded = expandQuery(query, normalized);
  const hits = rerank(searchPages(pages, expanded), normalized);
  const rejected = rejectedAnswers(normalized);
  const memory = findMemory(normalized, intent);
  if (memory && !rejected.includes(memory.answer)) {
    const critique = critiqueAnswer(query, memory.answer, `${sourceText(hits)} ${memory.answer}`);
    const memoryAnswer = buildFromMemory(query, memory);
    if ((critique.ok || memory.reward >= 2) && answerFitsQuery(query, memoryAnswer, hits)) {
      return { answer: memoryAnswer, hits, episodeId: rememberAnswer(query, intent, memoryAnswer, true), intent, critique: [], fromMemory: true };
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
  await loadSharedLearning();
  const index = await loadAcervoIndex().catch(() => ({ pages: [] as AcervoPage[] }));
  return runTrilhaAIFromPages(query, index.pages);
}

export async function retryAfterRejection(query: string, episodeId: string | null, rejectedAnswer: string) {
  if (episodeId) applyFeedback(episodeId, "nao");
  await flushLearningSync();
  await loadSharedLearning();
  const index = await loadAcervoIndex().catch(() => ({ pages: [] as AcervoPage[] }));
  query = correctQuery(stripFillers(query), index.pages);
  const normalized = normalizeSearch(query);
  const hits = rerank(searchPages(index.pages, query), normalized);
  const chosen = chooseAnswer(query, hits, [rejectedAnswer, ...rejectedAnswers(normalized)]);
  if (!chosen.answer || chosen.answer.answer === rejectedAnswer) return null;
  return {
    answer: chosen.answer,
    episodeId: rememberAnswer(query, intentOf(query), chosen.answer, chosen.critique.ok),
  };
}

export async function confirmUseful(episodeId: string | null) {
  if (episodeId) applyFeedback(episodeId, "sim");
  await flushLearningSync();
}
