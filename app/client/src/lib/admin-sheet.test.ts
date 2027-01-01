import { describe, expect, it } from "vitest";
import { adminTotals, isValidEmail } from "./admin-sheet";
import { blockedAccessMessage } from "./identity";
import { suggestionTerms } from "./search-suggest";
import { publishedDocumentPath } from "./acervo-catalog";
import { moreNav } from "./app-nav";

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

  it("soma os totais do painel do ADM", () => {
    expect(adminTotals({
      peopleCount: 3,
      companies: [{ name: "Nexa", count: 1 }, { name: "Empresa piloto", count: 10 }],
      topSearches: [{ text: "regras de ouro", count: 2 }],
      openHelp: 1,
      answeredHelp: 2,
      blocked: [{ nome: "Ana", matricula: "1", motivo: "teste", data: "", ativo: true }],
      admins: [{ login: "jrnunes", ativo: true, data: "" }, { login: "outro", ativo: false, data: "" }],
      accesses: [],
      helps: [],
    })).toEqual({
      people: 3,
      companies: 2,
      accesses: 11,
      searches: 2,
      openHelp: 1,
      answeredHelp: 2,
      blocked: 1,
      admins: 1,
    });
  });

  it("deixa Administração como último item do menu", () => {
    const items = moreNav.flatMap((group) => group.items);
    expect(items.at(-1)).toMatchObject({ href: "/admin", label: "Administração" });
  });

  it("mostra o check-in da frente no menu e deixa o mapa fora dele", () => {
    const items = moreNav.flatMap((group) => group.items);
    expect(items.some((item) => item.href === "/checkin" && item.label === "Check-in da frente")).toBe(true);
    expect(items.some((item) => item.href === "/mapa" || item.href === "/admin/mapa")).toBe(false);
  });

  it("mostra que o acesso foi bloqueado", () => {
    expect(blockedAccessMessage("Teste de bloqueio")).toBe("Acesso bloqueado. Teste de bloqueio");
    expect(blockedAccessMessage("")).toBe("Acesso bloqueado.");
  });
});
