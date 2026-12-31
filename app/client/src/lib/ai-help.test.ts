import { describe, expect, it } from "vitest";
import {
  AI_HELP_LIMITS,
  describeDocumentReading,
  travouTextFromGap,
} from "./ai-help";
import {
  resolveAdminSlotReadiness,
  summarizeAdminShiftReadiness,
} from "./admin-readiness";
import type { ShiftVerificationRecord } from "./shift-verification";
import type { TravouRecord } from "./travou";

const publishedCatalog = [
  { id: "src-pg-sus-sso-093", codigo: "PG-SUS-SSO-093-PT", titulo: "Protocolo de Risco de Equipamentos Móveis", revisao: "2.0" },
];

const morning = new Date("2026-12-31T12:00:00.000Z");

function verification(partial: Partial<ShiftVerificationRecord> & Pick<ShiftVerificationRecord, "activityId" | "activityName" | "state">): ShiftVerificationRecord {
  return {
    date: "2026-12-31",
    shift: "manha",
    front: "a_classificar",
    controls: [],
    updatedAt: "2026-12-31T12:00:00.000Z",
    ...partial,
  };
}

function travou(partial: Partial<TravouRecord> & Pick<TravouRecord, "id" | "activityId" | "activityName" | "couldNotShow">): TravouRecord {
  return {
    date: "2026-12-31",
    shift: "manha",
    reasonId: "barreira_nao_demonstravel",
    reason: "Não consigo demonstrar a barreira",
    controlId: "cinto",
    controlTitle: "Cinto ancorado",
    front: "a_classificar",
    owner: "a validar pela unidade",
    returnDeadline: "a validar pela unidade",
    channel: null,
    status: "no_aparelho",
    source: "verificacao",
    copyText: "TRAVOU",
    createdAt: "2026-12-31T12:00:00.000Z",
    ...partial,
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

  it("counts current-shift verifications and Travou gaps that still have no owner", () => {
    const summary = summarizeAdminShiftReadiness({
      now: morning,
      verifications: [
        verification({ activityId: "confinado", activityName: "Espaço confinado", state: "nao_verificado" }),
        verification({
          activityId: "altura",
          activityName: "Trabalho em altura",
          state: "lacuna",
          controls: [{ id: "cinto", title: "Cinto ancorado", criterion: "Cinto ancorado no ponto certo.", state: "nao_consigo_mostrar" }],
        }),
      ],
      travou: [
        travou({
          id: "t1",
          activityId: "altura",
          activityName: "Trabalho em altura",
          couldNotShow: "Cinto ancorado",
        }),
      ],
    });
    expect(summary.verificationCount).toBe(2);
    expect(summary.travouCount).toBe(1);
    expect(summary.gapsWithoutOwner).toHaveLength(1);
    expect(summary.gapsWithoutOwner[0]?.activityName).toBe("Trabalho em altura");
    expect(summary.gapsWithoutOwner[0]?.owner).toMatch(/a validar pela unidade/);
    expect(summary.gapsWithoutOwner[0]?.draft?.choosesOwner).toBe(false);
    expect(summary.gapsWithoutOwner[0]?.draft?.text).toMatch(/Cinto ancorado/);
  });

  it("drafts Travou text for a current-shift verification gap that has no Travou record yet", () => {
    const summary = summarizeAdminShiftReadiness({
      now: morning,
      verifications: [
        verification({
          activityId: "altura",
          activityName: "Trabalho em altura",
          state: "lacuna",
          controls: [{ id: "cinto", title: "Cinto ancorado", criterion: "Cinto ancorado no ponto certo.", state: "nao_consigo_mostrar" }],
        }),
      ],
      travou: [],
    });
    expect(summary.gapsWithoutOwner).toHaveLength(1);
    expect(summary.gapsWithoutOwner[0]?.draft?.text).toMatch(/Trabalho em altura/);
    expect(summary.gapsWithoutOwner[0]?.draft?.text).toMatch(/a validar pela unidade/);
    expect(summary.gapsWithoutOwner[0]?.draft?.publishesRule).toBe(false);
  });
});
