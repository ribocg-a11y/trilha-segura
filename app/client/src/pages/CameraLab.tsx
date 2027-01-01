import { useMemo, useState } from "react";
import { Camera, Play } from "lucide-react";
import { Link } from "wouter";
import AppShell from "@/components/AppShell";
import { analyzeCameraDocument, scoreCameraAnalysis, type CameraAnalysis, type CameraCatalogItem, type CameraModel } from "@/lib/camera-analyze";
import { loadCameraModel, loadCameraTrainCatalog } from "@/lib/camera-model";
import { drawTrainingSheet, trainingSheetLines, unknownSheetLines, VIRTUAL_CAMERA_CASES } from "@/lib/camera-virtual";
import { readDocumentText } from "@/lib/document-ocr";

type LabRow = {
  id: string;
  title: string;
  preview: string;
  ocrText: string;
  analysis: CameraAnalysis;
  passed: number;
  ok: boolean;
};

export default function CameraLab() {
  const [running, setRunning] = useState(false);
  const [rows, setRows] = useState<LabRow[]>([]);
  const [model, setModel] = useState<CameraModel | null>(null);
  const summary = useMemo(() => {
    const passed = rows.filter((row) => row.ok).length;
    const questions = rows.reduce((sum, row) => sum + row.passed, 0);
    return { passed, questions, total: rows.length };
  }, [rows]);

  async function runLab() {
    setRunning(true);
    setRows([]);
    try {
      const [catalog, loadedModel] = await Promise.all([loadCameraTrainCatalog(), loadCameraModel()]);
      setModel(loadedModel);
      const next: LabRow[] = [];
      for (const testCase of VIRTUAL_CAMERA_CASES) {
        const item = catalog.find((entry) => entry.id === testCase.itemId);
        const lines = testCase.unknown || !item ? unknownSheetLines() : trainingSheetLines(item, testCase.revisionOverride ?? item.revisao);
        const canvas = document.createElement("canvas");
        drawTrainingSheet(canvas, lines, testCase.effect);
        const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob((value) => value ? resolve(value) : reject(new Error("foto virtual")), "image/png"));
        const file = new File([blob], `${testCase.id}.png`, { type: "image/png" });
        const ocrText = await readDocumentText(file);
        const analysis = analyzeCameraDocument({ ocrText, catalog: catalog as CameraCatalogItem[], model: loadedModel });
        const score = scoreCameraAnalysis(analysis, testCase.expected);
        next.push({
          id: testCase.id,
          title: testCase.title,
          preview: canvas.toDataURL("image/png"),
          ocrText,
          analysis,
          passed: score.passed,
          ok: score.ok,
        });
        setRows([...next]);
      }
    } finally {
      setRunning(false);
    }
  }

  return (
    <AppShell eyebrow="LABORATÓRIO DA CÂMERA" title="Câmera virtual" active="Prazos e rotinas">
      <section className="document-understand">
        <div className="document-understand-head">
          <div className="document-understand-icon"><Camera size={20} /></div>
          <div>
            <span className="eyebrow">TREINO SEM DOCUMENTO OFICIAL</span>
            <h2>Ambiente virtual para treinar a câmera</h2>
            <p>O laboratório gera fichas sintéticas, fotografa com efeitos de campo e pede à IA embarcada as cinco respostas: o que é, para que serve, como usar, se a versão está correta e se é da unidade Vazante. Esses papéis não são documentos oficiais da Nexa.</p>
          </div>
        </div>
        <button className="camera-button" onClick={() => void runLab()} disabled={running}>
          <Play size={18} /> {running ? "Treinando e lendo as fotos virtuais…" : "Rodar bateria da câmera virtual"}
        </button>
        <p className="limit-note">Modelo: {model?.source ?? "ainda não carregado"}. A foto continua sem aprovar atividade e sem publicar regra.</p>
        {rows.length > 0 && (
          <div className="camera-lab-summary">
            <strong>{summary.passed}/{summary.total} casos completos</strong>
            <span>{summary.questions}/{summary.total * 5} perguntas certas</span>
          </div>
        )}
        <div className="camera-lab-list">
          {rows.map((row) => (
            <article key={row.id} className={row.ok ? "camera-lab-card ok" : "camera-lab-card bad"}>
              <img src={row.preview} alt={row.title} />
              <div>
                <span className="eyebrow">{row.ok ? "PASSOU" : "REVISAR"} · {row.passed}/5</span>
                <h3>{row.title}</h3>
                <p><strong>Que documento é.</strong> {row.analysis.identityLabel}</p>
                <p><strong>Para que serve.</strong> {row.analysis.purpose}</p>
                <p><strong>Como usar.</strong> {row.analysis.howToUse}</p>
                <p><strong>Versão.</strong> {row.analysis.versionLabel}</p>
                <p><strong>Unidade Vazante.</strong> {row.analysis.unitLabel}</p>
                <small>Trecho lido: {row.ocrText.slice(0, 180)}{row.ocrText.length > 180 ? "…" : ""}</small>
              </div>
            </article>
          ))}
        </div>
        <Link href="/prazos" className="text-button">Voltar para a câmera de campo</Link>
      </section>
    </AppShell>
  );
}
