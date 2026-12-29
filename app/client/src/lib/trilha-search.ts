import { normalizeSearch, type AcervoHit } from "@/lib/acervo-search";
import { rememberAnswer, runTrilhaAI } from "@/lib/ai-runtime";
import { assetUrl } from "@/lib/asset-url";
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

async function consultServer(query: string): Promise<WebHit[]> {
  const response = await fetch(assetUrl("/api/search/web"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query }),
  });
  if (!response.ok) return [];
  const payload = await response.json() as { items?: WebHit[] };
  return payload.items ?? [];
}

async function consultWikipedia(query: string): Promise<WebHit[]> {
  const url = new URL("https://pt.wikipedia.org/w/api.php");
  url.searchParams.set("action", "query");
  url.searchParams.set("list", "search");
  url.searchParams.set("srsearch", query);
  url.searchParams.set("srlimit", "3");
  url.searchParams.set("format", "json");
  url.searchParams.set("origin", "*");
  const response = await fetch(url);
  if (!response.ok) return [];
  const payload = await response.json() as { query?: { search?: { title: string; snippet: string }[] } };
  return (payload.query?.search ?? []).map((item) => ({
    title: item.title,
    excerpt: item.snippet.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim().slice(0, 280),
    url: `https://pt.wikipedia.org/wiki/${encodeURIComponent(item.title.replaceAll(" ", "_"))}`,
    source: "Wikipedia",
  }));
}

export async function consultWeb(query: string): Promise<WebHit[]> {
  try {
    const serverHits = await consultServer(query);
    if (serverHits.length > 0) return serverHits;
  } catch {
    // Sem servidor, a consulta pública segue pelo navegador, sem abrir outra tela.
  }
  try {
    return await consultWikipedia(query);
  } catch {
    return [];
  }
}

export async function searchTrilha(query: string): Promise<TrilhaSearchResult> {
  const local = await runTrilhaAI(query);
  if (local.answer) {
    return { ...local, web: [] };
  }

  const web = await consultWeb(query);
  if (web.length > 0) {
    const best = web[0];
    const answer: BuiltAnswer = {
      key: `web-${best.title}`,
      label: query,
      type: "Referência pública",
      answer: best.excerpt,
      action: "",
      checks: [],
      source: {
        title: best.title,
        page: best.source,
        revision: "Consulta pública no momento da busca",
        validity: "Não substitui o acervo oficial",
        owner: best.source,
        status: "pendente",
      },
    };
    return {
      hits: local.hits,
      web,
      answer,
      episodeId: rememberAnswer(query, local.intent || normalizeSearch(query), answer, false),
      intent: local.intent,
      fromMemory: false,
    };
  }

  return { answer: null, hits: local.hits, web, episodeId: null, intent: local.intent, fromMemory: false };
}
