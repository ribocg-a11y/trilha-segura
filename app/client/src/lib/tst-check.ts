export const TST_CHECK_PURPOSE =
  "Esta tela ajuda o TST a conferir a tarefa agora. Observe o campo, lembre a norma e vá ver o que ainda precisa estar garantido.";

export const TST_DEVICE_NOTICE =
  "Nada saiu deste aparelho. A anotação ficou só aqui, para você conferir a tarefa agora.";

export const TST_GAP_NOTE =
  "Você marcou que esta barreira não pode ser mostrada agora. A anotação ficou só neste aparelho.";

export const TST_STOP_RULE =
  "Se uma barreira crítica não estiver presente, compatível, compreendida ou demonstrável, a atividade não deve ser tratada como controlada. Confira no campo o que ainda precisa estar garantido. A anotação desta verificação fica neste aparelho.";

export const TST_TRAVOU_HEADING = "Anotar neste aparelho";

export const TST_TRAVOU_INTRO =
  "Guarde o motivo neste aparelho. Depois volte ao campo e faça a conferência indicada acima.";

export function shortRuleSource(sourceLabel: string, sourceKind: "norma_geral" | "nexa") {
  if (sourceKind === "nexa") return sourceLabel;
  return sourceLabel.match(/NR\s*\d+/i)?.[0] ?? sourceLabel;
}

export function controlRuleReminder(
  sourceLabel: string,
  sourceKind: "norma_geral" | "nexa",
  criterion: string,
) {
  const source = shortRuleSource(sourceLabel, sourceKind);
  if (sourceKind === "nexa") {
    return `Lembre o padrão (${source}): ${criterion}`;
  }
  return `Lembre a regra da ${source}: ${criterion}`;
}

export function controlGoCheck(title: string) {
  return `Vá ao campo e observe agora: ${title}.`;
}

export function tstTravouCopyLooksLikeHandoff(text: string) {
  return /encaminh|fila|dono|prazo|responsável definido|ainda não chegou a uma pessoa|canal oficial|texto pronto para copiar/i.test(
    text,
  );
}
