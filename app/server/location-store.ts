import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";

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

const FILE = path.resolve(process.cwd(), "data/location-events.json");

async function readAll(): Promise<AccessLocationRecord[]> {
  try {
    return JSON.parse(await readFile(FILE, "utf8")) as AccessLocationRecord[];
  } catch {
    return [];
  }
}

export async function saveLocationEvent(record: AccessLocationRecord) {
  await mkdir(path.dirname(FILE), { recursive: true });
  const next = [record, ...(await readAll())].slice(0, 5000);
  await writeFile(FILE, JSON.stringify(next, null, 2), "utf8");
  return record;
}

export async function listLocationEvents() {
  return readAll();
}

export function parseLocationEvent(input: unknown): AccessLocationRecord | null {
  if (!input || typeof input !== "object") return null;
  const value = input as Record<string, unknown>;
  const status = value.status;
  if (status !== "capturada" && status !== "negada" && status !== "indisponivel" && status !== "erro") return null;
  if (typeof value.id !== "string" || typeof value.sessionId !== "string" || typeof value.path !== "string" || typeof value.createdAt !== "string") return null;

  const record: AccessLocationRecord = {
    id: value.id.slice(0, 64),
    sessionId: value.sessionId.slice(0, 64),
    path: value.path.slice(0, 180),
    status,
    zone: "a_classificar",
    createdAt: value.createdAt,
  };

  if (status === "capturada") {
    if (typeof value.latitude !== "number" || typeof value.longitude !== "number") return null;
    if (value.latitude < -90 || value.latitude > 90 || value.longitude < -180 || value.longitude > 180) return null;
    record.latitude = value.latitude;
    record.longitude = value.longitude;
    if (typeof value.accuracyMeters === "number") record.accuracyMeters = Math.max(0, Math.round(value.accuracyMeters));
  }

  return record;
}
