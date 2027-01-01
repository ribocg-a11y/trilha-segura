import type { Express, Request, Response, NextFunction } from "express";
import { applySharedReinforcement, matchKey } from "../scripts/apply-shared-reinforcement.mjs";
import { listLearningEvents, parseLearningEvent, readSharedLearning, saveLearningEvent, summarizeShared } from "./learning-store";

const WINDOW_MS = 10 * 60 * 1000;
const WRITES_PER_IP = 20;
const RATE_KEYS = 4000;
const hits = new Map<string, number[]>();

function allowLearningCors(req: Request, res: Response, next: NextFunction) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") {
    res.status(204).end();
    return;
  }
  next();
}

function prune(list: number[], now: number) {
  return list.filter((stamp) => now - stamp < WINDOW_MS);
}

function allowWrite(ip: string) {
  const now = Date.now();
  for (const [stored, stamps] of hits) {
    const recent = prune(stamps, now);
    if (recent.length === 0) hits.delete(stored);
    else hits.set(stored, recent);
  }
  if (!hits.has(ip) && hits.size >= RATE_KEYS) {
    const oldest = hits.keys().next().value;
    if (oldest) hits.delete(oldest);
  }
  const recent = hits.get(ip) ?? [];
  if (recent.length >= WRITES_PER_IP) {
    hits.set(ip, recent);
    return false;
  }
  recent.push(now);
  hits.set(ip, recent);
  return true;
}

export function registerLearningRoutes(app: Express) {
  app.use("/api/learning", allowLearningCors);
  app.post("/api/learning/event", async (req, res) => {
    if (!allowWrite(req.ip || "unknown")) {
      res.status(429).json({ error: "Muitos envios. Tente de novo em alguns minutos." });
      return;
    }
    const event = parseLearningEvent(req.body);
    if (!event) {
      res.status(400).json({ error: "Evento de aprendizado inválido." });
      return;
    }
    try {
      await saveLearningEvent(event);
      if (event.kind === "feedback" && event.episode && event.value) {
        await applySharedReinforcement({
          match: matchKey(event.episode.normalized),
          intent: event.episode.intent,
          answer: event.episode.answer,
          source: event.episode.source,
          value: event.value,
        });
      }
      res.json({ ok: true });
    } catch (error) {
      const status = error && typeof error === "object" && "status" in error ? Number((error as { status: number }).status) : 500;
      res.status(status === 400 ? 400 : 500).json({
        error: status === 400 && error instanceof Error ? error.message : "Não foi possível gravar o aprendizado.",
      });
    }
  });
  app.get("/api/learning/snapshot", async (_req, res) => {
    res.json({ items: await listLearningEvents() });
  });
  app.get("/api/learning/shared", async (_req, res) => {
    res.json(summarizeShared(await readSharedLearning()));
  });
}
