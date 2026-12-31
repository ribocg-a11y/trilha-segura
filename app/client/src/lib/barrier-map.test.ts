import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  FINISH_DOES_NOT_RELEASE,
  GRAVE_INTERRUPT_NOTICE,
  PHOTO_DOES_NOT_APPROVE_BARRIER,
  applyHeightScope,
  attachBarrierEvidence,
  canConsolidate,
  consolidateBarrier,
  heightControlRole,
  justifyHeightScope,
  graveImminentFromProcess,
  markFieldChecked,
  photoCannotAssertBarrier,
  scopeProgress,
  setBarrierResult,
  unmarkBarrierControl,
  type HeightScopeContext,
} from "./barrier-map";
import { resolveContentSlot } from "./content-slots";
import {
  readCurrentShiftVerification,
  saveHappyPathVerification,
  saveHeightConsolidation,
  saveHeightEvidence,
  saveHeightFieldCheck,
  saveHeightResult,
  saveHeightScope,
  saveControlUnmarkVerification,
} from "./local-store";

const publishedCatalog = [
  { id: "src-pg-sus-sso-093", codigo: "PG-SUS-SSO-093-PT", titulo: "Protocolo de Risco de Equipamentos Móveis", revisao: "2.0" },
];

const alturaSlot = resolveContentSlot("altura", publishedCatalog)!;
const alturaControls = alturaSlot.controls;
const morning = new Date("2026-12-31T12:00:00.000Z");
const afternoon = new Date("2026-12-31T18:00:00.000Z");
const nextMorning = new Date("2027-01-01T12:00:00.000Z");

const context: HeightScopeContext = {
  heightWork: "sim",
  aboveTwoMeters: "sim",
  access: "andaime",
  fallingObjects: "sim",
  peopleBelow: "sim",
};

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

beforeEach(() => {
  Object.defineProperty(globalThis, "localStorage", { value: new MemoryStorage(), configurable: true });
});

afterEach(() => {
  localStorage.clear();
});

