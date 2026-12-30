import "dotenv/config";
import express from "express";
import { createServer } from "http";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { registerOAuthRoutes } from "./oauth";
import { publicPlatformScript } from "./publicConfig";
import { appRouter } from "../routers";
import { listLocationEvents, parseLocationEvent, saveLocationEvent } from "../location-store";
import { ensureIdentityTables, parseDeviceToken, parseIdentityInput, readIdentityByDevice, registerIdentity } from "../identity-store";
import { ensureComunicadoTable, listComunicados, syncComunicadosFromCatalog } from "../comunicado-store";
import { consultWeb } from "../web-consult";
import { listLearningEvents, parseLearningEvent, saveLearningEvent } from "../learning-store";
import { createContext } from "./context";
import { serveStatic, setupVite } from "./vite";

async function startServer() {
  const app = express();
  const server = createServer(app);
  await ensureIdentityTables().catch(error => console.warn("[Identity] Tabelas não preparadas:", error));
  await ensureComunicadoTable().catch(error => console.warn("[Comunicado] Tabela não preparada:", error));
  await syncComunicadosFromCatalog().catch(error => console.warn("[Comunicado] Catálogo não sincronizado:", error));
  // Configure body parser with larger size limit for file uploads
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));
  app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
  app.get("/api/comunicados", async (_req, res) => {
    try {
      res.json({ items: await listComunicados() });
    } catch (error) {
      res.status(503).json({ error: error instanceof Error ? error.message : "Não foi possível ler os comunicados." });
    }
  });
  app.post("/api/search/web", async (req, res) => {
    const query = typeof req.body?.query === "string" ? req.body.query.trim() : "";
    if (query.length < 2) {
      res.status(400).json({ error: "Informe o que buscar." });
      return;
    }
    res.json({ items: await consultWeb(query) });
  });
  app.post("/api/usage/location", async (req, res) => {
    const record = parseLocationEvent(req.body);
    if (!record) {
      res.status(400).json({ error: "Registro de localização inválido." });
      return;
    }
    await saveLocationEvent(record);
    res.json({ ok: true });
  });
  app.get("/api/usage/locations", async (_req, res) => {
    res.json({ items: await listLocationEvents() });
  });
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
  app.post("/api/identity/register", async (req, res) => {
    const input = parseIdentityInput(req.body);
    if (!input) {
      res.status(400).json({ error: "Informe nome, matrícula e empresa válidos." });
      return;
    }
    try {
      res.json({ identity: await registerIdentity(input) });
    } catch (error) {
      const status = (error as { status?: number }).status ?? 503;
      res.status(status).json({ error: error instanceof Error ? error.message : "Não foi possível guardar a identificação." });
    }
  });
  app.post("/api/identity/session", async (req, res) => {
    const deviceToken = parseDeviceToken(req.body);
    if (!deviceToken) {
      res.status(400).json({ error: "Aparelho não reconhecido." });
      return;
    }
    try {
      const identity = await readIdentityByDevice(deviceToken);
      if (!identity) {
        res.status(404).json({ error: "Identificação não encontrada." });
        return;
      }
      res.json({ identity });
    } catch (error) {
      res.status(503).json({ error: error instanceof Error ? error.message : "Não foi possível ler a identificação." });
    }
  });
  app.get("/api/platform/config.js", (_req, res) => {
    res.set("Cache-Control", "no-store").type("application/javascript").send(publicPlatformScript());
  });
  registerOAuthRoutes(app);
  // tRPC API
  app.use(
    "/api/trpc",
    createExpressMiddleware({
      router: appRouter,
      createContext,
    })
  );
  // development mode uses Vite, production mode uses static files
  if (process.env.NODE_ENV === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  const port = Number(process.env.PORT || "3000");
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("Invalid PORT");
  server.on("error", error => { console.error("Server failed:", error.message); process.exit(1); });
  server.listen(port, "0.0.0.0", () => console.log(`Server listening on port ${port}`));
}

startServer().catch(error => { console.error(error); process.exit(1); });
