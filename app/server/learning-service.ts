import "dotenv/config";
import express from "express";
import { registerLearningRoutes } from "./learning-routes";

const app = express();
app.use(express.json({ limit: "1mb" }));
app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    service: "trilha-learning",
    pages: false,
    note: "Este serviço precisa de um processo Node. O GitHub Pages não o executa.",
  });
});
registerLearningRoutes(app);

const port = Number(process.env.LEARNING_PORT || process.env.PORT || "8787");
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("Invalid LEARNING_PORT");
app.listen(port, "0.0.0.0", () => {
  console.log(`Learning service listening on port ${port}`);
});
