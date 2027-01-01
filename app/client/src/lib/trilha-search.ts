import { type AcervoHit } from "@/lib/acervo-search";
import { runTrilhaAI } from "@/lib/ai-runtime";
import type { BuiltAnswer } from "@/lib/clarify";

export type WebHit = {
  title: string;
  excerpt: string;
  url: string;
  source: string;
};

export type TrilhaSearchResult = {
  answer: BuiltAnswer | null;
  hits: AcervoHit[];
  web: WebHit[];
  episodeId: string | null;
  intent: string;
  fromMemory: boolean;
};

export async function searchTrilha(query: string): Promise<TrilhaSearchResult> {
  const local = await runTrilhaAI(query);
  return { answer: local.answer, hits: local.hits, web: [], episodeId: local.episodeId, intent: local.intent, fromMemory: local.fromMemory };
}