describe("height barrier pilot", () => {
  it("keeps the five NR 35 test controls and the test label", () => {
    expect(alturaSlot.stateLabels).toContain("Norma geral de teste");
    expect(alturaSlot.stateLabels).not.toContain("Padrão Nexa");
    expect(alturaSlot.sourceKind).toBe("norma_geral");
    expect(alturaControls.map((control) => control.id)).toEqual([
      "altura-analise",
      "altura-sistema",
      "altura-ancoragem",
      "altura-objetos",
      "altura-resgate",
    ]);
  });

  it("labels prevention only from the existing golden-rule text", () => {
    expect(heightControlRole("altura-sistema")).toMatchObject({ role: "prevencao", label: "Prevenção" });
    expect(heightControlRole("altura-ancoragem").source).toMatch(/ponto de ancoragem/);
    expect(heightControlRole("altura-resgate").role).toBeNull();
    expect(heightControlRole("altura-analise").label).toBe("");
  });

  it("delimits a closed scope and rewrites the justification when the context changes", () => {
    const first = justifyHeightScope(context, 5);
    const corrected = justifyHeightScope({ ...context, heightWork: "nao", aboveTwoMeters: "nao" }, 5);
    expect(first).toMatch(/cinco|5 controles/);
    expect(first).toMatch(/Norma geral de teste/);
    expect(first).toMatch(/não é Padrão Nexa/);
    expect(first).not.toMatch(/etiqueta Padrão Nexa|já é Padrão Nexa/);
    expect(corrected).toMatch(/não foi reconhecida como trabalho em altura/);
    expect(corrected).toMatch(/1,80 m/);
    expect(corrected).not.toBe(first);
  });

  it("does not let a photo validate a barrier", () => {
    let barrier = applyHeightScope(
      readCurrentShiftVerification("altura", "Trabalho em altura", alturaControls, morning).barrier!,
      context,
      alturaControls,
    );
    barrier = attachBarrierEvidence(barrier, "altura-sistema", {
      kind: "foto",
      fileName: "cinto.jpg",
      quality: "Foto utilizável",
    });
    expect(barrier.controls.find((control) => control.id === "altura-sistema")?.result).toBe("nao_verificavel");
    barrier = setBarrierResult(barrier, "altura-sistema", "validada");
    expect(barrier.controls.find((control) => control.id === "altura-sistema")?.result).toBe("nao_verificavel");
    expect(photoCannotAssertBarrier().join(" ")).toMatch(/não aprova a barreira/);
    expect(PHOTO_DOES_NOT_APPROVE_BARRIER).toMatch(/não aprova/);
  });

  it("validates only after the TST field check, and unmark returns the control to pending", () => {
    saveHeightScope("Trabalho em altura", alturaControls, context, morning);
    saveHeightEvidence("Trabalho em altura", alturaControls, "altura-analise", {
      kind: "documento",
      fileName: "apr.jpg",
      quality: "Foto utilizável",
      matchedCode: "DD-VZ-HSM-SST-133-PT",
    }, morning);
    const blocked = saveHeightResult("Trabalho em altura", alturaControls, "altura-analise", "validada", morning);
    expect(blocked.barrier?.controls.find((control) => control.id === "altura-analise")?.result).toBe("nao_verificavel");
    saveHeightFieldCheck("Trabalho em altura", alturaControls, "altura-analise", true, morning);
    const validated = saveHeightResult("Trabalho em altura", alturaControls, "altura-analise", "validada", morning);
    expect(validated.barrier?.controls.find((control) => control.id === "altura-analise")?.result).toBe("validada");
    expect(validated.controls.find((control) => control.id === "altura-analise")?.state).toBe("consigo_mostrar");
    const unmarked = saveControlUnmarkVerification("altura", "Trabalho em altura", alturaControls, "altura-analise", morning);
    expect(unmarked.barrier?.controls.find((control) => control.id === "altura-analise")?.result).toBe("pendente");
    expect(unmarked.controls.find((control) => control.id === "altura-analise")?.state).toBe("nao_verificado");
  });

  it("keeps the same-shift map after reload and resets on the next shift", () => {
    saveHeightScope("Trabalho em altura", alturaControls, context, morning);
    saveHeightFieldCheck("Trabalho em altura", alturaControls, "altura-resgate", true, morning);
    saveHeightResult("Trabalho em altura", alturaControls, "altura-resgate", "insuficiente", morning);
    const reloaded = readCurrentShiftVerification("altura", "Trabalho em altura", alturaControls, morning);
    expect(reloaded.barrier?.scopeReady).toBe(true);
    expect(reloaded.barrier?.controls.find((control) => control.id === "altura-resgate")?.result).toBe("insuficiente");
    const later = readCurrentShiftVerification("altura", "Trabalho em altura", alturaControls, afternoon);
    const nextDay = readCurrentShiftVerification("altura", "Trabalho em altura", alturaControls, nextMorning);
    expect(later.barrier?.scopeReady).toBe(false);
    expect(later.barrier?.controls.every((control) => control.result === "pendente")).toBe(true);
    expect(nextDay.barrier?.scopeReady).toBe(false);
  });

  it("raises grave and imminent risk when a control cannot have effectiveness validated", () => {
    saveHeightScope("Trabalho em altura", alturaControls, context, morning);
    for (const control of alturaControls) {
      saveHeightFieldCheck("Trabalho em altura", alturaControls, control.id, true, morning);
      saveHeightResult("Trabalho em altura", alturaControls, control.id, "validada", morning);
    }
    const ready = readCurrentShiftVerification("altura", "Trabalho em altura", alturaControls, morning);
    expect(scopeProgress(ready.barrier!).percent).toBe(100);
    expect(graveImminentFromProcess(ready.barrier!)).toBe(false);
    expect(ready.barrier?.graveImminent).toBe(false);
    expect(canConsolidate(ready.barrier!)).toBe(true);

    saveHeightResult("Trabalho em altura", alturaControls, "altura-sistema", "insuficiente", morning);
    const interrupted = saveHeightConsolidation("Trabalho em altura", alturaControls, morning);
    expect(interrupted.barrier?.graveImminent).toBe(true);
    expect(graveImminentFromProcess(interrupted.barrier!)).toBe(true);
    expect(interrupted.barrier?.consolidated).toBe(false);
    expect(interrupted.state).toBe("lacuna");
    expect(canConsolidate(interrupted.barrier!)).toBe(false);
    expect(GRAVE_INTERRUPT_NOTICE).toMatch(/Pare a atividade/);
    expect(GRAVE_INTERRUPT_NOTICE).toMatch(/garanta o controle/);
    expect(GRAVE_INTERRUPT_NOTICE).toMatch(/eficácia tenha sido testada/);

    saveHeightResult("Trabalho em altura", alturaControls, "altura-sistema", "validada", morning);
    const restored = readCurrentShiftVerification("altura", "Trabalho em altura", alturaControls, morning);
    expect(restored.barrier?.graveImminent).toBe(false);
    expect(canConsolidate(restored.barrier!)).toBe(true);
    const closed = saveHeightConsolidation("Trabalho em altura", alturaControls, morning);
    expect(closed.barrier?.consolidated).toBe(true);
    expect(FINISH_DOES_NOT_RELEASE).toMatch(/não libera a atividade/);
    expect(closed.barrier?.consolidated && FINISH_DOES_NOT_RELEASE).toBeTruthy();
  });

  it("treats a photo-only barrier as unvalidated effectiveness and keeps the interrupt local", () => {
    saveHeightScope("Trabalho em altura", alturaControls, context, morning);
    saveHeightEvidence("Trabalho em altura", alturaControls, "altura-ancoragem", {
      kind: "foto",
      fileName: "ancoragem.jpg",
      quality: "Foto utilizável",
    }, morning);
    const record = readCurrentShiftVerification("altura", "Trabalho em altura", alturaControls, morning);
    expect(record.barrier?.controls.find((control) => control.id === "altura-ancoragem")?.result).toBe("nao_verificavel");
    expect(record.barrier?.graveImminent).toBe(true);
    expect(record.state).toBe("lacuna");
  });

  it("does not treat an old happy-path mark as a validated barrier", () => {
    saveHappyPathVerification("altura", "Trabalho em altura", alturaControls, morning);
    const record = readCurrentShiftVerification("altura", "Trabalho em altura", alturaControls, morning);
    expect(record.barrier?.controls.every((control) => control.result === "pendente")).toBe(true);
  });
});
