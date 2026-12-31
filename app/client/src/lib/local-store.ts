import {
  HEIGHT_PILOT_ACTIVITY_ID,
  applyHeightScope,
  attachBarrierEvidence,
  barrierResultToControlState,
  blankHeightBarrier,
  consolidateBarrier,
  isHeightBarrierState,
  markFieldChecked,
  heightBarrierInUse,
  mergeBarrierControls,
  setBarrierResult,
  setGraveImminent,
  unmarkBarrierControl,
  type BarrierEvidenceRecord,
  type EvidenceResult,
  type HeightBarrierState,
  type HeightScopeContext,
} from "./barrier-map";
import {
  FRONT_UNCLASSIFIED,
  blankShiftVerification,
  currentShiftContext,
  isCurrentShiftRecord,
  isDatedShiftRecord,
  markControlGap,
  markControlSeen,
  markHappyPath,
  mergeControls,
  overallState,
  unmarkControlGap,
  type ShiftControlInput,
  type ShiftContext,
  type ShiftVerificationRecord,
} from "./shift-verification";
import {
  TRAVOU_DEVICE_NOTICE,
  createTravouRecord,
  isTravouRecord,
  sameTravouGap,
  type TravouInput,
  type TravouRecord,
} from "./travou";

export type EscalationRecord = {
  id: string;
  question: string;
  owner: string;
  returnDeadline: string;
  createdAt: string;
  status: "aberto";
  delivery: "no_aparelho";
  copyText: string;
};

export type PhotoReadingRecord = {
  id: string;
  fileName: string;
  quality: string;
  matchedCode: string | null;
  revision?: string | null;
  createdAt: string;
  lowConfidence: boolean;
};

export type UsageRecord = {
  id: string;
  kind: string;
  detail: string;
  createdAt: string;
};

export type AccessLocationRecord = {
  id: string;
  sessionId: string;
  path: string;
  status: "capturada" | "negada" | "indisponivel" | "erro";
  latitude?: number;
  longitude?: number;
  accuracyMeters?: number;
  zone: "a_classificar";
  createdAt: string;
};

export type {
  ShiftControlRecord,
  ShiftVerificationRecord,
  ShiftVerificationState,
} from "./shift-verification";

export type { TravouRecord, TravouInput, TravouReasonId, TravouSource } from "./travou";

const KEYS = {
  escalations: "trilha-escalations",
  readings: "trilha-photo-readings",
  usage: "trilha-usage",
  locations: "trilha-access-locations",
  verifications: "trilha-control-verifications",
  shiftVerifications: "trilha-shift-verifications",
  travou: "trilha-travou",
  preparations: "trilha-deadline-preparations",
  alerts: "trilha-deadline-alerts",
};

function read<T>(key: string, fallback: T): T {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "null") ?? fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  localStorage.setItem(key, JSON.stringify(value));
}

export function recordUsage(kind: string, detail: string) {
  const next = [{ id: crypto.randomUUID(), kind, detail, createdAt: new Date().toISOString() }, ...read<UsageRecord[]>(KEYS.usage, [])].slice(0, 80);
  write(KEYS.usage, next);
}

export function saveAccessLocation(record: AccessLocationRecord) {
  const next = [record, ...read<AccessLocationRecord[]>(KEYS.locations, [])].slice(0, 200);
  write(KEYS.locations, next);
  recordUsage("localizacao", record.status);
}

export function readAccessLocations() {
  return read<AccessLocationRecord[]>(KEYS.locations, []);
}

function escalationCopyText(question: string) {
  return [
    "ENCAMINHAMENTO",
    `Pergunta: ${question}`,
    "Dono: a validar pela unidade",
    "Prazo: a validar pela unidade",
    "Canal oficial: ainda não existe",
    TRAVOU_DEVICE_NOTICE,
  ].join("\n");
}

function normalizeEscalation(value: unknown): EscalationRecord | null {
  if (!value || typeof value !== "object") return null;
  const record = value as Partial<EscalationRecord>;
  if (typeof record.id !== "string" || typeof record.question !== "string" || typeof record.createdAt !== "string") {
    return null;
  }
  return {
    id: record.id,
    question: record.question,
    owner: "a validar pela unidade",
    returnDeadline: "a validar pela unidade",
    createdAt: record.createdAt,
    status: "aberto",
    delivery: "no_aparelho",
    copyText: typeof record.copyText === "string" && record.copyText.length > 0 ? record.copyText : escalationCopyText(record.question),
  };
}

