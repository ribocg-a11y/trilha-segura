import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { runTrilhaAIFromPages } from "../client/src/lib/ai-runtime.ts";
import { applyFeedback, learningSnapshot, resetLearningForTests } from "../client/src/lib/learning-store.ts";
import type { AcervoPage } from "../client/src/lib/acervo-search.ts";

const appRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const index = JSON.parse(fs.readFileSync(path.join(appRoot, "client", "public", "acervo-index.json"), "utf8")) as { pages: AcervoPage[] };

resetLearningForTests();

const question = "Qual o treinamento obrigatório para trabalho em espaço confinado?";
const first = runTrilhaAIFromPages(question, index.pages);
if (!first.answer || !first.episodeId) {
  console.error("Falha: a primeira busca não gerou episódio.");
  process.exit(1);
}

applyFeedback(first.episodeId, "sim");
const second = runTrilhaAIFromPages(question, index.pages);
const similar = runTrilhaAIFromPages("treinamento obrigatório espaço confinado", index.pages);
applyFeedback(second.episodeId ?? "", "nao");
const afterReject = runTrilhaAIFromPages(question, index.pages);
const snapshot = learningSnapshot();

const report = {
  firstAnswer: first.answer.answer,
  reusedMemory: second.fromMemory,
  similarMemory: similar.fromMemory,
  rejectedNotReused: afterReject.answer?.answer !== first.answer.answer || !afterReject.fromMemory,
  gaps: snapshot.gaps.length,
  useful: snapshot.useful,
};

console.log(JSON.stringify(report, null, 2));

if (!second.fromMemory || !similar.fromMemory || snapshot.gaps < 1) {
  console.error("Falha: o ciclo de aprendizado não reutilizou memória ou não abriu lacuna.");
  process.exit(1);
}
