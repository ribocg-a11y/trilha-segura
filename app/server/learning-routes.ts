import type { Express, Request, Response, NextFunction } from "express";
import { listLearningEvents, parseLearningEvent, readSharedLearning, saveLearningEvent, summarizeShared } from "./learning-store";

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

export function registerLearningRoutes(app: Express) {
  app.use("/api/learning", allowLearningCors);
  app.post("/api/learning/event", async (req, res) => {
    const event = parseLearningEvent(req.body);
    if (!event) {
      res.status(400).json({ error: "Evento de aprendizado inválido." });
      return;
    }
    await saveLearningEvent(event);
    res.json({ ok: true });
  });
  app.get("/api/learning/snapshot", async (_req, res) => {
    res.json({ items: await listLearningEvents() });
  });
  app.get("/api/learning/shared", async (_req, res) => {
    res.json(summarizeShared(await readSharedLearning()));
  });
}
