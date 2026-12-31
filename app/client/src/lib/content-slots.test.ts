import { describe, expect, it } from "vitest";
import { generalStandards } from "./general-standards";
import {
  resolveAllContentSlots,
  resolveContentSlot,
  SLOT_STATE_LABEL,
} from "./content-slots";
import { criticalActivities } from "./pilot-data";

const publishedCatalog = [
  { id: "src-anexo-7", codigo: "ANEXO-7", titulo: "Risco Critico", revisao: "Padrão Nexa" },
  { id: "src-pg-sus-sso-093", codigo: "PG-SUS-SSO-093-PT", titulo: "Protocolo de Risco de Equipamentos Móveis", revisao: "2.0" },
  { id: "src-pg-sus-sso-053", codigo: "PG-SUS-SSO-053-PT", titulo: "Regras de Ouro", revisao: "2.0" },
];

describe("content slots", () => {
  it("covers the 14 critical activities with 3 to 5 general-standard controls", () => {
    expect(criticalActivities).toHaveLength(14);
    for (const activity of criticalActivities) {
      const standard = generalStandards[activity.id];
      expect(standard, activity.id).toBeTruthy();
      expect(standard.controls.length).toBeGreaterThanOrEqual(3);
      expect(standard.controls.length).toBeLessThanOrEqual(5);
      expect(standard.severeEvent.length).toBeGreaterThan(20);
      for (const control of standard.controls) {
        expect(control.criterion.length).toBeGreaterThan(20);
      }
    }
  });

  it("keeps work at height and confined space on test general standards until the Nexa protocol is cataloged", () => {
    const slots = resolveAllContentSlots(publishedCatalog);
    const altura = slots.find((slot) => slot.activityId === "altura");
    const confinado = slots.find((slot) => slot.activityId === "confinado");
    expect(altura?.state).toBe("norma_geral");
    expect(altura?.visibleStates).toEqual(["norma_geral", "aguardando_nexa"]);
    expect(altura?.stateLabels).toEqual([SLOT_STATE_LABEL.norma_geral, SLOT_STATE_LABEL.aguardando_nexa]);
    expect(altura?.controls).toHaveLength(5);
    expect(altura?.controls.map((control) => control.title)).not.toContain("Proteção contra queda");
    expect(altura?.nexaDocumentCode).toBe("PG-SUS-SSO-089-PT");
    expect(altura?.sourceLabel).not.toMatch(/Padrão Nexa/i);
    expect(confinado?.controls.length).toBeGreaterThan(0);
    expect(confinado?.waitingForNexa).toBe(true);
    expect(confinado?.nexaDocumentCode).toBe("PG-SUS-SSO-090-PT");
  });

  it("switches a slot to Padrão Nexa when that activity document is cataloged", () => {
    const moveis = resolveContentSlot("moveis", publishedCatalog);
    expect(moveis?.state).toBe("padrao_nexa");
    expect(moveis?.visibleStates).toEqual(["padrao_nexa"]);
    expect(moveis?.sourceKind).toBe("nexa");
    expect(moveis?.waitingForNexa).toBe(false);
    expect(moveis?.nexaDocumentCode).toBe("PG-SUS-SSO-093-PT");
    expect(moveis?.controls.every((control) => control.id.startsWith("nexa-"))).toBe(true);
    expect(moveis?.sourceLabel).not.toMatch(/norma geral/i);
  });

  it("does not present general-standard content as Padrão Nexa", () => {
    const slots = resolveAllContentSlots(publishedCatalog);
    for (const slot of slots) {
      expect(slot.photoApprovesActivity).toBe(false);
      expect(slot.aiPublishesRule).toBe(false);
      if (slot.sourceKind === "norma_geral") {
        expect(slot.state).not.toBe("padrao_nexa");
        expect(slot.stateLabels).not.toContain(SLOT_STATE_LABEL.padrao_nexa);
        expect(slot.notice).toMatch(/não é regra da Nexa/);
      }
    }
  });

  it("switches altura to Padrão Nexa only after PG-SUS-SSO-089-PT is cataloged", () => {
    const before = resolveContentSlot("altura", publishedCatalog);
    const after = resolveContentSlot("altura", [
      ...publishedCatalog,
      { id: "src-pg-sus-sso-089", codigo: "PG-SUS-SSO-089-PT", titulo: "Protocolo de Risco de Trabalho em Altura", revisao: "1.0" },
    ]);
    expect(before?.state).toBe("norma_geral");
    expect(after?.state).toBe("padrao_nexa");
    expect(after?.controls).toEqual([]);
    expect(after?.notice).toMatch(/norma geral de teste não é apresentada como Padrão Nexa/);
  });
});
