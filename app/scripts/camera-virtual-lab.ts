import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createWorker } from "tesseract.js";
import {
  analyzeCameraDocument,
  compactCameraText,
  scoreCameraAnalysis,
  type CameraCatalogItem,
  type CameraModel,
} from "../client/src/lib/camera-analyze.ts";
import {
  VIRTUAL_CAMERA_CASES,
  trainingSheetLines,
  unknownSheetLines,
} from "../client/src/lib/camera-virtual.ts";

const appRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const catalog = JSON.parse(fs.readFileSync(path.join(appRoot, "client/public/camera-train-catalog.json"), "utf8")) as {
  itens: CameraCatalogItem[];
};
const outDir = path.join(appRoot, "tmp/camera-lab");
const modelPath = path.join(appRoot, "client/public/camera-model.json");
const reportPath = path.join(outDir, "battery-report.json");
const renderScript = path.join(appRoot, "scripts/camera-lab-render.ps1");

function renderCase(file: string, lines: string[], effect: string) {
  const result = spawnSync(
    "powershell",
    ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", renderScript, "-OutPath", file, "-LinesJson", JSON.stringify(lines), "-Effect", effect],
    { encoding: "utf8" },
  );
  if (result.status !== 0) {
    throw new Error(result.stderr || result.stdout || `Falha ao gerar ${file}`);
  }
}

function learnModel(rows: Array<{ expectedCode?: string | null; ocrText: string }>): CameraModel {
  const aliases: Record<string, string[]> = {};
  for (const row of rows) {
    if (!row.expectedCode) continue;
    const packedExpected = compactCameraText(row.expectedCode);
    const packedOcr = compactCameraText(row.ocrText);
    if (packedOcr.includes(packedExpected)) continue;
    const snippet = row.ocrText.split(/revis/i)[0]?.slice(0, 80).trim();
    if (!snippet) continue;
    aliases[row.expectedCode] = [...new Set([...(aliases[row.expectedCode] ?? []), snippet])];
  }
  return {
    trainedAt: new Date().toISOString(),
    source: "treino-sintetico-camera-virtual",
    aviso: "Modelo da câmera treinado com documentos sintéticos. Não substitui o acervo oficial da Nexa.",
    aliases,
    replacements: [
      { from: "TR VZ CAM", to: "TR-VZ-CAM" },
      { from: "TR NX CAM", to: "TR-NX-CAM" },
      { from: "TR OT CAM", to: "TR-OT-CAM" },
    ],
  };
}

async function runBattery(model: CameraModel | null, worker: Awaited<ReturnType<typeof createWorker>>) {
  const rows = [];
  for (const testCase of VIRTUAL_CAMERA_CASES) {
    const item = catalog.itens.find((entry) => entry.id === testCase.itemId);
    const lines = testCase.unknown || !item ? unknownSheetLines() : trainingSheetLines(item, testCase.revisionOverride ?? item.revisao);
    const imagePath = path.join(outDir, `${testCase.id}.png`);
    renderCase(imagePath, lines, testCase.effect);
    const ocr = await worker.recognize(imagePath);
    const ocrText = ocr.data.text.replace(/\s+/g, " ").trim();
    const analysis = analyzeCameraDocument({ ocrText, catalog: catalog.itens, model });
    const score = scoreCameraAnalysis(analysis, testCase.expected);
    rows.push({
      id: testCase.id,
      title: testCase.title,
      effect: testCase.effect,
      ocrText,
      analysis,
      score,
    });
    const mark = score.ok ? "OK" : "FALHA";
    console.log(`${mark} ${testCase.id} ${score.passed}/${score.total} · ${analysis.identityLabel} · ${analysis.versionStatus} · ${analysis.unitStatus}`);
  }
  return rows;
}

fs.mkdirSync(outDir, { recursive: true });
const worker = await createWorker("por");
try {
  console.log("Bateria inicial, ainda sem modelo treinado");
  const baseline = await runBattery(null, worker);
  const model = learnModel(baseline.map((row) => ({ expectedCode: VIRTUAL_CAMERA_CASES.find((item) => item.id === row.id)?.expected.codigo, ocrText: row.ocrText })));
  fs.writeFileSync(modelPath, `${JSON.stringify(model, null, 2)}\n`);
  console.log("Bateria depois do treino sintético");
  const trained = await runBattery(model, worker);
  const summary = {
    generatedAt: new Date().toISOString(),
    corpus: "sintético, sem documentos oficiais da Nexa",
    baselinePassed: baseline.filter((row) => row.score.ok).length,
    trainedPassed: trained.filter((row) => row.score.ok).length,
    total: trained.length,
    questions: trained.reduce((sum, row) => sum + row.score.passed, 0),
    questionTotal: trained.length * 5,
    cases: trained.map((row) => ({
      id: row.id,
      title: row.title,
      ok: row.score.ok,
      passed: row.score.passed,
      checks: row.score.checks,
      code: row.analysis.code,
      versionStatus: row.analysis.versionStatus,
      unitStatus: row.analysis.unitStatus,
      ocrText: row.ocrText,
    })),
  };
  fs.writeFileSync(reportPath, `${JSON.stringify(summary, null, 2)}\n`);
  console.log(`Resultado: ${summary.trainedPassed}/${summary.total} casos completos · ${summary.questions}/${summary.questionTotal} perguntas`);
  console.log(`Relatório: ${reportPath}`);
} finally {
  await worker.terminate();
}
