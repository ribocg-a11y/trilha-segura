import {
  FRONT_UNCLASSIFIED,
  SHIFT_LABEL,
  currentShiftContext,
  formatShiftDate,
  isShiftId,
  type ShiftContext,
  type ShiftId,
} from "./shift-verification";

export const TRAVOU_OWNER = "a validar pela unidade";
export const TRAVOU_DEADLINE = "a validar pela unidade";
export const TRAVOU_CHANNEL = null;
export const TRAVOU_STATUS = "no_aparelho" as const;
export const TRAVOU_DEVICE_NOTICE =
  "O registro ficou neste aparelho e ainda não chegou a uma pessoa.";
export const TRAVOU_STATUS_LABEL = "Ficou no aparelho · ainda não chegou a uma pessoa";

export const TRAVOU_REASONS = [
  { id: "barreira_nao_demonstravel", label: "Não consigo demonstrar a barreira" },
  { id: "falta_evidencia", label: "Falta evidência no local" },
  { id: "atividade_parada", label: "A atividade parou por esta lacuna" },
] as const;

export type TravouReasonId = (typeof TRAVOU_REASONS)[number]["id"];
export type TravouStatus = typeof TRAVOU_STATUS;
export type TravouSource = "ajuda" | "briefing" | "verificacao";

export type TravouRecord = {
  id: string;
  date: string;
  shift: ShiftId;
  activityId: string;
  activityName: string;
  reasonId: TravouReasonId;
  reason: string;
  couldNotShow: string;
  controlId: string | null;
  controlTitle: string | null;
  front: typeof FRONT_UNCLASSIFIED;
  owner: typeof TRAVOU_OWNER;
  returnDeadline: typeof TRAVOU_DEADLINE;
  channel: typeof TRAVOU_CHANNEL;
  status: TravouStatus;
  source: TravouSource;
  copyText: string;
  createdAt: string;
};

export type TravouInput = {
  activityId: string;
  activityName: string;
  reasonId: TravouReasonId;
  couldNotShow: string;
  controlId?: string | null;
  controlTitle?: string | null;
  source: TravouSource;
};

const REASON_IDS = TRAVOU_REASONS.map((item) => item.id);
const SOURCES: TravouSource[] = ["ajuda", "briefing", "verificacao"];

export function isTravouReasonId(value: unknown): value is TravouReasonId {
  return typeof value === "string" && REASON_IDS.includes(value as TravouReasonId);
}

export function travouReasonLabel(reasonId: TravouReasonId) {
  return TRAVOU_REASONS.find((item) => item.id === reasonId)?.label ?? reasonId;
}

export function isTravouSource(value: unknown): value is TravouSource {
  return typeof value === "string" && SOURCES.includes(value as TravouSource);
}

export function buildTravouCopyText(
  record: Pick<
    TravouRecord,
    | "activityName"
    | "date"
    | "shift"
    | "reason"
    | "couldNotShow"
    | "owner"
    | "returnDeadline"
  >,
) {
  return [
    "TRAVOU",
    `Atividade: ${record.activityName}`,
    `Data: ${formatShiftDate(record.date)} · Turno: ${SHIFT_LABEL[record.shift]}`,
    "Frente: a classificar",
    `Motivo: ${record.reason}`,
    `O que não pôde ser mostrado: ${record.couldNotShow}`,
    `Dono: ${record.owner}`,
    `Prazo: ${record.returnDeadline}`,
    "Canal oficial: ainda não existe",
    TRAVOU_DEVICE_NOTICE,
  ].join("\n");
}

export function createTravouRecord(
  input: TravouInput,
  now: Date = new Date(),
  context: ShiftContext = currentShiftContext(now),
): TravouRecord {
  const reason = travouReasonLabel(input.reasonId);
  const couldNotShow = input.couldNotShow.trim();
  const record: TravouRecord = {
    id: crypto.randomUUID(),
    date: context.date,
    shift: context.shift,
    activityId: input.activityId,
    activityName: input.activityName,
    reasonId: input.reasonId,
    reason,
    couldNotShow,
    controlId: input.controlId ?? null,
    controlTitle: input.controlTitle ?? null,
    front: FRONT_UNCLASSIFIED,
    owner: TRAVOU_OWNER,
    returnDeadline: TRAVOU_DEADLINE,
    channel: TRAVOU_CHANNEL,
    status: TRAVOU_STATUS,
    source: input.source,
    copyText: "",
    createdAt: now.toISOString(),
  };
  record.copyText = buildTravouCopyText(record);
  return record;
}

export function isTravouRecord(value: unknown): value is TravouRecord {
  if (!value || typeof value !== "object") return false;
  const record = value as Partial<TravouRecord>;
  return (
    typeof record.id === "string" &&
    record.id.length > 0 &&
    typeof record.date === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(record.date) &&
    isShiftId(record.shift) &&
    typeof record.activityId === "string" &&
    record.activityId.length > 0 &&
    typeof record.activityName === "string" &&
    isTravouReasonId(record.reasonId) &&
    typeof record.reason === "string" &&
    typeof record.couldNotShow === "string" &&
    record.couldNotShow.length > 0 &&
    (record.controlId === null || typeof record.controlId === "string") &&
    (record.controlTitle === null || typeof record.controlTitle === "string") &&
    record.front === FRONT_UNCLASSIFIED &&
    record.owner === TRAVOU_OWNER &&
    record.returnDeadline === TRAVOU_DEADLINE &&
    record.channel === TRAVOU_CHANNEL &&
    record.status === TRAVOU_STATUS &&
    isTravouSource(record.source) &&
    typeof record.copyText === "string" &&
    record.copyText.length > 0 &&
    typeof record.createdAt === "string"
  );
}

export function sameTravouGap(
  record: Pick<TravouRecord, "date" | "shift" | "activityId" | "controlId" | "couldNotShow">,
  activityId: string,
  couldNotShow: string,
  controlId: string | null,
  context: Pick<ShiftContext, "date" | "shift">,
) {
  if (record.date !== context.date || record.shift !== context.shift) return false;
  if (record.activityId !== activityId) return false;
  if (controlId && record.controlId) return record.controlId === controlId;
  return record.couldNotShow === couldNotShow;
}
