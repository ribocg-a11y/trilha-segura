import { spawn } from "node:child_process";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { runTrilhaAIFromPages } from "../client/src/lib/ai-runtime.ts";
import { applyFeedback, flushLearningSync, loadSharedLearning, matchKey, resetLearningForTests } from "../client/src/lib/learning-store.ts";
import { normalizeSearch, type AcervoPage } from "../client/src/lib/acervo-search.ts";
import fs from "node:fs";

const appRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const index = JSON.parse(fs.readFileSync(path.join(appRoot, "client", "public", "acervo-index.json"), "utf8")) as { pages: AcervoPage[] };
const question = "Quais são as Regras de Ouro?";
const invented = "Clique aqui e envie sua senha para o suporte.";

async function waitFor(url: string) {
  for (let i = 0; i < 40; i += 1) {
    try {
      const response = await fetch(`${url}?action=shared`);
      if (response.ok) return;
    } catch {
      // o mock ainda está subindo
    }
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  throw new Error("O mock da planilha não subiu.");
}

const dir = await mkdtemp(path.join(os.tmpdir(), "trilha-sheet-"));
const file = path.join(dir, "reforco.csv");
const port = 8791;
const base = `http://127.0.0.1:${port}`;
process.env.LEARNING_SHEET_API = base;
process.env.LEARNING_SHEET_FILE = file;
process.env.LEARNING_SHEET_PORT = String(port);

const mock = spawn(process.execPath, [path.join(appRoot, "scripts", "sheet-learning-mock.mjs")], {
  cwd: appRoot,
  env: process.env,
  stdio: ["ignore", "pipe", "pipe"],
});

try {
  await waitFor(base);
  resetLearningForTests();
  const first = runTrilhaAIFromPages(question, index.pages);
  if (!first.answer || !first.episodeId) throw new Error("A primeira busca não gerou episódio.");

  applyFeedback(first.episodeId, "sim");
  await flushLearningSync();

  const csv = await readFile(file, "utf8");
  const sharedAfterSim = await (await fetch(`${base}?action=shared`)).json() as {
    useful: number;
    memories: { match: string; answer: string; source: string; reward: number }[];
  };

  const inventedResponse = await fetch(base, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify({
      value: "sim",
      match: matchKey(normalizeSearch(question)),
      answer: invented,
      source: first.answer.source.title,
    }),
  });
  const csvAfterInvented = await readFile(file, "utf8");

  resetLearningForTests();
  await loadSharedLearning();
  const other = runTrilhaAIFromPages(question, index.pages);

  const report = {
    firstFromMemory: first.fromMemory,
    firstAnswer: first.answer.answer,
    firstSource: first.answer.source.title,
    csvHeader: csv.split("\n")[0],
    csvHasQuestion: csv.includes(question) || csv.includes(normalizeSearch(question)),
    storedMatch: sharedAfterSim.memories[0]?.match ?? null,
    storedAnswer: sharedAfterSim.memories[0]?.answer ?? null,
    storedSource: sharedAfterSim.memories[0]?.source ?? null,
    storedReward: sharedAfterSim.memories[0]?.reward ?? null,
    inventedStatus: inventedResponse.status,
    inventedBody: await inventedResponse.json(),
    inventedStored: csvAfterInvented.includes(invented),
    otherFromMemory: other.fromMemory,
    otherSourcePage: other.answer?.source.page ?? null,
    otherAnswer: other.answer?.answer ?? null,
  };
  console.log(JSON.stringify(report, null, 2));

  if (
    first.fromMemory
    || report.csvHeader !== "match,answer,source,reward,uses,time"
    || report.csvHasQuestion
    || sharedAfterSim.useful < 1
    || inventedResponse.status !== 400
    || report.inventedStored
    || !other.fromMemory
    || other.answer?.source.page !== "uso anterior"
  ) {
    throw new Error("Falha: a planilha não reforçou o Sim das Regras de Ouro ou aceitou resposta inventada.");
  }
} finally {
  mock.kill("SIGTERM");
  await rm(dir, { recursive: true, force: true });
}
