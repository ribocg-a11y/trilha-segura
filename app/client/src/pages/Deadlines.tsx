import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  BookOpen,
  CalendarClock,
  Camera,
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  CloudOff,
  FileText,
  Mic,
  ShieldAlert,
  UsersRound,
} from "lucide-react";
import { toast } from "sonner";
import { Link } from "wouter";
import AppShell from "@/components/AppShell";
import { assetUrl, routerBase } from "@/lib/asset-url";
import ClarifyCard from "@/components/ClarifyCard";
import OfficialQr from "@/components/OfficialQr";
import HeightBarrierMap from "@/components/HeightBarrierMap";
import ShiftVerification from "@/components/ShiftVerification";
import { applyChoice, applyExplanation, startDialogue, type DialogueState, type DialogueStep } from "@/lib/clarify";
import { extractRevisionHint, readDocumentText } from "@/lib/document-ocr";
import { agoraItems, cicloItems } from "@/lib/deadline-catalog";
import {
  readAlerts,
  readPreparations,
  recordUsage,
  saveEscalation,
  savePhotoReading,
  toggleAlert,
  togglePreparation,
} from "@/lib/local-store";
import {
  currentClock,
  readDeadlineReminders,
  removeDeadlineReminder,
  requestDeviceNoticePermission,
  saveDeadlineReminder,
} from "@/lib/opening-notices";
import { assessPhotoQuality, type PhotoQuality } from "@/lib/photo-quality";
import {
  STOP_RULE,
  criticalActivities,
  findActivity,
  extractDocumentCode,
  findDocument,
  officialDocuments,
  type CriticalActivity,
  type OfficialDocument,
} from "@/lib/pilot-data";
import { listenOnce } from "@/lib/voice";
import { catalogToDocument, findCatalogDocument, loadAcervoCatalog, type CatalogItem } from "@/lib/acervo-catalog";
import { describeDocumentReading } from "@/lib/ai-help";
import { analyzeCameraDocument, catalogItemFromAcervo, catalogItemFromOfficial, type CameraAnalysis, type CameraCatalogItem, type CameraModel } from "@/lib/camera-analyze";
import { loadCameraModel, loadCameraTrainCatalog } from "@/lib/camera-model";
import { AI_DOES_NOT_PUBLISH, PHOTO_DOES_NOT_APPROVE, resolveContentSlot } from "@/lib/content-slots";
import { TRAVOU_DEVICE_NOTICE } from "@/lib/travou";
import { TST_CHECK_PURPOSE } from "@/lib/tst-check";
import { readSavedOfflinePack, saveOfflinePack as persistOfflinePack } from "@/lib/offline-pack";

type Lens = "colaborador" | "lider" | "tecnico";
type Tab = "agora" | "ciclos" | "acoes";
type Topic = "inspecao" | "documentos" | "epis" | "pessoas" | "evidencias" | "parada";

const topicLabels: Record<Topic, string> = {
  inspecao: "Por onde começar a inspeção",
  documentos: "Documentos e referências",
  epis: "EPIs e proteções",
  pessoas: "Pessoas e competência",
  evidencias: "Evidências a coletar",
  parada: "Critério de parada",
};

