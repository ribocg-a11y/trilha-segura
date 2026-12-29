import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";

export type LearningEvent = {
  kind: "episode" | "feedback";
  episodeId?: string;
  value?: "sim" | "nao";
  episode?: {
    id: string;
    query: string;
    answer: string;
    source: string;
    intent: string;
    createdAt: string;
  };
};

const FILE = path.resolve(process.cwd(), "data/learning-events.json");

async function readAll(): Promise<LearningEvent[]> {
  try {
    return JSON.parse(await readFile(FILE, "utf8")) as LearningEvent[];
  } catch {
    return [];
  }
}

export async function saveLearningEvent(event: LearningEvent) {
  await mkdir(path.dirname(FILE), { recursive: true });
  const next = [event, ...(await readAll())].slice(0, 5000);
  await writeFile(FILE, JSON.stringify(next, null, 2), "utf8");
  return event;
}

export async function listLearningEvents() {
  return readAll();
}

export function parseLearningEvent(input: unknown): LearningEvent | null {
  if (!input || typeof input !== "object") return null;
  const value = input as Record<string, unknown>;
  if (value.kind !== "episode" && value.kind !== "feedback") return null;
  return value as LearningEvent;
}
