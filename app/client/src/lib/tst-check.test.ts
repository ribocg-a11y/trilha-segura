import { describe, expect, it } from "vitest";
import { resolveContentSlot } from "./content-slots";
import { STOP_RULE } from "./pilot-data";
import {
  TST_CHECK_PURPOSE,
  TST_DEVICE_NOTICE,
  TST_GAP_NOTE,
  TST_STOP_RULE,
  TST_TRAVOU_INTRO,
  controlGoCheck,
  controlRuleReminder,
  tstTravouCopyLooksLikeHandoff,
} from "./tst-check";

const publishedCatalog = [
  { id: "src-pg-sus-sso-093", codigo: "PG-SUS-SSO-093-PT", titulo: "Protocolo de Risco de Equipamentos Móveis", revisao: "2.0" },
];

describe("tst check copy", () => {
  it("states that the screen helps the TST check the task now", () => {
    expect(TST_CHECK_PURPOSE).toMatch(/ajuda o TST a conferir a tarefa agora/i);
    expect(TST_CHECK_PURPOSE).toMatch(/o que ainda precisa estar garantido/i);
  });

  it("keeps a gap on the device without presenting a send or handoff", () => {
    expect(TST_DEVICE_NOTICE).toMatch(/Nada saiu deste aparelho/);
    expect(TST_GAP_NOTE).toMatch(/só neste aparelho/);
    expect(tstTravouCopyLooksLikeHandoff(TST_DEVICE_NOTICE)).toBe(false);
    expect(tstTravouCopyLooksLikeHandoff(TST_GAP_NOTE)).toBe(false);
    expect(tstTravouCopyLooksLikeHandoff(TST_TRAVOU_INTRO)).toBe(false);
    expect(TST_TRAVOU_INTRO).toMatch(/volte ao campo/i);
  });

  it("rewrites the stop rule so a gap is checked in the field, not forwarded", () => {
    expect(STOP_RULE).toBe(TST_STOP_RULE);
    expect(STOP_RULE).not.toMatch(/encaminhada ao responsável definido/);
    expect(STOP_RULE).toMatch(/fica neste aparelho/);
  });

  it("keeps the NR criterion as the reminder and a different sentence for the field check", () => {
    const slot = resolveContentSlot("altura", publishedCatalog);
    const control = slot?.controls.find((item) => item.id === "altura-analise");
    const reminder = controlRuleReminder(slot!.sourceLabel, slot!.sourceKind, control!.criterion);
    const goCheck = controlGoCheck(control!.title);
    expect(slot?.stateLabels).toContain("Norma geral de teste");
    expect(slot?.sourceLabel).toMatch(/NR 35/);
    expect(slot?.sourceLabel).not.toMatch(/Padrão Nexa/);
    expect(reminder).toContain("NR 35");
    expect(reminder).toContain(control!.criterion);
    expect(goCheck).toBe(`Vá ao campo e observe agora: ${control!.title}.`);
    expect(goCheck).not.toContain(control!.criterion);
    expect(reminder).not.toBe(goCheck);
  });
});
