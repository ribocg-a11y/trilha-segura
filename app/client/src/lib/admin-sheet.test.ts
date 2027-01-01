import { describe, expect, it } from "vitest";
import { isValidEmail } from "./admin-sheet";
import { blockedAccessMessage } from "./identity";
import { suggestionTerms } from "./search-suggest";
import { publishedDocumentPath } from "./acervo-catalog";

describe("gestão e correções", () => {
  it("aceita e-mail válido e recusa texto solto", () => {
    expect(isValidEmail("pessoa@empresa.com")).toBe(true);
    expect(isValidEmail("sem-arroba")).toBe(false);
  });

  it("ignora palavras curtas na sugestão da busca", () => {
    expect(suggestionTerms("prazo de relatório")).toEqual(["prazo", "relatório"]);
    expect(suggestionTerms("de")).toEqual([]);
  });

  it("liga o Anexo 2 e o BI de fadiga a arquivos publicados", () => {
    expect(publishedDocumentPath("ANEXO-2")).toMatch(/\/sources\//);
    expect(publishedDocumentPath("BI-FADIGA")).toMatch(/\.pptx$/);
  });

  it("mostra que o acesso foi bloqueado", () => {
    expect(blockedAccessMessage("Teste de bloqueio")).toBe("Acesso bloqueado. Teste de bloqueio");
    expect(blockedAccessMessage("")).toBe("Acesso bloqueado.");
  });
});