export function readEscalations() {
  const stored = read<unknown>(KEYS.escalations, []);
  if (!Array.isArray(stored)) return [];
  return stored.map(normalizeEscalation).filter((record): record is EscalationRecord => Boolean(record));
}

export function saveEscalation(question: string) {
  const record: EscalationRecord = {
    id: crypto.randomUUID(),
    question,
    owner: "a validar pela unidade",
    returnDeadline: "a validar pela unidade",
    createdAt: new Date().toISOString(),
    status: "aberto",
    delivery: "no_aparelho",
    copyText: escalationCopyText(question),
  };
  write(KEYS.escalations, [record, ...readEscalations()]);
  recordUsage("encaminhamento", question);
  return record;
}

export function savePhotoReading(record: Omit<PhotoReadingRecord, "id" | "createdAt">) {
  const next = [{ ...record, id: crypto.randomUUID(), createdAt: new Date().toISOString() }, ...read<PhotoReadingRecord[]>(KEYS.readings, [])];
  write(KEYS.readings, next);
  recordUsage("foto", record.fileName);
}

function readDatedShiftVerifications(): ShiftVerificationRecord[] {
  const stored = read<unknown>(KEYS.shiftVerifications, []);
  if (!Array.isArray(stored)) return [];
  return stored.filter(isDatedShiftRecord).map((record) => ({
    ...record,
    front: FRONT_UNCLASSIFIED,
  }));
}

function writeShiftVerifications(records: ShiftVerificationRecord[]) {
  write(KEYS.shiftVerifications, records.slice(0, 80));
}

export function readShiftVerifications() {
  return readDatedShiftVerifications();
}

export function readCurrentShiftVerifications(now: Date = new Date()) {
  const context = currentShiftContext(now);
  return readDatedShiftVerifications().filter((record) => isCurrentShiftRecord(record, context));
}

function withHeightBarrier(
  record: ShiftVerificationRecord,
  controls: ShiftControlInput[],
): ShiftVerificationRecord {
  if (record.activityId !== HEIGHT_PILOT_ACTIVITY_ID) return record;
  const barrier = isHeightBarrierState(record.barrier)
    ? { ...record.barrier, controls: mergeBarrierControls(record.barrier.controls, controls) }
    : blankHeightBarrier(controls);
  const nextControls = record.controls.map((control) => {
    const barrierControl = barrier.controls.find((item) => item.id === control.id);
    return {
      ...control,
      state: barrierResultToControlState(barrierControl?.result ?? "pendente"),
    };
  });
  const derived = overallState(nextControls, record.state);
  return {
    ...record,
    barrier,
    controls: nextControls,
    state: barrier.graveImminent ? "lacuna" : derived === "consigo_mostrar" && !barrier.scopeReady ? "nao_verificado" : derived,
  };
}

export function readCurrentShiftVerification(
  activityId: string,
  activityName: string,
  controls: ShiftControlInput[],
  now: Date = new Date(),
  context: ShiftContext = currentShiftContext(now),
): ShiftVerificationRecord {
  const stored = readDatedShiftVerifications().find(
    (record) => record.activityId === activityId && isCurrentShiftRecord(record, context),
  );
  if (!stored) {
    const blank = blankShiftVerification(activityId, activityName, controls, context);
    return activityId === HEIGHT_PILOT_ACTIVITY_ID
      ? { ...blank, barrier: blankHeightBarrier(controls) }
      : blank;
  }
  const merged = mergeControls(stored.controls, controls);
  const next = {
    ...stored,
    activityName,
    front: FRONT_UNCLASSIFIED,
    controls: merged,
    state: overallState(merged, stored.state),
  };
  if (activityId !== HEIGHT_PILOT_ACTIVITY_ID) return next;
  if (isHeightBarrierState(stored.barrier) && heightBarrierInUse(stored.barrier)) {
    return withHeightBarrier(next, controls);
  }
  return { ...next, barrier: isHeightBarrierState(stored.barrier) ? stored.barrier : blankHeightBarrier(controls) };
}

