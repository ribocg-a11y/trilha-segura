import { describe, expect, it } from "vitest";
import { resolveAllContentSlots } from "./content-slots";
import { goldenRules } from "./field-guides";
import {
  CHECKLIST_MAP_HOWTO,
  CHECKLIST_MAP_PURPOSE,
  activityGoldenRuleShort,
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
  });

  it("puts each activity's existing golden rule in a short center line", () => {
    const slots = resolveAllContentSlots(publishedCatalog);
    const seen = new Set<string>();
    for (const slot of slots) {
      const short = activityGoldenRuleShort(slot.activityId);
      expect(short.length, slot.activityId).toBeGreaterThan(20);
      expect(short.length, slot.activityId).toBeLessThan(280);
      expect(
        goldenRules.some((rule) => rule.rule.startsWith(short) || rule.rule.includes(short)),
        slot.activityId,
      ).toBe(true);
      seen.add(short);
    }
    expect(activityGoldenRuleShort("altura")).toMatch(/altura superior a um metro e oitenta/);
    expect(activityGoldenRuleShort("confinado")).toMatch(/espaços confinados/);
    expect(activityGoldenRuleShort("pressurizados")).toMatch(/tanques, cilindros e tubulações/);
    expect(activityGoldenRuleShort("altura")).not.toBe(activityGoldenRuleShort("confinado"));
    expect(activityGoldenRuleShort("altura")).not.toMatch(/barreira crítica faltar/);
    expect(seen.size).toBeGreaterThan(4);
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
