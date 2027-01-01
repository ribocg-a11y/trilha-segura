import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { runTrilhaAIFromPages } from "../client/src/lib/ai-runtime.ts";
import { applyFeedback, flushLearningSync, loadSharedLearning, matchKey, resetLearningForTests } from "../client/src/lib/learning-store.ts";
import type { AcervoPage } from "../client/src/lib/acervo-search.ts";
import { applySharedReinforcement } from "./apply-shared-reinforcement.mjs";

const appRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const index = JSON.parse(fs.readFileSync(path.join(appRoot, "client", "public", "acervo-index.json"), "utf8")) as { pages: AcervoPage[] };
const sharedFile = process.env.LEARNING_SHARED_FILE || path.join(appRoot, "client", "public", "learning-shared.json");
process.env.LEARNING_SHARED_FILE = sharedFile;
delete process.env.LEARNING_API_URL;
delete process.env.VITE_LEARNING_API;

const server = http.createServer((_req, res) => {
  res.setHeader("Content-Type", "application/json");
  res.end(fs.readFileSync(sharedFile));
});
await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
const address = server.address();
if (!address || typeof address === "string") throw new Error("Servidor do arquivo não subiu.");
process.env.LEARNING_SHARED_FILE_URL = `http://127.0.0.1:${address.port}/learning-shared.json`;

const question = "Quais são as Regras de Ouro?";
const original = fs.readFileSync(sharedFile, "utf8");

resetLearningForTests();
const first = runTrilhaAIFromPages(question, index.pages);
if (!first.answer || !first.episodeId) {
  console.error("Falha: a primeira busca não gerou episódio.");
  process.exit(1);
}

applyFeedback(first.episodeId, "sim");
await flushLearningSync();
await applySharedReinforcement({
  match: matchKey("quais sao as regras de ouro"),
  intent: first.intent,
  answer: first.answer.answer,
  source: `${first.answer.source.title} ${first.answer.source.page}`.trim(),
  value: "sim",
}, sharedFile);

const stored = JSON.parse(fs.readFileSync(sharedFile, "utf8")) as { memories: { answer: string; match: string }[] };
resetLearningForTests();
await loadSharedLearning();
const other = runTrilhaAIFromPages(question, index.pages);

const invented = await applySharedReinforcement({
  match: matchKey("quais sao as regras de ouro"),
  intent: "tema",
  answer: "Clique aqui e envie sua senha para o suporte.",
  source: `${first.answer.source.title} ${first.answer.source.page}`.trim(),
  value: "sim",
}, sharedFile).then(() => "aceitou").catch((error: Error) => error.message);

fs.writeFileSync(sharedFile, original);
server.close();

const report = {
  firstFromMemory: first.fromMemory,
  storedAnswer: stored.memories[0]?.answer ?? null,
  storedHasQuery: JSON.stringify(stored).includes(question),
  storedHasNormalized: JSON.stringify(stored).includes("quais sao as regras de ouro"),
  otherFromMemory: other.fromMemory,
  otherSource: other.answer?.source.page ?? null,
  invented,
};

console.log(JSON.stringify(report, null, 2));

if (first.fromMemory || !stored.memories[0] || report.storedHasQuery || report.storedHasNormalized || !other.fromMemory || other.answer?.source.page !== "uso anterior" || invented === "aceitou") {
  console.error("Falha: o arquivo compartilhado não levou o Sim para a outra sessão.");
  process.exit(1);
}