export function saveShiftVerification(record: ShiftVerificationRecord) {
  const aligned = record.activityId === HEIGHT_PILOT_ACTIVITY_ID && isHeightBarrierState(record.barrier) && heightBarrierInUse(record.barrier)
    ? withHeightBarrier(record, record.controls)
    : record;
  const nextRecord: ShiftVerificationRecord = {
    ...aligned,
    front: FRONT_UNCLASSIFIED,
    state: aligned.activityId === HEIGHT_PILOT_ACTIVITY_ID && heightBarrierInUse(aligned.barrier)
      ? aligned.state
      : overallState(aligned.controls, aligned.state),
    updatedAt: new Date().toISOString(),
  };
  const current = readDatedShiftVerifications().filter(
    (item) => !(item.activityId === nextRecord.activityId && item.date === nextRecord.date && item.shift === nextRecord.shift),
  );
  writeShiftVerifications([nextRecord, ...current]);
  recordUsage("verificacao", `${nextRecord.activityId}:${nextRecord.date}:${nextRecord.shift}:${nextRecord.state}`);
  return nextRecord;
}

export function saveHappyPathVerification(
  activityId: string,
  activityName: string,
  controls: ShiftControlInput[],
  now: Date = new Date(),
) {
  const current = readCurrentShiftVerification(activityId, activityName, controls, now);
  return saveShiftVerification(markHappyPath(current));
}

export function saveControlSeenVerification(
  activityId: string,
  activityName: string,
  controls: ShiftControlInput[],
  controlId: string,
  now: Date = new Date(),
) {
  const current = readCurrentShiftVerification(activityId, activityName, controls, now);
  return saveShiftVerification(markControlSeen(current, controlId));
}

export function saveControlGapVerification(
  activityId: string,
  activityName: string,
  controls: ShiftControlInput[],
  controlId: string,
  now: Date = new Date(),
) {
  const current = readCurrentShiftVerification(activityId, activityName, controls, now);
  return saveShiftVerification(markControlGap(current, controlId));
}

export function saveControlUnmarkVerification(
  activityId: string,
  activityName: string,
  controls: ShiftControlInput[],
  controlId: string,
  now: Date = new Date(),
) {
  const current = readCurrentShiftVerification(activityId, activityName, controls, now);
  if (activityId === HEIGHT_PILOT_ACTIVITY_ID && current.barrier && heightBarrierInUse(current.barrier)) {
    return saveShiftVerification({
      ...current,
      barrier: unmarkBarrierControl(current.barrier, controlId),
    });
  }
  return saveShiftVerification(unmarkControlGap(current, controlId));
}

function saveHeightBarrier(
  activityName: string,
  controls: ShiftControlInput[],
  barrier: HeightBarrierState,
  now: Date,
) {
  const current = readCurrentShiftVerification(HEIGHT_PILOT_ACTIVITY_ID, activityName, controls, now);
  return saveShiftVerification({ ...current, barrier });
}

export function saveHeightScope(
  activityName: string,
  controls: ShiftControlInput[],
  context: HeightScopeContext,
  now: Date = new Date(),
) {
  const current = readCurrentShiftVerification(HEIGHT_PILOT_ACTIVITY_ID, activityName, controls, now);
  const barrier = applyHeightScope(current.barrier ?? blankHeightBarrier(controls), context, controls);
  return saveHeightBarrier(activityName, controls, barrier, now);
}

export function saveHeightEvidence(
  activityName: string,
  controls: ShiftControlInput[],
  controlId: string,
  evidence: Omit<BarrierEvidenceRecord, "attachedAt">,
  now: Date = new Date(),
) {
  const current = readCurrentShiftVerification(HEIGHT_PILOT_ACTIVITY_ID, activityName, controls, now);
  const barrier = attachBarrierEvidence(current.barrier ?? blankHeightBarrier(controls), controlId, evidence);
  return saveHeightBarrier(activityName, controls, barrier, now);
}

