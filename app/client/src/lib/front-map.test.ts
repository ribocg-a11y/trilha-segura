import { describe, expect, it } from "vitest";
import { SITE_AREAS, isShiftLetter, shiftLetterLabel, summarizeFronts, type FrontCheckin } from "./front-map";

const morning = new Date("2027-01-01T10:00:00-03:00");

function checkin(partial: Partial<FrontCheckin> & Pick<FrontCheckin, "registration" | "areaId" | "role">): FrontCheckin {
  return {
    id: partial.registration,
    name: partial.name ?? partial.registration,
    registration: partial.registration,
    company: partial.company ?? "Empresa Teste",
    role: partial.role,
    areaId: partial.areaId,
    activityId: partial.activityId ?? "altura",
    activityName: partial.activityName ?? "Trabalho em altura",
    risk: partial.risk ?? "critico",
    tstAccompanying: partial.tstAccompanying ?? "nao",
    shiftLetter: partial.shiftLetter ?? "A",
    date: "2027-01-01",
    shift: "manha",
    active: partial.active ?? true,
    updatedAt: partial.updatedAt ?? "2027-01-01T12:00:00.000Z",
    latitude: partial.latitude,
    longitude: partial.longitude,
  };
}

describe("front map", () => {
  it("lista áreas públicas do sítio sem tratar o nome como frente oficial", () => {
    expect(SITE_AREAS.map((item) => item.id)).toContain("britagem");
    expect(SITE_AREAS.every((item) => item.source.includes("validada") || item.source.includes("Parecer") || item.source.includes("Relatório") || item.source.includes("Nexa"))).toBe(true);
  });

  it("agrupa quantidade, empresa, risco e TST por área", () => {
    const summaries = summarizeFronts([
      checkin({ registration: "A1", areaId: "moagem", role: "colaborador", company: "Sul" }),
      checkin({ registration: "A2", areaId: "moagem", role: "tst", company: "Nexa", activityId: "rotina", activityName: "Atividade sem risco crítico declarado", risk: "rotina", tstAccompanying: "sim" }),
      checkin({ registration: "A3", areaId: "cava", role: "colaborador", company: "Norte", tstAccompanying: "nao" }),
    ], morning);
    const moagem = summaries.find((item) => item.area.id === "moagem");
    const cava = summaries.find((item) => item.area.id === "cava");
    expect(moagem?.peopleCount).toBe(2);
    expect(moagem?.companies).toEqual(["Sul", "Nexa"]);
    expect(moagem?.risk).toBe("critico");
    expect(moagem?.tst).toBe("presente");
    expect(cava?.peopleCount).toBe(1);
    expect(cava?.tst).toBe("ausente");
  });

  it("ignora check-out e registro de outro turno", () => {
    const summaries = summarizeFronts([
      checkin({ registration: "B1", areaId: "britagem", role: "colaborador", active: false }),
      { ...checkin({ registration: "B2", areaId: "britagem", role: "colaborador" }), shift: "noite" },
    ], morning);
    expect(summaries.find((item) => item.area.id === "britagem")?.peopleCount).toBe(0);
  });

  it("aceita só as letras A a E do turno", () => {
    expect(isShiftLetter("A")).toBe(true);
    expect(isShiftLetter("E")).toBe(true);
    expect(isShiftLetter("F")).toBe(false);
    expect(shiftLetterLabel("C")).toBe("Turno C");
    expect(shiftLetterLabel(undefined)).toBe("Letra do turno não informada");
  });
});
