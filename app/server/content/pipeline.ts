/**
 * Pipeline de ingestão do acervo.
 * Fase 6: checksum, storage privado, extração por página, trechos e sugestão editorial.
 * Publicação automática é proibida.
 */

export type IngestResult = {
  documentId: string;
  checksumSha256: string;
  pageCount: number;
  suggestedCards: number;
  published: false;
};

export async function ingestOriginal(_storageKey: string): Promise<IngestResult> {
  throw new Error("Ingestão do acervo entra na Fase 6. Nenhum original é publicado automaticamente.");
}