export function saveHeightFieldCheck(
  activityName: string,
  controls: ShiftControlInput[],
  controlId: string,
  checked: boolean,
  now: Date = new Date(),
) {
  const current = readCurrentShiftVerification(HEIGHT_PILOT_ACTIVITY_ID, activityName, controls, now);
  const barrier = markFieldChecked(current.barrier ?? blankHeightBarrier(controls), controlId, checked);
  return saveHeightBarrier(activityName, controls, barrier, now);
}

export function saveHeightResult(
  activityName: string,
  controls: ShiftControlInput[],
  controlId: string,
  result: EvidenceResult,
  now: Date = new Date(),
) {
  const current = readCurrentShiftVerification(HEIGHT_PILOT_ACTIVITY_ID, activityName, controls, now);
  const barrier = setBarrierResult(current.barrier ?? blankHeightBarrier(controls), controlId, result);
  return saveHeightBarrier(activityName, controls, barrier, now);
}

export function saveHeightGraveImminent(
  activityName: string,
  controls: ShiftControlInput[],
  graveImminent: boolean,
  now: Date = new Date(),
) {
  const current = readCurrentShiftVerification(HEIGHT_PILOT_ACTIVITY_ID, activityName, controls, now);
  const barrier = setGraveImminent(current.barrier ?? blankHeightBarrier(controls), graveImminent);
  return saveHeightBarrier(activityName, controls, barrier, now);
}

export function saveHeightConsolidation(
  activityName: string,
  controls: ShiftControlInput[],
  now: Date = new Date(),
) {
  const current = readCurrentShiftVerification(HEIGHT_PILOT_ACTIVITY_ID, activityName, controls, now);
  const barrier = consolidateBarrier(current.barrier ?? blankHeightBarrier(controls));
  return saveHeightBarrier(activityName, controls, barrier, now);
}

function readStoredTravou(): TravouRecord[] {
  const stored = read<unknown>(KEYS.travou, []);
  if (!Array.isArray(stored)) return [];
  return stored.filter(isTravouRecord);
}

export function readTravouRecords() {
  return readStoredTravou();
}

export function readCurrentShiftTravouRecords(now: Date = new Date()) {
  const context = currentShiftContext(now);
  return readStoredTravou().filter((record) => record.date === context.date && record.shift === context.shift);
}

export function findTravouForGap(
  activityId: string,
  couldNotShow: string,
  controlId: string | null = null,
  now: Date = new Date(),
) {
  const context = currentShiftContext(now);
  return (
    readStoredTravou().find((record) => sameTravouGap(record, activityId, couldNotShow, controlId, context)) ?? null
  );
}

export function saveTravou(input: TravouInput, now: Date = new Date()) {
  const existing = findTravouForGap(input.activityId, input.couldNotShow.trim(), input.controlId ?? null, now);
  if (existing) return existing;
  const record = createTravouRecord(input, now);
  write(KEYS.travou, [record, ...readStoredTravou()].slice(0, 80));
  recordUsage("travou", `${record.activityId}:${record.reasonId}:${record.couldNotShow}`);
  return record;
}

export function readAdminSnapshot() {
  return {
    escalations: readEscalations(),
    readings: read<PhotoReadingRecord[]>(KEYS.readings, []),
    usage: read<UsageRecord[]>(KEYS.usage, []),
    locations: read<AccessLocationRecord[]>(KEYS.locations, []),
    verifications: readCurrentShiftVerifications(),
    travou: readTravouRecords(),
  };
}

export function saveVerification(key: string, value: string) {
  const current = read<Record<string, string>>(KEYS.verifications, {});
  current[key] = value;
  write(KEYS.verifications, current);
  recordUsage("verificacao", key);
}

export function readPreparations() {
  return read<string[]>(KEYS.preparations, []);
}

export function togglePreparation(id: string) {
  const current = readPreparations();
  const next = current.includes(id) ? current.filter((item) => item !== id) : [...current, id];
  write(KEYS.preparations, next);
  return next;
}

export function readAlerts() {
  return read<string[]>(KEYS.alerts, []);
}

export function toggleAlert(id: string) {
  const current = readAlerts();
  const next = current.includes(id) ? current.filter((item) => item !== id) : [...current, id];
  write(KEYS.alerts, next);
  recordUsage("alerta", id);
  return next;
}
