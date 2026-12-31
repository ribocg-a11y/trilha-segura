import { assetUrl } from "@/lib/asset-url";

export const OFFICIAL_MOBILIZACAO_PATH = "/mobilizacao-oficial.json";

export type MobilizacaoSituacao = "apto" | "pendente" | "vencido";

export type MobilizacaoRegistro = {
  id: string;
  empresa: string;
  pessoa: string;
  documento: string;
  validade: string | null;
  situacao: MobilizacaoSituacao;
  teste: boolean;
};

export type MobilizacaoFonte = {
  origem: "teste" | "oficial";
  registros: MobilizacaoRegistro[];
};

type OfficialPayload = {
  fonte?: unknown;
  registros?: unknown;
};

const SITUACOES: MobilizacaoSituacao[] = ["apto", "pendente", "vencido"];

export const TEST_MOBILIZACAO_REGISTROS: MobilizacaoRegistro[] = [
  {
    id: "teste-norte-ana-aso",
    empresa: "Empresa Teste Norte",
    pessoa: "Pessoa Teste Ana",
    documento: "ASO",
    validade: "2027-06-30",
    situacao: "apto",
    teste: true,
  },
  {
    id: "teste-norte-ana-integracao",
    empresa: "Empresa Teste Norte",
    pessoa: "Pessoa Teste Ana",
    documento: "Integração de SSMA",
    validade: "2027-03-15",
    situacao: "apto",
    teste: true,
  },
  {
    id: "teste-sul-bruno-nr35",
    empresa: "Empresa Teste Sul",
    pessoa: "Pessoa Teste Bruno",
    documento: "Treinamento NR-35",
    validade: null,
    situacao: "pendente",
    teste: true,
  },
  {
    id: "teste-sul-bruno-aso",
    empresa: "Empresa Teste Sul",
    pessoa: "Pessoa Teste Bruno",
    documento: "ASO",
    validade: "2027-01-20",
    situacao: "pendente",
    teste: true,
  },
  {
    id: "teste-leste-carla-aso",
    empresa: "Empresa Teste Leste",
    pessoa: "Pessoa Teste Carla",
    documento: "ASO",
    validade: "2026-11-10",
    situacao: "vencido",
    teste: true,
  },
  {
    id: "teste-leste-carla-nr33",
    empresa: "Empresa Teste Leste",
    pessoa: "Pessoa Teste Carla",
    documento: "Treinamento NR-33",
    validade: "2026-12-01",
    situacao: "vencido",
    teste: true,
  },
];

export function testMobilizacaoFonte(): MobilizacaoFonte {
  return { origem: "teste", registros: TEST_MOBILIZACAO_REGISTROS };
}

function isSituacao(value: unknown): value is MobilizacaoSituacao {
  return typeof value === "string" && SITUACOES.includes(value as MobilizacaoSituacao);
}

function cleanText(value: unknown) {
  return typeof value === "string" ? value.replace(/\s+/g, " ").trim() : "";
}

function parseValidade(value: unknown): string | null {
  if (value == null || value === "") return null;
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return /^\d{4}-\d{2}-\d{2}$/.test(trimmed) ? trimmed : null;
}

export function parseOfficialRegistro(value: unknown, index: number): MobilizacaoRegistro | null {
  if (!value || typeof value !== "object") return null;
  const row = value as Record<string, unknown>;
  const empresa = cleanText(row.empresa);
  const pessoa = cleanText(row.pessoa);
  const documento = cleanText(row.documento);
  if (!empresa || !pessoa || !documento) return null;
  const validade = parseValidade(row.validade);
  const situacao = isSituacao(row.situacao) ? row.situacao : validade ? "apto" : "pendente";
  const id = cleanText(row.id) || `oficial-${index + 1}`;
  return { id, empresa, pessoa, documento, validade, situacao, teste: false };
}

export function parseOfficialMobilizacao(payload: unknown): MobilizacaoFonte | null {
  if (!payload || typeof payload !== "object") return null;
  const data = payload as OfficialPayload;
  if (data.fonte !== "oficial") return null;
  if (!Array.isArray(data.registros) || data.registros.length === 0) return null;
  const registros = data.registros.map((row, index) => parseOfficialRegistro(row, index));
  if (registros.some((row) => row == null)) return null;
  return { origem: "oficial", registros: registros as MobilizacaoRegistro[] };
}

export function formatValidade(validade: string | null) {
  if (!validade) return "Sem validade informada";
  const [year, month, day] = validade.split("-");
  return `${day}/${month}/${year}`;
}

export function countBySituacao(registros: MobilizacaoRegistro[]) {
  return {
    apto: registros.filter((item) => item.situacao === "apto").length,
    pendente: registros.filter((item) => item.situacao === "pendente").length,
    vencido: registros.filter((item) => item.situacao === "vencido").length,
  };
}

export async function loadMobilizacaoFonte(): Promise<MobilizacaoFonte> {
  try {
    const response = await fetch(assetUrl(OFFICIAL_MOBILIZACAO_PATH), { cache: "no-store" });
    if (!response.ok) return testMobilizacaoFonte();
    const contentType = response.headers.get("content-type") ?? "";
    if (!contentType.includes("json")) return testMobilizacaoFonte();
    const payload = await response.json();
    return parseOfficialMobilizacao(payload) ?? testMobilizacaoFonte();
  } catch {
    return testMobilizacaoFonte();
  }
}
