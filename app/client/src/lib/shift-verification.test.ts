import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  readCurrentShiftVerification,
  readCurrentShiftVerifications,
  saveControlGapVerification,
  saveControlSeenVerification,
  saveControlUnmarkVerification,
  saveHappyPathVerification,
  saveVerification,
} from "./local-store";
import {
  FRONT_UNCLASSIFIED,
  currentShiftContext,
  shiftFromHour,
} from "./shift-verification";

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
const nextMorning = new Date("2027-01-01T12:00:00.000Z"); // 09:00 America/Sao_Paulo

beforeEach(() => {
  Object.defineProperty(globalThis, "localStorage", { value: new MemoryStorage(), configurable: true });
});

afterEach(() => {
  localStorage.clear();
});

describe("shift verification store", () => {
  it("starts every control as Não verificado for the current date and shift", () => {
    const context = currentShiftContext(morning);
    const record = readCurrentShiftVerification("altura", "Trabalho em altura", alturaControls, morning);
    expect(context.date).toBe("2026-12-31");
    expect(context.shift).toBe("manha");
    expect(record.date).toBe("2026-12-31");
    expect(record.shift).toBe("manha");
    expect(record.activityId).toBe("altura");
    expect(record.front).toBe(FRONT_UNCLASSIFIED);
    expect(record.state).toBe("nao_verificado");
    expect(record.controls.every((control) => control.state === "nao_verificado")).toBe(true);
  });

  it("stores date, shift, activity and state after the happy path", () => {
    const saved = saveHappyPathVerification("altura", "Trabalho em altura", alturaControls, morning);
    expect(saved).toMatchObject({
      date: "2026-12-31",
      shift: "manha",
      activityId: "altura",
      activityName: "Trabalho em altura",
      front: "a_classificar",
      state: "consigo_mostrar",
    });
    expect(saved.controls.every((control) => control.state === "consigo_mostrar")).toBe(true);
    expect(readCurrentShiftVerifications(morning)).toHaveLength(1);
  });

  it("marks one control as seen and keeps the others unverified", () => {
    const saved = saveControlSeenVerification("altura", "Trabalho em altura", alturaControls, "altura-sistema", morning);
    expect(saved.controls.find((control) => control.id === "altura-sistema")?.state).toBe("consigo_mostrar");
    expect(saved.controls.find((control) => control.id === "altura-analise")?.state).toBe("nao_verificado");
    expect(saved.state).toBe("nao_verificado");
    const reloaded = readCurrentShiftVerification("altura", "Trabalho em altura", alturaControls, morning);
    expect(reloaded.controls.find((control) => control.id === "altura-sistema")?.state).toBe("consigo_mostrar");
  });

  it("returns a seen control to Não verificado", () => {
    saveControlSeenVerification("altura", "Trabalho em altura", alturaControls, "altura-sistema", morning);
    const unmarked = saveControlUnmarkVerification("altura", "Trabalho em altura", alturaControls, "altura-sistema", morning);
    expect(unmarked.controls.find((control) => control.id === "altura-sistema")?.state).toBe("nao_verificado");
    expect(unmarked.state).toBe("nao_verificado");
  });

  it("opens only the chosen control gap", () => {
    const saved = saveControlGapVerification("altura", "Trabalho em altura", alturaControls, "altura-sistema", morning);
    expect(saved.state).toBe("lacuna");
    expect(saved.controls.find((control) => control.id === "altura-sistema")?.state).toBe("nao_consigo_mostrar");
    expect(saved.controls.find((control) => control.id === "altura-analise")?.state).toBe("nao_verificado");
  });

  it("returns a marked control to Não verificado and leaves Lacuna aberta when none remain marked", () => {
    saveControlGapVerification("altura", "Trabalho em altura", alturaControls, "altura-sistema", morning);
    const unmarked = saveControlUnmarkVerification("altura", "Trabalho em altura", alturaControls, "altura-sistema", morning);
    expect(unmarked.state).toBe("nao_verificado");
    expect(unmarked.controls.find((control) => control.id === "altura-sistema")?.state).toBe("nao_verificado");
    expect(unmarked.controls.find((control) => control.id === "altura-analise")?.state).toBe("nao_verificado");
    const reloaded = readCurrentShiftVerification("altura", "Trabalho em altura", alturaControls, morning);
    expect(reloaded.state).toBe("nao_verificado");
    expect(reloaded.controls.every((control) => control.state === "nao_verificado")).toBe(true);
  });

  it("keeps Lacuna aberta when another control is still marked as not shown", () => {
    saveControlGapVerification("altura", "Trabalho em altura", alturaControls, "altura-sistema", morning);
    saveControlGapVerification("altura", "Trabalho em altura", alturaControls, "altura-analise", morning);
    const unmarked = saveControlUnmarkVerification("altura", "Trabalho em altura", alturaControls, "altura-sistema", morning);
    expect(unmarked.state).toBe("lacuna");
    expect(unmarked.controls.find((control) => control.id === "altura-sistema")?.state).toBe("nao_verificado");
    expect(unmarked.controls.find((control) => control.id === "altura-analise")?.state).toBe("nao_consigo_mostrar");
    const reloaded = readCurrentShiftVerification("altura", "Trabalho em altura", alturaControls, morning);
    expect(reloaded.state).toBe("lacuna");
    expect(reloaded.controls.find((control) => control.id === "altura-analise")?.state).toBe("nao_consigo_mostrar");
  });

  it("keeps a remaining same-shift mark after reload", () => {
    saveControlGapVerification("confinado", "Espaço confinado", [
      { id: "confinado-pet", title: "Permissão de entrada emitida", criterion: "A permissão de entrada está emitida." },
    ], "confinado-pet", morning);
    const reloaded = readCurrentShiftVerification("confinado", "Espaço confinado", [
      { id: "confinado-pet", title: "Permissão de entrada emitida", criterion: "A permissão de entrada está emitida." },
    ], morning);
    expect(reloaded.state).toBe("lacuna");
    expect(reloaded.controls[0]?.state).toBe("nao_consigo_mostrar");
  });

  it("does not treat yesterday or another shift as the current verification", () => {
    saveHappyPathVerification("altura", "Trabalho em altura", alturaControls, morning);
    const laterShift = readCurrentShiftVerification("altura", "Trabalho em altura", alturaControls, afternoon);
    const nextDay = readCurrentShiftVerification("altura", "Trabalho em altura", alturaControls, nextMorning);
    expect(laterShift.state).toBe("nao_verificado");
    expect(laterShift.shift).toBe("tarde");
    expect(nextDay.state).toBe("nao_verificado");
    expect(nextDay.date).toBe("2027-01-01");
    expect(readCurrentShiftVerifications(afternoon)).toHaveLength(0);
    expect(readCurrentShiftVerifications(nextMorning)).toHaveLength(0);
  });

  it("ignores an old undated mark as today's verification", () => {
    saveVerification("altura:gerente:Sistema de proteção contra quedas em uso", "ok");
    localStorage.setItem(
      "trilha-shift-verifications",
      JSON.stringify({ "altura:gerente:Sistema de proteção contra quedas em uso": "ok" }),
    );
    const record = readCurrentShiftVerification("altura", "Trabalho em altura", alturaControls, morning);
    expect(record.state).toBe("nao_verificado");
    expect(record.controls.every((control) => control.state === "nao_verificado")).toBe(true);
    expect(readCurrentShiftVerifications(morning)).toEqual([]);
  });

  it("maps local hours to the three shifts", () => {
    expect(shiftFromHour(6)).toBe("manha");
    expect(shiftFromHour(13)).toBe("manha");
    expect(shiftFromHour(14)).toBe("tarde");
    expect(shiftFromHour(21)).toBe("tarde");
    expect(shiftFromHour(22)).toBe("noite");
    expect(shiftFromHour(5)).toBe("noite");
  });
});
