import {
  FRONT_UNCLASSIFIED,
  blankShiftVerification,
  currentShiftContext,
  isCurrentShiftRecord,
  isDatedShiftRecord,
  markControlGap,
  markHappyPath,
  mergeControls,
  overallState,
  type ShiftControlInput,
  type ShiftContext,
  type ShiftVerificationRecord,
} from "./shift-verification";

export type EscalationRecord = {
  id: string;
  question: string;
  owner: string;
  returnDeadline: string;
  createdAt: string;
  status: "aberto";
};

export type PhotoReadingRecord = {
  id: string;
  fileName: string;
  quality: string;
  matchedCode: string | null;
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

const KEYS = {
  escalations: "trilha-escalations",
  readings: "trilha-photo-readings",
  usage: "trilha-usage",
  locations: "trilha-access-locations",
  verifications: "trilha-control-verifications",
  shiftVerifications: "trilha-shift-verifications",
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

export function saveEscalation(question: string) {
  const record: EscalationRecord = {
    id: crypto.randomUUID(),
    question,
    owner: "Responsável do tema · a validar pela unidade",
    returnDeadline: "Prazo de retorno · a validar pela unidade",
    createdAt: new Date().toISOString(),
    status: "aberto",
  };
  write(KEYS.escalations, [record, ...read<EscalationRecord[]>(KEYS.escalations, [])]);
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
  if (!stored) return blankShiftVerification(activityId, activityName, controls, context);
  const merged = mergeControls(stored.controls, controls);
  return {
    ...stored,
    activityName,
    front: FRONT_UNCLASSIFIED,
    controls: merged,
    state: overallState(merged, stored.state),
  };
}

export function saveShiftVerification(record: ShiftVerificationRecord) {
  const nextRecord: ShiftVerificationRecord = {
    ...record,
    front: FRONT_UNCLASSIFIED,
    state: overallState(record.controls, record.state),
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

export function readAdminSnapshot() {
  return {
    escalations: read<EscalationRecord[]>(KEYS.escalations, []),
    readings: read<PhotoReadingRecord[]>(KEYS.readings, []),
    usage: read<UsageRecord[]>(KEYS.usage, []),
    locations: read<AccessLocationRecord[]>(KEYS.locations, []),
    verifications: readCurrentShiftVerifications(),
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
