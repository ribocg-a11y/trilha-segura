import { PHOTO_CANNOT_ASSERT } from "./ai-help";
import { goldenRules } from "./field-guides";
import { getGeneralStandard } from "./general-standards";
import type { ControlCheckState, ShiftControlInput } from "./shift-verification";

export const HEIGHT_PILOT_ACTIVITY_ID = "altura";

export const PHOTO_DOES_NOT_APPROVE_BARRIER =
  "A foto não aprova a barreira, a capacidade, a certificação nem a eficácia.";

export const FINISH_DOES_NOT_RELEASE =
  "Percorrer o escopo não significa atividade segura e não libera a atividade.";

export const GRAVE_INTERRUPT_NOTICE =
  "Risco grave e iminente. Pare a atividade, garanta o controle e não inicie até que todos os controles estejam aplicados e a eficácia tenha sido testada.";

export const SCOPE_PERCENT_NOTICE =
  "100% significa escopo percorrido, não atividade segura.";

export type BarrierRole = "prevencao" | "mitigacao";
export type EvidenceKind = "foto" | "documento" | "presencial";
export type EvidenceResult = "pendente" | "validada" | "insuficiente" | "inconsistente" | "nao_verificavel";
export type HeightAnswer = "sim" | "nao" | "nao_sei";
export type HeightAccess = "andaime" | "pta" | "escada" | "outro";

export type HeightScopeContext = {
  heightWork: HeightAnswer | "";
  aboveTwoMeters: HeightAnswer | "";
  access: HeightAccess | "";
  fallingObjects: HeightAnswer | "";
  peopleBelow: HeightAnswer | "";
};

export type BarrierEvidenceRecord = {
  kind: EvidenceKind;
  fileName?: string;
  quality?: string;
  matchedCode?: string | null;
  revision?: string | null;
  note?: string;
  attachedAt: string;
};

export type BarrierControlRecord = {
  id: string;
  result: EvidenceResult;
  fieldChecked: boolean;
  evidences: BarrierEvidenceRecord[];
};

export type HeightBarrierState = {
  context: HeightScopeContext;
  scopeReady: boolean;
  justification: string;
  graveImminent: boolean;
  consolidated: boolean;
  controls: BarrierControlRecord[];
};

export type ControlRoleView = {
  role: BarrierRole | null;
  label: string;
  source: string | null;
};

export const EVIDENCE_KIND_LABEL: Record<EvidenceKind, string> = {
  foto: "Foto",
  documento: "Documento",
  presencial: "Verificação presencial",
};

export const EVIDENCE_RESULT_LABEL: Record<EvidenceResult, string> = {
  pendente: "Ainda não validado",
  validada: "Validada",
  insuficiente: "Insuficiente",
  inconsistente: "Inconsistente",
  nao_verificavel: "Não verificável",
};

export const HEIGHT_SCOPE_QUESTIONS = [
  {
    id: "heightWork",
    label: "Diferença de nível com risco de queda?",
  },
  {
    id: "aboveTwoMeters",
    label: "Passa de 2,00 m?",
  },
  {
    id: "access",
    label: "Acesso",
  },
  {
    id: "fallingObjects",
    label: "Queda de objetos?",
  },
  {
    id: "peopleBelow",
    label: "Pessoas abaixo?",
  },
] as const;

const ANSWER_SHORT: Record<HeightAnswer, string> = {
  sim: "sim",
  nao: "não",
  nao_sei: "não sei",
};

const ACCESS_SHORT: Record<HeightAccess, string> = {
  andaime: "andaime",
  pta: "PTA/PEMT",
  escada: "escada",
  outro: "outro meio",
};

export function shortHeightScopeSummary(context: HeightScopeContext) {
  if (!isHeightContextComplete(context)) return "";
  return [
    `Queda: ${ANSWER_SHORT[context.heightWork as HeightAnswer]}`,
    `2,00 m: ${ANSWER_SHORT[context.aboveTwoMeters as HeightAnswer]}`,
    ACCESS_SHORT[context.access as HeightAccess],
    `Objetos: ${ANSWER_SHORT[context.fallingObjects as HeightAnswer]}`,
    `Abaixo: ${ANSWER_SHORT[context.peopleBelow as HeightAnswer]}`,
  ].join(" · ");
}

const HEIGHT_GOLDEN_RULE = goldenRules.find((rule) => rule.number === 1);

export function emptyHeightContext(): HeightScopeContext {
  return {
    heightWork: "",
    aboveTwoMeters: "",
    access: "",
    fallingObjects: "",
    peopleBelow: "",
  };
}

export function isHeightContextComplete(context: HeightScopeContext) {
  return Boolean(
    context.heightWork &&
      context.aboveTwoMeters &&
      context.access &&
      context.fallingObjects &&
      context.peopleBelow,
  );
}

