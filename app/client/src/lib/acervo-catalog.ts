import { assetUrl } from "./asset-url";
import type { OfficialDocument } from "./pilot-data";

export type CatalogItem = {
  id: string;
  codigo: string;
  titulo: string;
  revisao: string;
  tipo: string;
  papel: string;
  escopo: string;
  notas: string;
  arquivo?: string;
};

type CatalogIndex = { itens: CatalogItem[] };

let cache: CatalogIndex | null = null;

export async function loadAcervoCatalog() {
  if (cache) return cache;
  const response = await fetch(assetUrl("/acervo-catalog.json"));
  if (!response.ok) throw new Error("Catálogo do acervo indisponível.");
  cache = await response.json() as CatalogIndex;
  return cache;
}

export function catalogGroup(item: CatalogItem) {
  if (item.tipo === "formulario" || item.tipo === "anexo") return "formularios";
  if (/fadiga|pront/i.test(`${item.titulo} ${item.papel} ${item.codigo}`)) return "fadiga";
  if (/circula|equipamento.?m[oó]ve|ve[ií]culo/i.test(`${item.titulo} ${item.papel}`)) return "circulacao";
  if (item.escopo === "vazante") return "vazante";
  if (item.escopo === "nexa") return "nexa";
  return "outros";
}

export const publishedDocumentFiles: Record<string, string> = {
  "PG-SUS-SUS-006-PT": "/sources/pg-sus-sus-006-pt.pdf",
  "GUIA-BOLSO-SSMA": "/sources/guia-de-bolso-ssma.pdf",
  "DD-VZ-HSM-SST-133-PT": "/sources/apr-exemplo-a.jpg",
  "ANEXO-2": "/sources/anexo-2.pdf",
  "BI-FADIGA": "/sources/bi-fadiga.pptx",
};

export function publishedDocumentPath(code: string) {
  return publishedDocumentFiles[code];
}

export function catalogToDocument(item: CatalogItem): OfficialDocument {
  return {
    id: item.id,
    code: item.codigo,
    title: item.titulo,
    revision: item.revisao,
    status: "recebida",
    purpose: item.papel,
    howToUse: `Use este documento para: ${item.papel}. Confira código, revisão e unidade no original vigente. A leitura no App não aprova a atividade.`,
    aliases: [item.codigo, item.titulo],
    path: item.arquivo || publishedDocumentPath(item.id) || publishedDocumentPath(item.codigo),
  };
}

function normalize(value: string) {
  return value
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function compact(value: string) {
  return normalize(value).replace(/\s+/g, "");
}

export function findCatalogDocument(items: CatalogItem[], query: string) {
  const normalized = normalize(query);
  const packed = compact(query);
  if (!normalized) return null;
  const byCode = items
    .filter((item) => compact(item.codigo).length >= 6 && packed.includes(compact(item.codigo)))
    .sort((left, right) => compact(right.codigo).length - compact(left.codigo).length)[0];
  if (byCode) return byCode;
  return (
    items.find((item) =>
      [item.titulo, item.id]
        .map(normalize)
        .some((value) => value.length >= 8 && normalized.includes(value)),
    ) ?? null
  );
}
