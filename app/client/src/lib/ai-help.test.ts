import { describe, expect, it } from "vitest";
import {
  AI_HELP_LIMITS,
  describeDocumentReading,
  travouTextFromGap,
} from "./ai-help";
import {
  FLOW_COUNT_UNAVAILABLE,
  readShiftVerificationCount,
  readTravouReadiness,
  resolveAdminSlotReadiness,
} from "./admin-readiness";

const publishedCatalog = [
  { id: "src-pg-sus-sso-093", codigo: "PG-SUS-SSO-093-PT", titulo: "Protocolo de Risco de Equipamentos Móveis", revisao: "2.0" },
];

function memoryStore(values: Record<string, string>) {
  return {
    getItem(key: string) {
      return Object.prototype.hasOwnProperty.call(values, key) ? values[key] : null;
    },
  };
}

describe("admin AI help", () => {
  it("points out code, revision, and what the photo cannot assert", () => {
    const reading = describeDocumentReading({
      ocrText: "APR DD-VZ-HSM-SST-133-PT revisão 3.0 trabalho em altura",
    });
    expect(reading.code).toBe("DD-VZ-HSM-SST-133-PT");
    expect(reading.revision).toBe("3.0");
    expect(describeDocumentReading({ matchedCode: "DD-VZ-HSM-SST-133-PT", matchedRevision: "Padrão Nexa" }).revision).toBeNull();
    expect(reading.cannotAssert.join(" ")).toMatch(/não aprova a atividade/);
    expect(reading.summary).toMatch(/não permite afirmar/);
    expect(reading.completesControlList).toBe(false);
    expect(reading.releasesMobilization).toBe(false);
    expect(reading.choosesOwner).toBe(false);
    expect(reading.publishesRule).toBe(false);
  });

  it("does not invent a control list, mobilization release, owner, or published rule", () => {
    expect(AI_HELP_LIMITS).toEqual({
      completesControlList: false,
      releasesMobilization: false,
      choosesOwner: false,
      publishesRule: false,
    });
    const reading = describeDocumentReading({ ocrText: "documento sem código" });
    expect(reading.summary).not.toMatch(/apto|liberad|responsável João/i);
    expect(reading.code).toBeNull();
  });

  it("turns a verification gap into Travou text without choosing an owner", () => {
    const draft = travouTextFromGap({
      activityName: "Trabalho em altura",
      control: "Proteção coletiva instalada",
      reason: "Não consigo mostrar a barreira neste turno",
    });
    expect(draft?.text).toMatch(/Travou/);
    expect(draft?.text).toMatch(/Trabalho em altura/);
    expect(draft?.text).toMatch(/a validar pela unidade/);
    expect(draft?.choosesOwner).toBe(false);
    expect(draft?.owner).toMatch(/a validar pela unidade/);
    expect(travouTextFromGap(null)).toBeNull();
    expect(travouTextFromGap({})).toBeNull();
  });
});

describe("admin slot readiness", () => {
  it("groups slots from resolveAllContentSlots into the three visible states", () => {
    const readiness = resolveAdminSlotReadiness(publishedCatalog);
    expect(readiness.slots).toHaveLength(14);
    expect(readiness.normaGeral).toHaveLength(13);
    expect(readiness.aguardandoNexa).toHaveLength(13);
    expect(readiness.padraoNexa).toHaveLength(1);
    expect(readiness.padraoNexa[0]?.activityId).toBe("moveis");
    expect(readiness.normaGeral.every((slot) => slot.state !== "padrao_nexa")).toBe(true);
    expect(readiness.normaGeral.some((slot) => slot.activityId === "altura")).toBe(true);
    expect(readiness.aguardandoNexa.some((slot) => slot.nexaDocumentCode === "PG-SUS-SSO-089-PT")).toBe(true);
  });

  it("says shift verification and Travou counts are unavailable when records are absent", () => {
    const empty = memoryStore({});
    expect(readShiftVerificationCount(empty)).toEqual({ available: false, message: FLOW_COUNT_UNAVAILABLE });
    expect(readTravouReadiness(empty).gapsWithoutOwner).toEqual({ available: false, message: FLOW_COUNT_UNAVAILABLE });
    expect(readTravouReadiness(empty).drafts).toEqual([]);
  });

  it("does not treat the old undated checklist marks as shift verification", () => {
    const store = memoryStore({
      "trilha-control-verifications": JSON.stringify({ "altura:doc:Cinto": "gap" }),
    });
    expect(readShiftVerificationCount(store).available).toBe(false);
    expect(readTravouReadiness(store).gapsWithoutOwner.available).toBe(false);
  });

  it("counts stored shift records and drafts Travou text only when a gap exists", () => {
    const store = memoryStore({
      "trilha-shift-verifications": JSON.stringify([
        { id: "v1", activityName: "Espaço confinado", state: "nao_verificado" },
        {
          id: "v2",
          activityName: "Trabalho em altura",
          state: "lacuna",
          date: "2026-12-31",
          shift: "manha",
          controls: [{ id: "cinto", title: "Cinto ancorado", state: "nao_consigo_mostrar" }],
        },
      ]),
    });
    expect(readShiftVerificationCount(store)).toEqual({ available: true, count: 2 });
    const travou = readTravouReadiness(store);
    expect(travou.gapsWithoutOwner).toEqual({ available: true, count: 1 });
    expect(travou.drafts).toHaveLength(1);
    expect(travou.drafts[0]?.draft.text).toMatch(/Trabalho em altura/);
    expect(travou.drafts[0]?.draft.text).toMatch(/Cinto ancorado/);
    expect(travou.drafts[0]?.draft.text).toMatch(/a validar pela unidade/);
  });
});