export function heightControlRole(controlId: string): ControlRoleView {
  const rule = HEIGHT_GOLDEN_RULE?.rule ?? "";
  if (controlId === "altura-sistema" && /prevenção de quedas/i.test(rule)) {
    return {
      role: "prevencao",
      label: "Prevenção",
      source: "Regra de Ouro 1 · sistema de prevenção de quedas",
    };
  }
  if (controlId === "altura-ancoragem" && /ponto de ancoragem/i.test(rule)) {
    return {
      role: "prevencao",
      label: "Prevenção",
      source: "Regra de Ouro 1 · ponto de ancoragem aprovado",
    };
  }
  return {
    role: null,
    label: "",
    source: null,
  };
}

export function plannedEvidenceFor(controlId: string): Array<{ kind: EvidenceKind; note: string }> {
  const control = getGeneralStandard("altura")?.controls.find((item) => item.id === controlId);
  const field = control?.criterion ?? "O TST confere a barreira no campo.";
  return [
    {
      kind: "presencial",
      note: field,
    },
    {
      kind: "documento",
      note: "Documento no local, se o TST tiver o original.",
    },
    {
      kind: "foto",
      note: "Foto da barreira, se o TST quiser guardar neste aparelho.",
    },
  ];
}

export function blankBarrierControls(controls: ShiftControlInput[]): BarrierControlRecord[] {
  return controls.map((control) => ({
    id: control.id,
    result: "pendente",
    fieldChecked: false,
    evidences: [],
  }));
}

export function blankHeightBarrier(controls: ShiftControlInput[]): HeightBarrierState {
  return {
    context: emptyHeightContext(),
    scopeReady: false,
    justification: "",
    graveImminent: false,
    consolidated: false,
    controls: blankBarrierControls(controls),
  };
}

export function isEvidenceResult(value: unknown): value is EvidenceResult {
  return (
    value === "pendente" ||
    value === "validada" ||
    value === "insuficiente" ||
    value === "inconsistente" ||
    value === "nao_verificavel"
  );
}

export function heightBarrierInUse(barrier: HeightBarrierState | undefined) {
  if (!barrier) return false;
  return (
    barrier.scopeReady ||
    barrier.graveImminent ||
    barrier.consolidated ||
    barrier.controls.some((control) => control.result !== "pendente" || control.fieldChecked || control.evidences.length > 0)
  );
}

export function isHeightBarrierState(value: unknown): value is HeightBarrierState {
  if (!value || typeof value !== "object") return false;
  const barrier = value as Partial<HeightBarrierState>;
  return (
    Boolean(barrier.context) &&
    typeof barrier.scopeReady === "boolean" &&
    typeof barrier.justification === "string" &&
    typeof barrier.graveImminent === "boolean" &&
    typeof barrier.consolidated === "boolean" &&
    Array.isArray(barrier.controls)
  );
}

export function mergeBarrierControls(
  stored: BarrierControlRecord[] | undefined,
  live: ShiftControlInput[],
): BarrierControlRecord[] {
  return live.map((control) => {
    const previous = stored?.find((item) => item.id === control.id);
    if (!previous || !isEvidenceResult(previous.result)) {
      return { id: control.id, result: "pendente", fieldChecked: false, evidences: [] };
    }
    return {
      id: control.id,
      result: previous.result,
      fieldChecked: Boolean(previous.fieldChecked),
      evidences: Array.isArray(previous.evidences) ? previous.evidences : [],
    };
  });
}

export function barrierResultToControlState(result: EvidenceResult): ControlCheckState {
  if (result === "validada") return "consigo_mostrar";
  if (result === "pendente") return "nao_verificado";
  return "nao_consigo_mostrar";
}

export function justifyHeightScope(context: HeightScopeContext, controlCount: number) {
  const parts = [
    "Escopo delimitado para o piloto de trabalho em altura.",
    `Entram só os ${controlCount} controles de teste da NR 35 já existentes nesta vaga.`,
    "A lista fechada não muda por inferência e a IA não completa controle.",
    "Norma geral de teste. Este texto não é Padrão Nexa.",
  ];
  if (context.heightWork === "nao") {
    parts.push("O TST informou que a tarefa não foi reconhecida como trabalho em altura. Corrija o contexto se a frente for outra. Os controles desta vaga permanecem os mesmos até a correção.");
  } else {
    parts.push("O TST reconheceu diferença de nível com risco de queda.");
  }
  if (context.aboveTwoMeters === "sim") {
    parts.push("A diferença de nível observada passa de 2,00 m, critério do controle de teste da NR 35.");
  } else if (context.aboveTwoMeters === "nao") {
    parts.push("O TST informou que a diferença de nível não passa de 2,00 m. A regra de ouro desta atividade continua citando 1,80 m. Os dois textos permanecem visíveis até o protocolo Nexa entrar.");
  } else {
    parts.push("A diferença de nível ainda não foi medida. O TST confere no campo.");
  }
  if (context.access === "andaime") parts.push("Acesso informado: andaime.");
  if (context.access === "pta") parts.push("Acesso informado: PTA/PEMT.");
  if (context.access === "escada") parts.push("Acesso informado: escada.");
  if (context.access === "outro") parts.push("Acesso informado: outro meio.");
  if (context.fallingObjects === "sim" || context.peopleBelow === "sim") {
    parts.push("Há condição de queda de objetos ou pessoas na área abaixo. O controle de isolamento da área abaixo permanece no escopo.");
  }
  parts.push("Corrigir o contexto reavalia esta justificativa e não inventa controle novo.");
  return parts.join(" ");
}

