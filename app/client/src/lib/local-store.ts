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

const KEYS = {
  escalations: "trilha-escalations",
  readings: "trilha-photo-readings",
  usage: "trilha-usage",
  locations: "trilha-access-locations",
  verifications: "trilha-control-verifications",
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

export function readAdminSnapshot() {
  return {
    escalations: read<EscalationRecord[]>(KEYS.escalations, []),
    readings: read<PhotoReadingRecord[]>(KEYS.readings, []),
    usage: read<UsageRecord[]>(KEYS.usage, []),
    locations: read<AccessLocationRecord[]>(KEYS.locations, []),
    verifications: read<Record<string, string>>(KEYS.verifications, {}),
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
