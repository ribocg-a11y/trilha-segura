import { describe, expect, it } from "vitest";
import { resolveAllContentSlots } from "./content-slots";
import {
  CHECKLIST_GOLDEN_RULE_SHORT,
  CHECKLIST_MAP_HOWTO,
  CHECKLIST_MAP_PURPOSE,
  activityIcon,
  branchFormed,
  branchTone,
  controlIcon,
  mapProgress,
} from "./checklist-map";

const publishedCatalog = [
  { id: "src-pg-sus-sso-093", codigo: "PG-SUS-SSO-093-PT", titulo: "Protocolo de Risco de Equipamentos Móveis", revisao: "2.0" },
];

describe("checklist mind map", () => {
  it("states that the page is support intelligence and is not sent", () => {
    expect(CHECKLIST_MAP_PURPOSE).toMatch(/inteligência de apoio/i);
    expect(CHECKLIST_MAP_PURPOSE).toMatch(/Não é enviada a ninguém/);
    expect(CHECKLIST_MAP_HOWTO).toMatch(/mapa começa incompleto/i);
    expect(CHECKLIST_GOLDEN_RULE_SHORT.length).toBeLessThan(80);
  });

  it("gives every critical activity and control a memory icon", () => {
    const slots = resolveAllContentSlots(publishedCatalog);
    expect(slots).toHaveLength(14);
    for (const slot of slots) {
      expect(activityIcon(slot.activityId), slot.activityId).toBeTruthy();
      for (const control of slot.controls) {
        expect(controlIcon(control.id), control.id).toBeTruthy();
      }
    }
  });

  it("keeps an unmarked map incomplete and forms a branch after a mark", () => {
    expect(branchTone("nao_verificado")).toBe("missing");
    expect(branchFormed("nao_verificado")).toBe(false);
    expect(branchFormed("consigo_mostrar")).toBe(true);
    expect(branchTone("nao_consigo_mostrar")).toBe("gap");
    expect(mapProgress([
      { state: "nao_verificado" },
      { state: "nao_verificado" },
    ]).label).toBe("Ainda falta ver");
    expect(mapProgress([
      { state: "consigo_mostrar" },
      { state: "nao_verificado" },
    ]).label).toBe("Mapa em formação");
    expect(mapProgress([
      { state: "consigo_mostrar" },
      { state: "consigo_mostrar" },
    ]).tone).toBe("seen");
  });
});