export function applyHeightScope(
  barrier: HeightBarrierState,
  context: HeightScopeContext,
  controls: ShiftControlInput[],
): HeightBarrierState {
  if (!isHeightContextComplete(context)) return barrier;
  return {
    ...barrier,
    context,
    scopeReady: true,
    justification: justifyHeightScope(context, controls.length),
    consolidated: false,
    controls: mergeBarrierControls(barrier.controls, controls),
  };
}

export function attachBarrierEvidence(
  barrier: HeightBarrierState,
  controlId: string,
  evidence: Omit<BarrierEvidenceRecord, "attachedAt">,
): HeightBarrierState {
  return {
    ...barrier,
    consolidated: false,
    controls: barrier.controls.map((control) => {
      if (control.id !== controlId) return control;
      const evidences = [
        ...control.evidences.filter((item) => item.kind !== evidence.kind),
        { ...evidence, attachedAt: new Date().toISOString() },
      ];
      const photoOrDocument = evidence.kind === "foto" || evidence.kind === "documento";
      const result =
        photoOrDocument && control.result === "pendente" ? "nao_verificavel" : control.result;
      return {
        ...control,
        evidences,
        result,
      };
    }),
  };
}

export function markFieldChecked(barrier: HeightBarrierState, controlId: string, checked: boolean): HeightBarrierState {
  return {
    ...barrier,
    consolidated: false,
    controls: barrier.controls.map((control) =>
      control.id === controlId ? { ...control, fieldChecked: checked } : control,
    ),
  };
}

export function setBarrierResult(
  barrier: HeightBarrierState,
  controlId: string,
  result: EvidenceResult,
): HeightBarrierState {
  return {
    ...barrier,
    consolidated: false,
    controls: barrier.controls.map((control) => {
      if (control.id !== controlId) return control;
      if (result === "validada" && !control.fieldChecked) {
        return { ...control, result: "nao_verificavel" };
      }
      return { ...control, result };
    }),
  };
}

export function unmarkBarrierControl(barrier: HeightBarrierState, controlId: string): HeightBarrierState {
  return {
    ...barrier,
    consolidated: false,
    controls: barrier.controls.map((control) =>
      control.id === controlId
        ? { id: control.id, result: "pendente", fieldChecked: false, evidences: [] }
        : control,
    ),
  };
}

export function controlEffectivenessUnvalidated(result: EvidenceResult) {
  return result !== "pendente" && result !== "validada";
}

export function graveImminentFromProcess(barrier: Pick<HeightBarrierState, "controls">) {
  return barrier.controls.some((control) => controlEffectivenessUnvalidated(control.result));
}

export function syncGraveImminentFromProcess(barrier: HeightBarrierState): HeightBarrierState {
  const graveImminent = graveImminentFromProcess(barrier);
  if (barrier.graveImminent === graveImminent && !(graveImminent && barrier.consolidated)) return barrier;
  return {
    ...barrier,
    graveImminent,
    consolidated: graveImminent ? false : barrier.consolidated,
  };
}

export function scopeProgress(barrier: HeightBarrierState) {
  const total = barrier.controls.length;
  const traversed = barrier.controls.filter((control) => control.result !== "pendente").length;
  const validated = barrier.controls.filter((control) => control.result === "validada").length;
  const open = barrier.controls.filter((control) => control.result !== "pendente" && control.result !== "validada").length;
  const percent = total > 0 ? Math.round((traversed / total) * 100) : 0;
  return { total, traversed, validated, open, percent };
}

export function canConsolidate(barrier: HeightBarrierState) {
  if (!barrier.scopeReady || graveImminentFromProcess(barrier)) return false;
  return barrier.controls.length > 0 && barrier.controls.every((control) => control.result !== "pendente");
}

export function consolidateBarrier(barrier: HeightBarrierState): HeightBarrierState {
  if (!canConsolidate(barrier)) return { ...barrier, consolidated: false };
  return { ...barrier, consolidated: true };
}

export function photoCannotAssertBarrier() {
  return [...PHOTO_CANNOT_ASSERT, PHOTO_DOES_NOT_APPROVE_BARRIER];
}

export function resultTone(result: EvidenceResult): "missing" | "seen" | "gap" {
  if (result === "validada") return "seen";
  if (result === "pendente") return "missing";
  return "gap";
}
