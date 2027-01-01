import { extractRevisionHint } from "./document-ocr";
import { PHOTO_CANNOT_ASSERT } from "./ai-help";

export type CameraCatalogItem = {
  id: string;
  codigo: string;
  titulo: string;
  revisao: string;
  papel: string;
  escopo: string;
  comoUsar?: string;
  unidade?: string;
  oficial?: boolean;
  aliases?: string[];
};

export type CameraModel = {
  trainedAt?: string | null;
  source?: string;
  aliases?: Record<string, string[]>;
  replacements?: Array<{ from: string; to: string }>;
};

export type VersionStatus = "correta" | "diferente" | "nao-lida" | "sem-numero-no-acervo";
export type UnitStatus = "vazante" | "outra-unidade" | "corporativo" | "nao-lida";

export type CameraAnalysis = {
  code: string | null;
  title: string | null;
  identityLabel: string;
  purpose: string;
  howToUse: string;
  revisionRead: string | null;
  revisionExpected: string | null;
  versionStatus: VersionStatus;
  versionLabel: string;
  unitStatus: UnitStatus;
  unitLabel: string;
  matched: boolean;
  trainingDocument: boolean;
  cannotAssert: string[];
};

export const CAMERA_UNKNOWN_PURPOSE = "A foto ainda não permite dizer para que este documento serve.";
export const CAMERA_UNKNOWN_USE = "Confirme o código no original vigente. A foto não aprova a atividade.";
export const CAMERA_TRAINING_NOTICE = "Documento sintético de treino. Não é documento oficial da Nexa.";

const OTHER_UNITS = ["unidade norte", "aripuana", "aripuanã", "juiz de fora", "tres marias", "três marias"];

