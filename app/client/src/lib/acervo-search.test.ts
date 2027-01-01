import { readFileSync } from "node:fs";
import path from "node:path";
import { beforeEach, describe, expect, it } from "vitest";
import { runTrilhaAIFromPages } from "./ai-runtime";
import { searchPages, type AcervoPage } from "./acervo-search";
import { findUncertainTerm, startDialogue } from "./clarify";

const index = JSON.parse(
  readFileSync(path.resolve(import.meta.dirname, "../../public/acervo-index.json"), "utf8"),
) as { pages: AcervoPage[] };

beforeEach(() => {
  const store = new Map<string, string>();
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => {
        store.set(key, value);
      },
      removeItem: (key: string) => {
        store.delete(key);
      },
    },
  });
});

describe("busca do acervo", () => {
  it("responde regras de ouro com o padrão oficial", () => {
    const result = runTrilhaAIFromPages("Quais são as Regras de Ouro?", index.pages);
    expect(result.answer?.answer).toMatch(/12 Regras de Ouro/i);
    expect(result.answer?.source.title).toMatch(/PG-SUS-SSO-053-PT/);
  });

  it("responde fadiga e sono no turno", () => {
    const fadiga = runTrilhaAIFromPages("fadiga", index.pages);
    const sono = runTrilhaAIFromPages("O que fazer se eu estiver com sono no turno?", index.pages);
    expect(fadiga.answer?.answer).toBeTruthy();
    expect(sono.answer?.answer).toMatch(/supervisão|liderança|fadiga|sonol/i);
  });

  it("responde solda com trabalho a quente", () => {
    const result = runTrilhaAIFromPages("solda", index.pages);
    expect(result.answer?.source.title).toMatch(/PGU-VZ-HSM-SST-015-PT|quente/i);
  });

  it("responde o prazo do relatório mensal", () => {
    const result = runTrilhaAIFromPages("prazo do relatório mensal", index.pages);
    expect(result.answer?.answer).toMatch(/5º dia útil/i);
  });

  it("responde o direito de recusa", () => {
    const result = runTrilhaAIFromPages("Quando posso exercer o direito de recusa?", index.pages);
    expect(result.answer?.answer).toMatch(/grave e iminente risco/i);
  });

  it("responde ASO vencido com o trecho oficial do PGU-024", () => {
    const hits = searchPages(index.pages, "ASO vencido pode trabalhar?");
    const result = runTrilhaAIFromPages("ASO vencido pode trabalhar?", index.pages);
    expect(hits.length).toBeGreaterThan(0);
    expect(hits.every((hit) => /\baso\b|atestado/i.test(`${hit.texto} ${hit.titulo}`))).toBe(true);
    expect(result.answer?.answer).toMatch(/Atestado de Saúde Ocupacional/i);
    expect(result.answer?.answer).toMatch(/forem trabalhar/i);
    expect(result.answer?.answer).toMatch(/atualizado/i);
    expect(result.answer?.source.title).toMatch(/PGU-VZ-HSM-SST-024-PT/);
    expect(result.answer?.source.page).toMatch(/p\. 15/);
    expect(result.answer?.answer).not.toMatch(/aceiro|sondagem/i);
  });

  it("ainda explica a sigla ASO quando a pergunta pede o significado", () => {
    const result = runTrilhaAIFromPages("O que é ASO?", index.pages);
    expect(result.answer?.answer).toMatch(/atestado de sa[uú]de ocupacional/i);
  });

  it("não devolve trecho oficial para pergunta sem sentido", () => {
    const hits = searchPages(index.pages, "xyzzy pergunta sem sentido 123");
    const result = runTrilhaAIFromPages("xyzzy pergunta sem sentido 123", index.pages);
    expect(hits).toEqual([]);
    expect(result.answer).toBeNull();
    expect(findUncertainTerm("xyzzy pergunta sem sentido 123")).toBeNull();
    expect(startDialogue("xyzzy pergunta sem sentido 123").step.kind).toBe("gap");
  });

  it("responde pergunta de campo com palavras de conversa sem perder a fonte", () => {
    const regras = runTrilhaAIFromPages("o lider precisa saber: Quais são as Regras de Ouro?", index.pages);
    const aso = runTrilhaAIFromPages("atestado de saude ocupacional vencido", index.pages);
    const emergencia = runTrilhaAIFromPages("Como aciono a emergência em Vazante?", index.pages);
    expect(regras.answer?.answer).toMatch(/12 Regras de Ouro/i);
    expect(aso.answer?.answer).toMatch(/Atestado de Saúde Ocupacional/i);
    expect(aso.answer?.source.title).toMatch(/PGU-VZ-HSM-SST-024-PT/);
    expect(emergencia.answer?.answer).toMatch(/9191/);
  });

  it("explica DDS com o nome que o acervo escreve", () => {
    const result = runTrilhaAIFromPages("DDS o que significa", index.pages);
    expect(result.answer?.answer).toMatch(/Diálogo Diário de Segurança/i);
  });

  it("não devolve trecho oficial para assunto fora do acervo", () => {
    expect(runTrilhaAIFromPages("horario do onibus para patos de minas", index.pages).answer).toBeNull();
    expect(runTrilhaAIFromPages("voce sabe melhor filme de 2026", index.pages).answer).toBeNull();
  });
});
