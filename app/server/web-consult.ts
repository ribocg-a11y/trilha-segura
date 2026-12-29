import { createRequire } from "node:module";

const require = createRequire(import.meta.url);

export type WebHit = {
  title: string;
  excerpt: string;
  url: string;
  source: string;
};

const OFFICIAL_HINTS: { test: RegExp; title: string; url: string; pdf?: string }[] = [
  {
    test: /espaco confinado|nr\s*-?\s*33|nr33/,
    title: "NR-33 — Segurança e saúde nos trabalhos em espaços confinados",
    url: "https://www.gov.br/trabalho-e-emprego/pt-br/acesso-a-informacao/participacao-social/conselhos-e-orgaos-colegiados/comissao-tripartite-partitaria-permanente/normas-regulamentadora/normas-regulamentadoras-vigentes/norma-regulamentadora-no-33-nr-33",
    pdf: "https://www.gov.br/trabalho-e-emprego/pt-br/acesso-a-informacao/participacao-social/conselhos-e-orgaos-colegiados/comissao-tripartite-partitaria-permanente/arquivos/normas-regulamentadoras/nr-33-atualizada-2022-_retificada.pdf",
  },
  {
    test: /trabalho em altura|nr\s*-?\s*35|nr35/,
    title: "NR-35 — Trabalho em altura",
    url: "https://www.gov.br/trabalho-e-emprego/pt-br/acesso-a-informacao/participacao-social/conselhos-e-orgaos-colegiados/comissao-tripartite-partitaria-permanente/normas-regulamentadora/normas-regulamentadoras-vigentes/norma-regulamentadora-no-35-nr-35",
  },
];

function normalize(value: string) {
  return value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function clip(value: string) {
  return value.replace(/\s+/g, " ").trim().slice(0, 360);
}

async function wikipedia(query: string): Promise<WebHit[]> {
  const url = new URL("https://pt.wikipedia.org/w/api.php");
  url.searchParams.set("action", "query");
  url.searchParams.set("list", "search");
  url.searchParams.set("srsearch", query);
  url.searchParams.set("srlimit", "3");
  url.searchParams.set("format", "json");
  url.searchParams.set("utf8", "1");
  const response = await fetch(url, { headers: { "User-Agent": "TrilhaSeguraPilot/1.0" } });
  if (!response.ok) return [];
  const payload = await response.json() as { query?: { search?: { title: string; snippet: string }[] } };
  return (payload.query?.search ?? []).map((item) => ({
    title: item.title,
    excerpt: clip(item.snippet.replace(/<[^>]+>/g, "")),
    url: `https://pt.wikipedia.org/wiki/${encodeURIComponent(item.title.replaceAll(" ", "_"))}`,
    source: "Wikipedia",
  }));
}

async function officialPage(query: string): Promise<WebHit | null> {
  const hint = OFFICIAL_HINTS.find((item) => item.test.test(normalize(query)));
  if (!hint) return null;
  try {
    if (hint.pdf) {
      const pdfResponse = await fetch(hint.pdf, { headers: { "User-Agent": "TrilhaSeguraPilot/1.0" } });
      if (pdfResponse.ok) {
        const pdf = require("pdf-parse") as (data: Buffer) => Promise<{ text: string }>;
        const parsed = await pdf(Buffer.from(await pdfResponse.arrayBuffer()));
        const plain = parsed.text.replace(/\s+/g, " ");
        const marker = ["40 horas", "Treinamento inicial", "Vigia e trabalhador autorizado", "Anexo III"].map((item) => plain.toLowerCase().indexOf(item.toLowerCase())).find((index) => index >= 0) ?? 0;
        return { title: hint.title, excerpt: clip(plain.slice(marker, marker + 360)), url: hint.pdf, source: "gov.br" };
      }
    }
    const response = await fetch(hint.url, { headers: { "User-Agent": "TrilhaSeguraPilot/1.0" } });
    if (!response.ok) return { title: hint.title, excerpt: "Página oficial localizada. Confira o texto vigente na fonte.", url: hint.url, source: "gov.br" };
    return { title: hint.title, excerpt: "Fonte oficial do Ministério do Trabalho e Emprego. O texto vigente está na página da norma.", url: hint.url, source: "gov.br" };
  } catch {
    return { title: hint.title, excerpt: "Fonte oficial do Ministério do Trabalho e Emprego.", url: hint.url, source: "gov.br" };
  }
}

export async function consultWeb(query: string): Promise<WebHit[]> {
  const hits: WebHit[] = [];
  const official = await officialPage(query);
  if (official) hits.push(official);
  try {
    hits.push(...await wikipedia(query));
  } catch {
    // A consulta pública complementar pode falhar sem impedir a busca no acervo.
  }
  return hits.slice(0, 4);
}