export function foldCameraText(value: string) {
  return value
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export function compactCameraText(value: string) {
  return foldCameraText(value).replace(/\s+/g, "");
}

export function ocrCompact(value: string) {
  return compactCameraText(value).replace(/o/g, "0").replace(/[il]/g, "1");
}

export function repairCameraOcr(text: string, model?: CameraModel | null) {
  let next = text.replace(/\s+/g, " ").trim();
  for (const replacement of model?.replacements ?? []) {
    if (!replacement.from) continue;
    next = next.replaceAll(replacement.from, replacement.to);
  }
  return next;
}

export function extractCameraRevision(text: string) {
  const hinted = extractRevisionHint(text);
  if (hinted) return hinted;
  const folded = foldCameraText(text);
  const match = folded.match(/\b(?:revisao|rev)\s*([0-9]+(?:\s+[0-9]+)?)\b/);
  if (!match?.[1]) return null;
  return match[1].replace(/\s+/, ".");
}

const FIELD_LABELS = ["codigo", "código", "titulo", "título", "revisao", "revisão", "unidade", "para que serve", "como usar", "o que conferir"];

function findFieldIndex(folded: string, needle: string) {
  let from = 0;
  while (from < folded.length) {
    const index = folded.indexOf(needle, from);
    if (index < 0) return -1;
    const before = folded.slice(Math.max(0, index - 8), index);
    if (needle === "unidade" && (before.endsWith("outra ") || before.endsWith("da ") || before.endsWith("de "))) {
      from = index + needle.length;
      continue;
    }
    return index;
  }
  return -1;
}

function extractLabeledValue(text: string, labels: string[]) {
  const source = text.replace(/\s+/g, " ").trim();
  const folded = foldCameraText(source);
  for (const label of labels) {
    const needle = foldCameraText(label);
    const index = findFieldIndex(folded, needle);
    if (index < 0) continue;
    const afterFolded = folded.slice(index + needle.length).trim();
    let end = afterFolded.length;
    for (const field of FIELD_LABELS) {
      const foldedField = foldCameraText(field);
      if (foldedField === needle) continue;
      const stop = afterFolded.search(new RegExp(`\\b${foldedField}\\b`));
      if (stop >= 0 && stop < end) end = stop;
    }
    const foldedValue = afterFolded.slice(0, end).trim();
    if (foldedValue.length < 3) continue;
    const value = foldedValue;
    if (value.length >= 3) return value;
  }
  return null;
}

function catalogHowToUse(item: CameraCatalogItem) {
  if (item.comoUsar?.trim()) return item.comoUsar.trim();
  return `Use este documento para: ${item.papel}. Confira código, revisão e unidade no original vigente. A foto não aprova a atividade.`;
}

function catalogUnit(item: CameraCatalogItem): { status: UnitStatus; label: string } {
  if (item.unidade) {
    const folded = foldCameraText(item.unidade);
    if (folded.includes("vazante")) return { status: "vazante", label: "Sim. O documento é da unidade Vazante." };
    if (folded.includes("nexa") || folded.includes("corporativ")) {
      return { status: "corporativo", label: "Não. É documento corporativo Nexa, não específico da unidade Vazante." };
    }
    return { status: "outra-unidade", label: `Não. O documento é da ${item.unidade}.` };
  }
  if (item.escopo === "vazante" || compactCameraText(item.codigo).includes("vz")) {
    return { status: "vazante", label: "Sim. O documento é da unidade Vazante." };
  }
  if (item.escopo === "nexa") {
    return { status: "corporativo", label: "Não. É documento corporativo Nexa, não específico da unidade Vazante." };
  }
  if (item.escopo && item.escopo !== "treino") {
    return { status: "outra-unidade", label: `Não. O acervo classifica este documento no escopo ${item.escopo}.` };
  }
  return { status: "nao-lida", label: "A foto ainda não permite afirmar se o documento é da unidade Vazante." };
}

function classifyUnitText(value: string): { status: UnitStatus; label: string } | null {
  const folded = foldCameraText(value);
  if (!folded) return null;
  if (OTHER_UNITS.some((unit) => folded.includes(foldCameraText(unit))) || folded.includes("outra unidade")) {
    return { status: "outra-unidade", label: "Não. A foto indica outra unidade, não Vazante." };
  }
  if (folded.includes("nexa corporativo") || folded === "nexa" || folded.includes("corporativo")) {
    return { status: "corporativo", label: "Não. A foto indica documento corporativo, não específico de Vazante." };
  }
  if (/\bvazante\b/.test(folded)) {
    return { status: "vazante", label: "Sim. A foto indica a unidade Vazante." };
  }
  return null;
}

function readUnitFromPhoto(text: string): { status: UnitStatus; label: string } | null {
  const labeled = extractLabeledValue(text, ["unidade"]);
  if (labeled) {
    const classified = classifyUnitText(labeled);
    if (classified) return classified;
  }
  const folded = foldCameraText(text);
  if (/\btr vz cam\b/.test(folded) || /-vz-/.test(text.toLowerCase())) {
    return { status: "vazante", label: "Sim. A foto indica a unidade Vazante." };
  }
  return null;
}

function revisionsMatch(read: string, expected: string) {
  const left = foldCameraText(read).replace(/\s+/g, "");
  const right = foldCameraText(expected).replace(/\s+/g, "");
  return left === right || right.includes(left) || left.includes(right);
}

function expectedHasNumber(revision: string) {
  return /\d/.test(revision) && !/^padrao nexa$/i.test(foldCameraText(revision));
}

export function findCameraCatalogItem(items: CameraCatalogItem[], text: string, model?: CameraModel | null) {
  const repaired = repairCameraOcr(text, model);
  const packed = ocrCompact(repaired);
  const folded = foldCameraText(repaired);
  if (!packed) return null;

  const byCode = items
    .filter((item) => ocrCompact(item.codigo).length >= 6 && packed.includes(ocrCompact(item.codigo)))
    .sort((left, right) => ocrCompact(right.codigo).length - ocrCompact(left.codigo).length)[0];
  if (byCode) return byCode;

  for (const item of items) {
    const learned = model?.aliases?.[item.codigo] ?? [];
    const aliases = [...(item.aliases ?? []), ...learned, item.titulo, item.id];
    if (aliases.some((alias) => {
      const aliasPacked = ocrCompact(alias);
      const aliasFolded = foldCameraText(alias);
      return (aliasPacked.length >= 6 && packed.includes(aliasPacked)) || (aliasFolded.length >= 8 && folded.includes(aliasFolded));
    })) {
      return item;
    }
  }
  return null;
}

export function catalogItemFromAcervo(item: {
  id: string;
  codigo: string;
  titulo: string;
  revisao: string;
  papel: string;
  escopo: string;
}): CameraCatalogItem {
  return {
    id: item.id,
    codigo: item.codigo,
    titulo: item.titulo,
    revisao: item.revisao,
    papel: item.papel,
    escopo: item.escopo,
    oficial: true,
    unidade: item.escopo === "vazante" ? "Vazante" : item.escopo === "nexa" ? "Nexa corporativo" : item.escopo,
  };
}

export function catalogItemFromOfficial(document: {
  id: string;
  code: string;
  title: string;
  revision: string;
  purpose: string;
  howToUse: string;
  aliases?: string[];
}): CameraCatalogItem {
  const vazante = document.code.includes("-VZ-") || (document.aliases ?? []).some((alias) => alias.includes("-VZ-") || /vazante/i.test(alias));
  return {
    id: document.id,
    codigo: document.code,
    titulo: document.title,
    revisao: document.revision,
    papel: document.purpose,
    comoUsar: document.howToUse,
    escopo: vazante ? "vazante" : "nexa",
    unidade: vazante ? "Vazante" : "Nexa corporativo",
    oficial: true,
    aliases: document.aliases,
  };
}

export function analyzeCameraDocument(input: {
  ocrText?: string | null;
  typedCode?: string | null;
  typedRevision?: string | null;
  catalog: CameraCatalogItem[];
  model?: CameraModel | null;
}): CameraAnalysis {
  const raw = [input.typedCode, input.typedRevision, input.ocrText].filter(Boolean).join(" ");
  const text = repairCameraOcr(raw, input.model);
  const matched = findCameraCatalogItem(input.catalog, text, input.model);
  const revisionRead = input.typedRevision?.trim() || extractCameraRevision(text);
  const labeledPurpose = extractLabeledValue(text, ["para que serve"]);
  const labeledUse = extractLabeledValue(text, ["como usar"]);
  const photoUnit = readUnitFromPhoto(text);
  const catalogUnitInfo = matched ? catalogUnit(matched) : null;
  const unit = catalogUnitInfo ?? photoUnit ?? {
    status: "nao-lida" as const,
    label: "A foto ainda não permite afirmar se o documento é da unidade Vazante.",
  };

  let versionStatus: VersionStatus = "nao-lida";
  let versionLabel = "A revisão ainda não foi lida na foto.";
  if (matched && revisionRead && expectedHasNumber(matched.revisao)) {
    if (revisionsMatch(revisionRead, matched.revisao)) {
      versionStatus = "correta";
      versionLabel = `Sim. A revisão lida (${revisionRead}) confere com a revisão registrada (${matched.revisao}).`;
    } else {
      versionStatus = "diferente";
      versionLabel = `Não. A revisão lida (${revisionRead}) é diferente da revisão registrada (${matched.revisao}). Use o original vigente.`;
    }
  } else if (matched && !expectedHasNumber(matched.revisao)) {
    versionStatus = "sem-numero-no-acervo";
    versionLabel = revisionRead
      ? `A foto mostra revisão ${revisionRead}. O acervo registra ${matched.revisao}. Confirme a versão vigente na unidade.`
      : `O acervo registra ${matched.revisao}. A foto não mostrou um número de revisão para comparar.`;
  } else if (revisionRead) {
    versionLabel = `Revisão lida na foto: ${revisionRead}. Ainda não há documento cruzado para dizer se a versão está correta.`;
  }

  const trainingDocument = Boolean(matched && (matched.oficial === false || matched.codigo.startsWith("TR-")));
  const purpose = matched?.papel || labeledPurpose || CAMERA_UNKNOWN_PURPOSE;
  const howToUse = matched ? catalogHowToUse(matched) : labeledUse || CAMERA_UNKNOWN_USE;

  return {
    code: matched?.codigo ?? (input.typedCode?.trim() || null),
    title: matched?.titulo ?? extractLabeledValue(text, ["titulo"]),
    identityLabel: matched
      ? `${matched.titulo} (${matched.codigo})`
      : "Documento ainda não identificado no catálogo de leitura.",
    purpose: trainingDocument ? `${purpose} ${CAMERA_TRAINING_NOTICE}` : purpose,
    howToUse,
    revisionRead,
    revisionExpected: matched?.revisao ?? null,
    versionStatus,
    versionLabel,
    unitStatus: unit.status,
    unitLabel: unit.label,
    matched: Boolean(matched),
    trainingDocument,
    cannotAssert: [...PHOTO_CANNOT_ASSERT],
  };
}

export function scoreCameraAnalysis(
  analysis: CameraAnalysis,
  expected: {
    codigo?: string | null;
    purposeIncludes?: string;
    howToUseIncludes?: string;
    versionStatus: VersionStatus;
    unitStatus: UnitStatus;
    identified: boolean;
  },
) {
  const identity = expected.identified
    ? analysis.matched && analysis.code === expected.codigo
    : !analysis.matched;
  const purpose = expected.purposeIncludes
    ? foldCameraText(analysis.purpose).includes(foldCameraText(expected.purposeIncludes))
    : expected.identified
      ? analysis.purpose !== CAMERA_UNKNOWN_PURPOSE
      : analysis.purpose === CAMERA_UNKNOWN_PURPOSE;
  const howToUse = expected.howToUseIncludes
    ? foldCameraText(analysis.howToUse).includes(foldCameraText(expected.howToUseIncludes))
    : expected.identified
      ? analysis.howToUse !== CAMERA_UNKNOWN_USE
      : analysis.howToUse === CAMERA_UNKNOWN_USE;
  const version = analysis.versionStatus === expected.versionStatus;
  const unit = analysis.unitStatus === expected.unitStatus;
  const checks = { identity, purpose, howToUse, version, unit };
  const passed = Object.values(checks).filter(Boolean).length;
  return { checks, passed, total: 5, ok: passed === 5 };
}
