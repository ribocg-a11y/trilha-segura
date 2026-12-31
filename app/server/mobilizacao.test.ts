import { describe, expect, it } from "vitest";
import {
  countBySituacao,
  formatValidade,
  parseOfficialMobilizacao,
  testMobilizacaoFonte,
} from "../client/src/lib/mobilizacao";

describe("mobilizacao", () => {
  it("keeps every test row marked as test and covers the three statuses", () => {
    const fonte = testMobilizacaoFonte();
    expect(fonte.origem).toBe("teste");
    expect(fonte.registros.every((item) => item.teste)).toBe(true);
    expect(countBySituacao(fonte.registros)).toEqual({ apto: 2, pendente: 2, vencido: 2 });
  });

  it("reads an official list only when the source is marked oficial", () => {
    const oficial = parseOfficialMobilizacao({
      fonte: "oficial",
      registros: [
        {
          id: "nexa-1",
          empresa: "Contratada Oficial",
          pessoa: "Nome Oficial",
          documento: "ASO",
          validade: "2027-04-01",
          situacao: "apto",
        },
      ],
    });
    expect(oficial?.origem).toBe("oficial");
    expect(oficial?.registros[0]?.teste).toBe(false);
    expect(parseOfficialMobilizacao({ fonte: "teste", registros: oficial?.registros })).toBeNull();
    expect(parseOfficialMobilizacao({ fonte: "oficial", registros: [] })).toBeNull();
  });

  it("formats validity for the administrative screen", () => {
    expect(formatValidade("2026-11-10")).toBe("10/11/2026");
    expect(formatValidade(null)).toBe("Sem validade informada");
  });
});
