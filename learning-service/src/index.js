import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { storageMode } from "./db.js";
import { allowWrite } from "./limits.js";
import { parseLearningEvent, readSharedLearning, saveLearningEvent, summarizeShared } from "./store.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const allowedOrigins = new Set([
  "https://ribocg-a11y.github.io",
  "http://127.0.0.1:3000",
  "http://localhost:3000",
  "http://127.0.0.1:4173",
  "http://localhost:4173",
]);

const app = express();
app.set("trust proxy", 1);
app.use(express.json({ limit: "32kb" }));
app.use(express.static(path.join(root, "public")));

app.use("/api/learning", (req, res, next) => {
  const origin = req.headers.origin;
  if (origin && allowedOrigins.has(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
    res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  }
  if (req.method === "OPTIONS") {
    res.status(204).end();
    return;
  }
  next();
});

app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    service: "trilha-learning",
    pages: false,
    storage: storageMode(),
    note: "Este serviço precisa de um processo Node. O GitHub Pages não o executa.",
  });
});

app.post("/api/learning/event", async (req, res) => {
  if (!allowWrite(req.ip)) {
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
    res.json({ ok: true });
  } catch (error) {
    const status = error && typeof error === "object" && "status" in error ? Number(error.status) : 500;
    if (status !== 400) console.error(error);
    res.status(status === 400 ? 400 : 500).json({
      error: status === 400 ? error.message : "Não foi possível gravar o aprendizado.",
    });
  }
});

app.get("/api/learning/shared", async (_req, res) => {
  try {
    res.json(summarizeShared(await readSharedLearning()));
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Não foi possível ler o aprendizado." });
  }
});

const port = Number(process.env.PORT || process.env.LEARNING_PORT || "8790");
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("Invalid PORT");
app.listen(port, "0.0.0.0", () => {
  console.log(`Learning service listening on port ${port}`);
});
