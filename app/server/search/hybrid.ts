/**
 * Busca híbrida: lexical + semântica, com filtro de vigência e citação obrigatória.
 * Fase 6 liga o índice lexical. Fase 7 liga embeddings e reranking.
 */

export type SearchHit = {
  cardId: string;
  score: number;
  sourceDocumentId: string;
  citation: string;
};

export async function searchPublished(_query: string): Promise<SearchHit[]> {
  throw new Error("Busca no acervo entra nas Fases 6 e 7. Sem fonte vigente não há orientação atual.");
}
