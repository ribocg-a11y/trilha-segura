import { extractRevisionHint } from "./document-ocr";
import { extractDocumentCode, findDocument } from "./pilot-data";
import { AI_DOES_NOT_PUBLISH, PHOTO_DOES_NOT_APPROVE } from "./content-slots";

export const AI_HELP_LIMITS = {
  completesControlList: false,
  releasesMobilization: false,
  choosesOwner: false,
  publishesRule: false,
} as const;

export const AI_DOES_NOT_COMPLETE_CONTROLS = "A IA não completa lista de controle.";
export const AI_DOES_NOT_RELEASE_MOBILIZATION = "A IA não libera mobilização.";
export const AI_DOES_NOT_CHOOSE_OWNER = "A IA não escolhe dono.";
export const OWNER_STILL_OPEN = "Dono e prazo · a validar pela unidade";

export const PHOTO_CANNOT_ASSERT = [
  PHOTO_DOES_NOT_APPROVE,
  "A foto não substitui o original vigente.",
  "A foto não confirma que a barreira está no campo.",
  AI_DOES_NOT_COMPLETE_CONTROLS,
  AI_DOES_NOT_PUBLISH,
] as const;

export type DocumentReadingHelp = {
  code: string | null;
  revision: string | null;
  cannotAssert: string[];
  summary: string;
  completesControlList: false;
  releasesMobilization: false;
  choosesOwner: false;
  publishesRule: false;
};

export type VerificationGapInput = {
  activityName?: string | null;
  activityId?: string | null;
  control?: string | null;
  reason?: string | null;
  date?: string | null;
  shift?: string | null;
};

export type TravouDraft = {
  text: string;
  owner: typeof OWNER_STILL_OPEN;
  choosesOwner: false;
  publishesRule: false;
};

function clean(value?: string | null) {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

function usableRevision(value?: string | null) {
  const cleaned = clean(value);
  if (!cleaned) return null;
  if (/^padr[aã]o nexa$/i.test(cleaned)) return null;
  return cleaned;
}

function extractReadableCode(text: string) {
  const fromPilot = extractDocumentCode(text);
  if (fromPilot) return fromPilot;
  const fromCatalog = findDocument(text)?.code;
  if (fromCatalog) return fromCatalog;
  const compact = text.toUpperCase().replace(/\s+/g, "");
  return compact.match(/[A-Z]{2,4}(?:-[A-Z0-9]{2,}){2,}-PT/)?.[0] ?? null;
}

export function describeDocumentReading(input: {
  ocrText?: string | null;
  typedCode?: string | null;
  typedRevision?: string | null;
  matchedCode?: string | null;
  matchedRevision?: string | null;
}): DocumentReadingHelp {
  const ocrText = input.ocrText ?? "";
  const code =
    clean(input.typedCode) ??
    clean(input.matchedCode) ??
    extractReadableCode(ocrText);
  const revision =
    usableRevision(input.typedRevision) ??
    usableRevision(input.matchedRevision) ??
    extractRevisionHint(ocrText);

  const codeLine = code ? `Código apontado: ${code}.` : "Código ainda não lido na foto.";
  const revisionLine = revision ? `Revisão apontada: ${revision}.` : "Revisão ainda não lida na foto.";
  const cannotAssert = [...PHOTO_CANNOT_ASSERT];

  return {
    code,
    revision,
    cannotAssert,
    summary: `${codeLine} ${revisionLine} A foto não permite afirmar aprovação da atividade, vigência do original nem presença da barreira no campo. ${AI_DOES_NOT_COMPLETE_CONTROLS} ${AI_DOES_NOT_PUBLISH}`,
    ...AI_HELP_LIMITS,
  };
}

export function travouTextFromGap(gap: VerificationGapInput | null | undefined): TravouDraft | null {
  if (!gap) return null;
  const activity = clean(gap.activityName) ?? clean(gap.activityId);
  const control = clean(gap.control);
  const reason = clean(gap.reason);
  if (!activity && !control && !reason) return null;

  const parts = ["Travou."];
  if (activity) parts.push(`Atividade: ${activity}.`);
  if (control) parts.push(`Não foi possível mostrar: ${control}.`);
  if (reason) parts.push(`Motivo: ${reason}.`);
  if (clean(gap.date) || clean(gap.shift)) {
    parts.push(`Turno: ${[clean(gap.date), clean(gap.shift)].filter(Boolean).join(" · ")}.`);
  }
  parts.push(`${OWNER_STILL_OPEN}.`);
  parts.push(AI_DOES_NOT_CHOOSE_OWNER);
  parts.push(AI_DOES_NOT_PUBLISH);

  return {
    text: parts.join(" "),
    owner: OWNER_STILL_OPEN,
    choosesOwner: false,
    publishesRule: false,
  };
}
