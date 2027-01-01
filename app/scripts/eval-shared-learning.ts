import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { runTrilhaAIFromPages } from "../client/src/lib/ai-runtime.ts";
import { applyFeedback, flushLearningSync, loadSharedLearning, resetLearningForTests } from "../client/src/lib/learning-store.ts";
import type { AcervoPage } from "../client/src/lib/acervo-search.ts";

const appRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const index = JSON.parse(fs.readFileSync(path.join(appRoot, "client", "public", "acervo-index.json"), "utf8")) as { pages: AcervoPage[] };
const base = (process.env.LEARNING_API_URL || "http://127.0.0.1:8787").replace(/\/$/, "");
process.env.LEARNING_API_URL = base;

const question = "Quais são as Regras de Ouro?";

async function sharedSnapshot() {
  const response = await fetch(`${base}/api/learning/shared`);
  if (!response.ok) throw new Error(`GET /api/learning/shared falhou: ${response.status}`);
  return response.json() as Promise<{ useful: number; memories: { answer: string; reward: number }[] }>;
}

resetLearningForTests();
const first = runTrilhaAIFromPages(question, index.pages);
if (!first.answer || !first.episodeId) {
  console.error("Falha: a primeira busca não gerou episódio.");
  process.exit(1);
}

applyFeedback(first.episodeId, "sim");
await flushLearningSync();
const afterSim = await sharedSnapshot();

resetLearningForTests();
await loadSharedLearning();
const other = runTrilhaAIFromPages(question, index.pages);

const report = {
  firstFromMemory: first.fromMemory,
  firstSource: first.answer.source.page,
  sharedUseful: afterSim.useful,
  otherFromMemory: other.fromMemory,
  otherSource: other.answer?.source.page ?? null,
  otherAnswer: other.answer?.answer ?? null,
};

console.log(JSON.stringify(report, null, 2));

if (first.fromMemory || afterSim.useful < 1 || !other.fromMemory || other.answer?.source.page !== "uso anterior") {
  console.error("Falha: a outra sessão não recebeu a resposta reforçada.");
  process.exit(1);
}