export default function Deadlines() {
  const fileRef = useRef<HTMLInputElement>(null);
  const [lens, setLens] = useState<Lens>("colaborador");
  const [tab, setTab] = useState<Tab>("agora");
  const [preparations, setPreparations] = useState(readPreparations);
  const [alerts, setAlerts] = useState(readAlerts);
  const [reminderClocks, setReminderClocks] = useState(() => Object.fromEntries(readDeadlineReminders().map((item) => [item.id, item.clock])));
  const [reminderNotice, setReminderNotice] = useState<string | null>(null);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [quality, setQuality] = useState<PhotoQuality | null>(null);
  const [ocrText, setOcrText] = useState("");
  const [reading, setReading] = useState(false);
  const [typedIdentity, setTypedIdentity] = useState("");
  const [typedRevision, setTypedRevision] = useState("");
  const [matchedDocument, setMatchedDocument] = useState<OfficialDocument | null>(null);
  const [activityQuery, setActivityQuery] = useState("");
  const [activity, setActivity] = useState<CriticalActivity | null>(null);
  const [dialogue, setDialogue] = useState<DialogueState | null>(null);
  const [dialogueStep, setDialogueStep] = useState<DialogueStep | null>(null);
  const [openTopic, setOpenTopic] = useState<Topic | null>(null);
  const [fieldQuestion, setFieldQuestion] = useState("");
  const [offlinePack, setOfflinePack] = useState(() => Boolean(readSavedOfflinePack()));
  const [catalogItems, setCatalogItems] = useState<CatalogItem[]>([]);
  const [trainCatalog, setTrainCatalog] = useState<CameraCatalogItem[]>([]);
  const [cameraModel, setCameraModel] = useState<CameraModel | null>(null);
  const [cameraAnalysis, setCameraAnalysis] = useState<CameraAnalysis | null>(null);

  useEffect(() => {
    void loadAcervoCatalog().then((catalog) => setCatalogItems(catalog.itens)).catch(() => setCatalogItems([]));
    void loadCameraTrainCatalog().then(setTrainCatalog).catch(() => setTrainCatalog([]));
    void loadCameraModel().then(setCameraModel).catch(() => setCameraModel(null));
  }, []);

  const activitySlot = activity ? resolveContentSlot(activity.id, catalogItems) : null;
  const documentReadingHelp = (photoUrl || ocrText || typedIdentity || typedRevision)
    ? describeDocumentReading({
        ocrText,
        typedCode: typedIdentity,
        typedRevision,
        matchedCode: matchedDocument?.code,
        matchedRevision: matchedDocument?.revision,
      })
    : null;
  const visibleItems = tab === "agora" ? agoraItems : tab === "ciclos" ? cicloItems : [...agoraItems, ...cicloItems].filter((item) => preparations.includes(item.id) || alerts.includes(item.id));
  const highlightedDeadlines = [...cicloItems, ...agoraItems];
  const revisionWarning = useMemo(() => {
    if (!matchedDocument || !typedRevision.trim()) return null;
    if (matchedDocument.revision.toLowerCase().includes(typedRevision.trim().toLowerCase())) return null;
    return `A revisão lida (${typedRevision.trim()}) é diferente da revisão registrada no acervo (${matchedDocument.revision}). Use a versão oficial e confirme com a unidade.`;
  }, [matchedDocument, typedRevision]);

  function changeLens(next: Lens) {
    setLens(next);
    recordUsage("lente", next);
  }

  function openDeadline(itemId: string) {
    const nextTab = cicloItems.some((item) => item.id === itemId) ? "ciclos" : "agora";
    setTab(nextTab);
    window.setTimeout(() => document.getElementById("prazos-lista")?.scrollIntoView({ behavior: "smooth", block: "start" }), 40);
  }

  async function handleFile(file: File) {
    setReading(true);
    setMatchedDocument(null);
    setCameraAnalysis(null);
    setOcrText("");
    setPhotoUrl(URL.createObjectURL(file));
    const photoQuality = await assessPhotoQuality(file);
    setQuality(photoQuality);
    if (!photoQuality.ok) {
      savePhotoReading({ fileName: file.name, quality: photoQuality.label, matchedCode: null, revision: null, lowConfidence: true });
      setReading(false);
      toast(photoQuality.label, { description: photoQuality.detail });
      return;
    }
    try {
      const text = await readDocumentText(file);
      setOcrText(text);
      const revision = extractRevisionHint(text);
      if (revision) setTypedRevision(revision);
      const items = catalogItems.length ? catalogItems : (await loadAcervoCatalog().catch(() => ({ itens: [] as CatalogItem[] }))).itens;
      if (!catalogItems.length && items.length) setCatalogItems(items);
      const trainingItems = trainCatalog.length ? trainCatalog : await loadCameraTrainCatalog().catch(() => [] as CameraCatalogItem[]);
      if (!trainCatalog.length && trainingItems.length) setTrainCatalog(trainingItems);
      const model = cameraModel ?? await loadCameraModel().catch(() => null);
      if (!cameraModel && model) setCameraModel(model);
      const catalogHit = findCatalogDocument(items, text);
      const document = findDocument(text) ?? (catalogHit ? catalogToDocument(catalogHit) : null);
      const foundActivity = findActivity(text);
      const analysis = analyzeCameraDocument({
        ocrText: text,
        typedRevision: revision,
        catalog: [...officialDocuments.map(catalogItemFromOfficial), ...items.map(catalogItemFromAcervo), ...trainingItems],
        model,
      });
      setCameraAnalysis(analysis);
      if (document) {
        setMatchedDocument(document);
        setTypedIdentity(extractDocumentCode(text) || document.code);
      } else if (analysis.code) {
        setTypedIdentity(analysis.code);
      }
      if (foundActivity && lens === "tecnico") setActivity(foundActivity);
      savePhotoReading({
        fileName: file.name,
        quality: photoQuality.label,
        matchedCode: document?.code ?? extractDocumentCode(text),
        revision: revision ?? document?.revision ?? null,
        lowConfidence: !document,
      });
      if (!document) {
        toast("Documento ainda não identificado", { description: "Confirme o código ou o título que você lê na foto. Se não estiver no acervo, encaminhe a lacuna." });
      }
    } catch {
      savePhotoReading({ fileName: file.name, quality: photoQuality.label, matchedCode: null, revision: null, lowConfidence: true });
      toast("Leitura automática indisponível", { description: "Digite o código ou o título que você consegue ler no documento." });
    } finally {
      setReading(false);
    }
  }

  async function useAprExample() {
    const response = await fetch(assetUrl("/sources/apr-exemplo-a.jpg"));
    const blob = await response.blob();
    const file = new File([blob], "APR-DD-VZ-HSM-SST-133-PT.jpg", { type: "image/jpeg" });
    setTypedIdentity("DD-VZ-HSM-SST-133-PT");
    await handleFile(file);
    setMatchedDocument(officialDocuments[0]);
  }

  function confirmIdentity() {
    const catalogHit = findCatalogDocument(catalogItems, typedIdentity);
    const document = findDocument(typedIdentity) ?? (catalogHit ? catalogToDocument(catalogHit) : null);
    setMatchedDocument(document);
    setCameraAnalysis(analyzeCameraDocument({
      ocrText,
      typedCode: typedIdentity,
      typedRevision,
      catalog: [...officialDocuments.map(catalogItemFromOfficial), ...catalogItems.map(catalogItemFromAcervo), ...trainCatalog],
      model: cameraModel,
    }));
    if (!document) {
      const escalation = saveEscalation(`Documento não encontrado no acervo: ${typedIdentity || "sem código"}`);
      toast("Lacuna registrada neste aparelho", { description: `${TRAVOU_DEVICE_NOTICE} Dono e prazo: a validar pela unidade.` });
      return;
    }
    recordUsage("documento", document.code);
  }

  function finishActivity(text: string) {
    const found = findActivity(text);
    setActivity(found);
    setOpenTopic(null);
    recordUsage("atividade", text);
    if (!found && !/solda|oxicorte|esmerilh|quente|macarico|maçarico/i.test(text)) {
      const escalation = saveEscalation(`Atividade sem catálogo confirmado: ${text}`);
      toast("Atividade ainda sem briefing publicado", { description: `${TRAVOU_DEVICE_NOTICE} Dono e prazo: a validar pela unidade.` });
    }
  }

  function searchActivity() {
    const found = findActivity(activityQuery);
    if (found) {
      setDialogue(null);
      setDialogueStep(null);
      setActivity(found);
      setOpenTopic(null);
      recordUsage("atividade", activityQuery);
      return;
    }
    const started = startDialogue(activityQuery);
    setDialogue(started.state);
    setDialogueStep(started.step);
    setActivity(null);
    if (started.step.kind === "ready") finishActivity(started.state.text);
  }

  function chooseClarify(slot: string, value: string) {
    if (!dialogue) return;
    const next = applyChoice(dialogue, slot, value);
    setDialogue(next.state);
    setDialogueStep(next.step);
    if (next.step.kind === "ready") finishActivity(next.state.text);
  }

  function explainClarify(text: string) {
    if (!dialogue) return;
    const next = applyExplanation(dialogue, text);
    setDialogue(next.state);
    setDialogueStep(next.step);
    if (next.step.kind === "ready") finishActivity(next.state.text);
  }

  function askByVoice(setter: (value: string) => void) {
    listenOnce(
      (text) => {
        setter(text);
        recordUsage("voz", text);
      },
      (message) => toast(message),
    );
  }

  function escalate(question: string) {
    saveEscalation(question);
    toast("Registro ficou neste aparelho", { description: `${TRAVOU_DEVICE_NOTICE} Dono e prazo: a validar pela unidade.` });
  }

  function toggleDeadlineReminder(id: string) {
    const next = toggleAlert(id);
    setAlerts(next);
    if (next.includes(id)) {
      const clock = reminderClocks[id] || currentClock();
      saveDeadlineReminder(id, clock);
      setReminderClocks((current) => ({ ...current, [id]: clock }));
      void requestDeviceNoticePermission();
      setReminderNotice(`O lembrete avisa neste aparelho às ${clock}.`);
      toast("O lembrete avisa neste aparelho.", { description: `No horário combinado, ${clock}, o App mostra o que vence e onde abrir. Isso não chega a outra pessoa.` });
    } else {
      removeDeadlineReminder(id);
      setReminderNotice("O lembrete foi removido deste aparelho.");
    }
  }

  function changeReminderClock(id: string, clock: string) {
    setReminderClocks((current) => ({ ...current, [id]: clock }));
    if (!alerts.includes(id) || !clock) return;
    saveDeadlineReminder(id, clock);
    setReminderNotice(`O lembrete avisa neste aparelho às ${clock}.`);
  }

  async function saveOfflinePack() {
    try {
      await persistOfflinePack();
      setOfflinePack(true);
      recordUsage("offline", "pacote salvo");
      toast.success("Consulta offline salva neste aparelho", { description: "Abra o pacote para ver emergência, controles e documentos sem conexão." });
    } catch {
      toast("Não foi possível salvar agora", { description: "Conecte-se e tente de novo." });
    }
  }

  return (
    <AppShell eyebrow="PRAZOS DA UNIDADE" title="Vazante · Prazos" active="Prazos e rotinas">
      <section className="prazos-hero">
        <span className="eyebrow">PRAZOS IMPORTANTES</span>
        <h1>Vencimentos e entregas</h1>
        <p>Veja o que vence, o que entregar e o que preparar. Os prazos seguem o padrão oficial da Nexa.</p>
      </section>

      <section className="prazos-now" aria-label="Prazos oficiais desta página">
        <div className="prazos-now-head">
          <div>
            <span className="eyebrow">O QUE VENCE OU PRECISA SER ENTREGUE</span>
            <h2>Prazos desta página</h2>
          </div>
          <CalendarClock size={22} />
        </div>
        <div className="prazos-now-grid">
          {highlightedDeadlines.map((item) => (
            <button key={item.id} className="prazos-now-card" onClick={() => openDeadline(item.id)}>
              <span>{item.kind}</span>
              <strong>{item.title}</strong>
              <small>{item.path}</small>
            </button>
          ))}
        </div>
      </section>

      <section className="prazos-section" aria-labelledby="prazos-consulta-titulo">
        <div className="prazos-section-break" />
        <div className="prazos-section-head">
          <span className="eyebrow">CONSULTA POR PAPEL</span>
          <h2 id="prazos-consulta-titulo">Ferramentas da sua visão</h2>
          <p>Abaixo, escolha o seu perfil para ver a ferramenta correspondente: suporte na análise de documento na visão Colaborador. Compromissos e entregas da equipe na visão da Liderança. Suporte para inspeções dos técnicos de segurança e da engenharia.</p>
        </div>

      <section className="lens-card">
        <div>
          <span className="eyebrow">ESCOLHA A SUA VISÃO</span>
          <p>A regra oficial é a mesma. Muda só o que aparece primeiro para o seu papel.</p>
        </div>
        <div className="lens-switch">
          <button className={lens === "colaborador" ? "active" : ""} onClick={() => changeLens("colaborador")}><ClipboardCheck size={15} /> Colaborador</button>
          <button className={lens === "lider" ? "active" : ""} onClick={() => changeLens("lider")}><UsersRound size={15} /> Liderança de primeira linha</button>
          <button className={lens === "tecnico" ? "active" : ""} onClick={() => changeLens("tecnico")}><ShieldAlert size={15} /> TST / engenharia</button>
        </div>
      </section>

      {lens === "colaborador" && (
        <section className="document-understand">
          <div className="document-understand-head">
            <div className="document-understand-icon"><Camera size={20} /></div>
            <div>
              <span className="eyebrow">ENTENDER UM DOCUMENTO</span>
              <h2>Fotografe ou envie um documento</h2>
              <p>Descubra rapidamente o que ele é, para que serve e quais cuidados podem estar relacionados.</p>
            </div>
          </div>
          <input ref={fileRef} type="file" accept="image/*" capture="environment" hidden onChange={(event) => { const file = event.target.files?.[0]; if (file) void handleFile(file); }} />
          <button className="camera-button" onClick={() => fileRef.current?.click()}><Camera size={18} /> Usar câmera</button>
          <button className="example-note" onClick={() => void useAprExample()}><BookOpen size={16} /> Exemplo: envie uma foto de uma APR para receber uma explicação curta e abrir os tópicos de controles, liberações, EPIs e envolvidos.</button>
          <Link href="/camera-lab" className="example-note"><Camera size={16} /> Laboratório virtual: treinar e testar a câmera com fichas sintéticas, sem documento oficial da Nexa.</Link>
          {photoUrl && <img className="photo-preview" src={photoUrl} alt="Prévia do documento fotografado" />}
          {quality && <div className={quality.ok ? "quality-ok" : "quality-bad"}><strong>{quality.label}</strong><span>{quality.detail}</span></div>}
          {reading && <p className="reading-status">Lendo o documento fotografado…</p>}
          {(photoUrl || typedIdentity) && (
            <div className="identity-box">
              <label>Código, título ou revisão que você lê no documento
                <input value={typedIdentity} onChange={(event) => setTypedIdentity(event.target.value)} placeholder="Ex.: DD-VZ-HSM-SST-133-PT" />
              </label>
              <label>Revisão lida na foto
                <input value={typedRevision} onChange={(event) => setTypedRevision(event.target.value)} placeholder="Se aparecer na foto" />
              </label>
              <button className="primary-button" onClick={confirmIdentity}>Cruzar com o acervo</button>
              {ocrText && <small>Trecho lido: {ocrText.slice(0, 220)}{ocrText.length > 220 ? "…" : ""}</small>}
            </div>
          )}
          {revisionWarning && <div className="revision-warning"><AlertTriangle size={16} /><span>{revisionWarning}</span></div>}
          {cameraAnalysis && (
            <div className="document-reading">
              <span className="eyebrow">LEITURA DA IA</span>
              <p><strong>Que documento é.</strong> {cameraAnalysis.identityLabel}</p>
              <p><strong>Para que serve.</strong> {cameraAnalysis.purpose}</p>
              <p><strong>Como usar.</strong> {cameraAnalysis.howToUse}</p>
              <p><strong>Versão correta.</strong> {cameraAnalysis.versionLabel}</p>
              <p><strong>Unidade Vazante.</strong> {cameraAnalysis.unitLabel}</p>
              <p><strong>O que a foto não permite afirmar.</strong> {cameraAnalysis.cannotAssert.join(" ")}</p>
            </div>
          )}
          {documentReadingHelp && !cameraAnalysis && (
            <div className="document-reading">
              <span className="eyebrow">LEITURA DA IA</span>
              <p><strong>Código.</strong> {documentReadingHelp.code ?? "ainda não lido na foto"}</p>
              <p><strong>Revisão.</strong> {documentReadingHelp.revision ?? "ainda não lida na foto"}</p>
              <p><strong>O que a foto não permite afirmar.</strong> {documentReadingHelp.cannotAssert.join(" ")}</p>
            </div>
          )}
          {matchedDocument && (
            <div className="document-reading">
              <span className="status-tag warning">PADRÃO NEXA</span>
              <h3>{matchedDocument.title}</h3>
              <p><strong>O que é.</strong> {matchedDocument.purpose}</p>
              <p><strong>Como usar.</strong> {matchedDocument.howToUse}</p>
              <p><strong>O que conferir.</strong> A foto não aprova a atividade e não substitui o original vigente.</p>
              {matchedDocument.changed && <div className="changed-box"><strong>O que mudou</strong><span>{matchedDocument.changed}</span></div>}
              <OfficialQr value={`${window.location.origin}${routerBase()}/documentos/${matchedDocument.id}`} label={`${typedIdentity || matchedDocument.code} · revisão ${matchedDocument.revision}`} />
              <div className="reading-actions">
                <Link href={`/documentos/${matchedDocument.id}`} className="primary-button">Abrir versão oficial <ChevronRight size={15} /></Link>
                <button className="text-button" onClick={() => escalate(`Dúvida sobre ${typedIdentity || matchedDocument.code}`)}>Parar e procurar uma pessoa</button>
              </div>
            </div>
          )}
        </section>
      )}

      {lens === "lider" && (
        <section className="guide-panel">
          <span className="eyebrow">LIDERANÇA DE PRIMEIRA LINHA</span>
          <h2>O que precisa estar combinado antes da equipe avançar?</h2>
          <p>A lente muda a linguagem. A fonte e a permissão continuam as mesmas. Os documentos do acervo são o padrão oficial da Nexa.</p>
          <ul>
            <li>Confirmar se a documentação da atividade está disponível e com revisão identificada.</li>
            <li>Verificar se a equipe sabe quem acionar quando uma barreira não puder ser demonstrada.</li>
            <li>Acompanhar o ciclo de SSMA sem tratar a data do material como vencimento oficial.</li>
          </ul>
          <div className="field-ask">
            <input value={fieldQuestion} onChange={(event) => setFieldQuestion(event.target.value)} placeholder="Pergunte sobre a rotina da equipe" />
            <button onClick={() => askByVoice(setFieldQuestion)} aria-label="Perguntar por voz"><Mic size={16} /></button>
            <button className="primary-button" onClick={() => fieldQuestion && escalate(fieldQuestion)}>Encaminhar</button>
          </div>
        </section>
      )}

      {lens === "tecnico" && (
        <section className="guide-panel">
          <span className="eyebrow">GUIA DE ACOMPANHAMENTO TÉCNICO</span>
          <h2>Que trabalho você está fiscalizando?</h2>
          <p>Digite a atividade. {TST_CHECK_PURPOSE} O briefing começa pelos controles indispensáveis. A foto e o guia não aprovam a tarefa.</p>
          <div className="field-ask">
            <input value={activityQuery} onChange={(event) => setActivityQuery(event.target.value)} placeholder="Ex.: trabalho em altura ou espaço confinado" />
            <button onClick={() => askByVoice(setActivityQuery)} aria-label="Ditar atividade"><Mic size={16} /></button>
            <button className="primary-button" onClick={searchActivity}>Montar briefing</button>
          </div>
          <div className="activity-chips">
            {criticalActivities.slice(0, 6).map((item) => <button key={item.id} onClick={() => { setActivityQuery(item.name); setDialogue(null); setDialogueStep(null); setActivity(item); }}>{item.name}</button>)}
            <button onClick={() => { setActivityQuery("solda"); setActivity(null); }}>solda</button>
          </div>
          {dialogueStep && dialogueStep.kind !== "ready" && <ClarifyCard step={dialogueStep} onChoose={chooseClarify} onExplain={explainClarify} onReset={() => { setDialogue(null); setDialogueStep(null); setActivity(null); }} />}
          {dialogueStep?.kind === "ready" && (
            <div className="crm-briefing">
              <div className="understood-strip">{dialogueStep.understood.map((item) => <span key={item}>{item}</span>)}</div>
              <div className="crm-block">
                <span className="eyebrow">ORIENTAÇÃO APÓS ESCLARECER</span>
                <h3>{dialogueStep.answer.answer}</h3>
                <ul>{dialogueStep.answer.checks.map((item) => <li key={item}>{item}</li>)}</ul>
                <small>{dialogueStep.answer.source.title} · {dialogueStep.answer.source.revision}</small>
              </div>
            </div>
          )}
          {activity && activitySlot && (
            <div className="crm-briefing">
              <div className="crm-block">
                <span className="eyebrow">1 · CONTROLES INDISPENSÁVEIS</span>
                <h3>{activity.name}</h3>
                <p>{activitySlot.notice}</p>
                <div>
                  {activitySlot.stateLabels.map((label) => (
                    <span key={label} className={activitySlot.state === "padrao_nexa" ? "status-tag received" : "status-tag warning"}>{label}</span>
                  ))}
                </div>
                {activitySlot.controls.length > 0 ? (
                  <ol>{activitySlot.controls.map((control) => <li key={control.id}><strong>{control.title}.</strong> {control.criterion}</li>)}</ol>
                ) : (
                  <p>O documento Nexa desta atividade já está no acervo. Leia os controles em {activitySlot.nexaDocumentCode}. A norma geral de teste não entra como Padrão Nexa.</p>
                )}
                <small>{activitySlot.sourceLabel}</small>
              </div>
              <div className="crm-block">
                <span className="eyebrow">2 · EVENTO GRAVE</span>
                <p>{activitySlot.severeEvent}</p>
              </div>
              <div className="crm-block stop">
                <span className="eyebrow">3 · REGRA DE OURO</span>
                <p>{activity.stopRule}</p>
              </div>
              {activity.id === "altura" ? (
                <HeightBarrierMap
                  activityName={activity.name}
                  severeEvent={activitySlot.severeEvent}
                  stopRule={activity.stopRule || STOP_RULE}
                  controls={activitySlot.controls}
                  sourceLabel={activitySlot.sourceLabel}
                  sourceKind={activitySlot.sourceKind}
                  stateLabels={activitySlot.stateLabels}
                  notice={activitySlot.notice}
                  travouSource="briefing"
                />
              ) : (
                <ShiftVerification
                  activityId={activity.id}
                  activityName={activity.name}
                  controls={activitySlot.controls}
                  emptyControlsNote={`O documento Nexa desta atividade já está no acervo. Leia os controles em ${activitySlot.nexaDocumentCode}. A norma geral de teste não entra como Padrão Nexa.`}
                  stopRule={activity.stopRule || STOP_RULE}
                  sourceLabel={activitySlot.sourceLabel}
                  sourceKind={activitySlot.sourceKind}
                  stateLabels={activitySlot.stateLabels}
                  travouSource="briefing"
                />
              )}
              <div className="topic-list">
                {(Object.keys(topicLabels) as Topic[]).map((topic) => (
                  <button key={topic} className={openTopic === topic ? "active" : ""} onClick={() => setOpenTopic(openTopic === topic ? null : topic)}>{topicLabels[topic]}</button>
                ))}
              </div>
              {openTopic && (
                <div className="topic-body">
                  <strong>{topicLabels[openTopic]}</strong>
                  <ul>
                    {(openTopic === "inspecao" ? activity.inspectionStart : openTopic === "documentos" ? activity.documents : openTopic === "epis" ? activity.protections : openTopic === "pessoas" ? activity.people : openTopic === "evidencias" ? activity.evidence : [activity.stopRule]).map((item) => <li key={item}>{item}</li>)}
                  </ul>
                </div>
              )}
              <p className="limit-note">{PHOTO_DOES_NOT_APPROVE} {AI_DOES_NOT_PUBLISH} O sistema não aprova atividade, não concede liberação e não substitui APR, permissão ou inspeção técnica.</p>
            </div>
          )}
        </section>
      )}

      </section>

      <section className="prazos-section" aria-labelledby="prazos-acompanhar-titulo">
        <div className="prazos-section-break" />
        <div className="prazos-section-head">
          <span className="eyebrow">ACOMPANHAR OS PRAZOS</span>
          <h2 id="prazos-acompanhar-titulo">Marcar preparação e guardar lembrete neste aparelho</h2>
          <p>Use as abas para ver os prazos de agora, os ciclos e entregas, ou só o que você marcou para acompanhar. O lembrete avisa neste aparelho no horário combinado e diz o que vence e onde abrir.</p>
        </div>

      <div className="prazos-stats">
        <div><strong>{agoraItems.length + cicloItems.length}</strong><span>prazos nesta página</span></div>
        <div><strong>{preparations.length}</strong><span>preparações registradas</span></div>
        <div><strong>{alerts.length}</strong><span>lembretes neste aparelho</span></div>
      </div>
      <div className="prazos-warning"><AlertTriangle size={16} /><span>Os prazos seguem o padrão oficial da Nexa.</span></div>

      <div className="prazos-tabs">
        <button className={tab === "agora" ? "active" : ""} onClick={() => setTab("agora")}>Prazos de agora</button>
        <button className={tab === "ciclos" ? "active" : ""} onClick={() => setTab("ciclos")}>Ciclos e entregas</button>
        <button className={tab === "acoes" ? "active" : ""} onClick={() => setTab("acoes")}>Minhas ações</button>
      </div>

      <section className="prazos-list" id="prazos-lista">
        <div className="prazos-list-head"><div><span className="eyebrow">PRAZOS DESTA VISÃO</span><h2>{tab === "acoes" ? "O que você marcou para acompanhar" : tab === "ciclos" ? "Ciclos e entregas oficiais" : "Prazos para agir agora"}</h2></div><span>{visibleItems.length} prazos</span></div>
        {visibleItems.length === 0 && <p className="panel-empty">Nenhuma ação marcada ainda. Marque preparação ou guarde um lembrete neste aparelho em Prazos de agora ou em Ciclos e entregas.</p>}
        {reminderNotice && <p className="travou-device-notice">{reminderNotice}</p>}
        {visibleItems.map((item) => (
          <article className="prazo-item" key={item.id}>
            <div>
              <span className="status-tag warning">{item.kind} · PADRÃO NEXA</span>
              <h3>{item.title}</h3>
              <p>{item.summary}</p>
              <small>{item.path} · {lens === "colaborador" ? "Colaborador" : lens === "lider" ? "Liderança" : "TST / engenharia"}</small>
              <small><FileText size={13} /> {item.source}</small>
            </div>
            <div className="prazo-item-actions">
              <button onClick={() => setPreparations(togglePreparation(item.id))}><CheckCircle2 size={14} /> {preparations.includes(item.id) ? "Preparação marcada" : "Marcar preparação"}</button>
              <button onClick={() => toggleDeadlineReminder(item.id)}>{alerts.includes(item.id) ? "Lembrete marcado neste aparelho" : "Guardar lembrete e avisar neste aparelho"}</button>
              {alerts.includes(item.id) && (
                <label className="prazo-reminder-time">
                  Avisar às
                  <input type="time" value={reminderClocks[item.id] || currentClock()} onChange={(event) => changeReminderClock(item.id, event.target.value)} aria-label={`Horário do lembrete de ${item.title}`} />
                </label>
              )}
            </div>
          </article>
        ))}
      </section>

      <section className="offline-pack-card">
        <CloudOff size={18} />
        <div>
          <strong>Pacote offline de campo</strong>
          <span>{offlinePack ? "Pacote salvo neste aparelho. Abra a consulta para ver emergência, controles e documentos." : "Salve e abra a consulta com emergência, controles e documentos obrigatórios."}</span>
        </div>
        <div className="offline-pack-actions">
          <Link href="/offline" className="primary-button">Abrir consulta offline</Link>
          <button className="text-button" onClick={() => void saveOfflinePack()}>{offlinePack ? "Atualizar pacote" : "Salvar pacote"}</button>
        </div>
      </section>
      </section>
    </AppShell>
  );
}
