import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  findTravouForGap,
  readAdminSnapshot,
  readCurrentShiftTravouRecords,
  readTravouRecords,
  saveControlGapVerification,
  saveEscalation,
  saveTravou,
} from "./local-store";
import {
  TRAVOU_CHANNEL,
  TRAVOU_DEADLINE,
  TRAVOU_DEVICE_NOTICE,
  TRAVOU_OWNER,
  TRAVOU_STATUS,
  buildTravouCopyText,
  createTravouRecord,
} from "./travou";

const alturaControls = [
  { id: "altura-analise", title: "Análise de risco da atividade em altura", criterion: "A análise de risco da tarefa está no local." },
  { id: "altura-sistema", title: "Sistema de proteção contra quedas em uso", criterion: "Quem está acima de 2,00 m usa proteção contra quedas." },
];

class MemoryStorage {
  private store = new Map<string, string>();
  getItem(key: string) {
    return this.store.get(key) ?? null;
  }
  setItem(key: string, value: string) {
    this.store.set(key, String(value));
  }
  removeItem(key: string) {
    this.store.delete(key);
  }
  clear() {
    this.store.clear();
  }
}

const morning = new Date("2026-12-31T12:00:00.000Z"); // 09:00 America/Sao_Paulo
const afternoon = new Date("2026-12-31T18:00:00.000Z"); // 15:00 America/Sao_Paulo

beforeEach(() => {
  Object.defineProperty(globalThis, "localStorage", { value: new MemoryStorage(), configurable: true });
});

afterEach(() => {
  localStorage.clear();
});

describe("travou store", () => {
  it("records reason, activity and what could not be shown without inventing owner, phone or channel", () => {
    saveControlGapVerification("altura", "Trabalho em altura", alturaControls, "altura-sistema", morning);
    const saved = saveTravou(
      {
        activityId: "altura",
        activityName: "Trabalho em altura",
        reasonId: "barreira_nao_demonstravel",
        couldNotShow: "Sistema de proteção contra quedas em uso",
        controlId: "altura-sistema",
        controlTitle: "Sistema de proteção contra quedas em uso",
        source: "verificacao",
      },
      morning,
    );

    expect(saved).toMatchObject({
      date: "2026-12-31",
      shift: "manha",
      activityId: "altura",
      activityName: "Trabalho em altura",
      reasonId: "barreira_nao_demonstravel",
      reason: "Não consigo demonstrar a barreira",
      couldNotShow: "Sistema de proteção contra quedas em uso",
      controlId: "altura-sistema",
      front: "a_classificar",
      owner: TRAVOU_OWNER,
      returnDeadline: TRAVOU_DEADLINE,
      channel: TRAVOU_CHANNEL,
      status: TRAVOU_STATUS,
    });
    expect(saved.owner).toBe("a validar pela unidade");
    expect(saved.returnDeadline).toBe("a validar pela unidade");
    expect(saved.channel).toBeNull();
    expect(saved).not.toHaveProperty("phone");
    expect(saved.copyText).not.toMatch(/telefone|whatsapp|ramal|9191/i);
    expect(saved.copyText).toContain("Motivo: Não consigo demonstrar a barreira");
    expect(saved.copyText).toContain("O que não pôde ser mostrado: Sistema de proteção contra quedas em uso");
    expect(saved.copyText).toContain(TRAVOU_DEVICE_NOTICE);
    expect(readTravouRecords()).toHaveLength(1);
    expect(readAdminSnapshot().travou).toHaveLength(1);
  });

  it("reuses the same gap record in the current shift", () => {
    const input = {
      activityId: "altura",
      activityName: "Trabalho em altura",
      reasonId: "falta_evidencia" as const,
      couldNotShow: "Sistema de proteção contra quedas em uso",
      controlId: "altura-sistema",
      controlTitle: "Sistema de proteção contra quedas em uso",
      source: "briefing" as const,
    };
    const first = saveTravou(input, morning);
    const second = saveTravou({ ...input, reasonId: "atividade_parada" }, morning);
    expect(second.id).toBe(first.id);
    expect(readTravouRecords()).toHaveLength(1);
    expect(findTravouForGap("altura", input.couldNotShow, "altura-sistema", morning)?.id).toBe(first.id);
  });

  it("keeps the local queue after the shift changes and does not treat it as delivered", () => {
    saveTravou(
      {
        activityId: "confinado",
        activityName: "Espaço confinado",
        reasonId: "atividade_parada",
        couldNotShow: "Permissão de entrada",
        source: "ajuda",
      },
      morning,
    );
    expect(readCurrentShiftTravouRecords(morning)).toHaveLength(1);
    expect(readCurrentShiftTravouRecords(afternoon)).toHaveLength(0);
    expect(readTravouRecords()).toHaveLength(1);
    expect(readTravouRecords()[0]?.status).toBe("no_aparelho");
  });

  it("builds copy text that states the record stayed on the device", () => {
    const record = createTravouRecord(
      {
        activityId: "altura",
        activityName: "Trabalho em altura",
        reasonId: "falta_evidencia",
        couldNotShow: "Análise de risco da atividade em altura",
        source: "ajuda",
      },
      morning,
    );
    expect(buildTravouCopyText(record)).toBe(record.copyText);
    expect(record.copyText).toContain("Canal oficial: ainda não existe");
    expect(record.copyText).toContain("Dono: a validar pela unidade");
    expect(record.copyText).toContain("Prazo: a validar pela unidade");
    expect(record.copyText).toContain(TRAVOU_DEVICE_NOTICE);
  });

  it("keeps help forwarding on the device without inventing a responsible person", () => {
    const escalation = saveEscalation("Quem confirma a documentação da equipe?");
    expect(escalation.owner).toBe("a validar pela unidade");
    expect(escalation.returnDeadline).toBe("a validar pela unidade");
    expect(escalation.delivery).toBe("no_aparelho");
    expect(escalation.copyText).toContain(TRAVOU_DEVICE_NOTICE);
    expect(readAdminSnapshot().escalations[0]?.copyText).toContain("Canal oficial: ainda não existe");
  });
});
