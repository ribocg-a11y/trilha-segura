import { useEffect, useMemo, useRef, useState } from "react";
import TravouFlow from "@/components/TravouFlow";
import {
  BARRIER_DEVICE_NOTICE,
  EVIDENCE_KIND_LABEL,
  EVIDENCE_RESULT_LABEL,
  FINISH_DOES_NOT_RELEASE,
  GRAVE_INTERRUPT_NOTICE,
  HEIGHT_SCOPE_QUESTIONS,
  PHOTO_DOES_NOT_APPROVE_BARRIER,
  SCOPE_PERCENT_NOTICE,
  canConsolidate,
  emptyHeightContext,
  heightControlRole,
  isHeightContextComplete,
  resultTone,
  scopeProgress,
  shortHeightScopeSummary,
  type EvidenceResult,
  type HeightAccess,
  type HeightAnswer,
  type HeightScopeContext,
} from "@/lib/barrier-map";
import {
  activityGoldenRuleShort,
  activityHue,
  activityIcon,
  controlIcon,
} from "@/lib/checklist-map";
import { extractRevisionHint, readDocumentText } from "@/lib/document-ocr";
import {
  readCurrentShiftVerification,
  saveHeightConsolidation,
  saveHeightEvidence,
  saveHeightFieldCheck,
  saveHeightGraveImminent,
  saveHeightResult,
  saveHeightScope,
  saveControlUnmarkVerification,
} from "@/lib/local-store";
import { assessPhotoQuality } from "@/lib/photo-quality";
import { extractDocumentCode } from "@/lib/pilot-data";
import {
  currentShiftContext,
  formatShiftDate,
  type ShiftControlInput,
  type ShiftVerificationRecord,
} from "@/lib/shift-verification";
import { controlGoCheck, controlRuleReminder } from "@/lib/tst-check";

type HeightBarrierMapProps = {
  activityName: string;
  severeEvent: string;
  stopRule: string;
  controls: ShiftControlInput[];
  sourceLabel: string;
  sourceKind: "norma_geral" | "nexa";
  stateLabels?: string[];
  notice?: string;
  travouSource?: "verificacao" | "briefing";
};

const RESULT_ACTIONS: EvidenceResult[] = ["validada", "insuficiente", "inconsistente", "nao_verificavel"];

function shortStopRule(stopRule: string) {
  return stopRule.replace(/\s*A anotação desta verificação fica neste aparelho\.?$/i, "").trim();
}

function shortSourceLabel(sourceLabel: string, sourceKind: "norma_geral" | "nexa") {
  if (sourceKind === "nexa") return sourceLabel;
  return sourceLabel.replace(/\s*·\s*norma geral de teste$/i, "").trim();
}

function FilePickButton({
  label,
  fileName,
  onFile,
}: {
  label: string;
  fileName?: string;
  onFile: (file: File) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  return (
    <div className="barrier-file">
      <button type="button" className="barrier-file-button" onClick={() => inputRef.current?.click()}>
        {label}
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        hidden
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) onFile(file);
          event.target.value = "";
        }}
      />
      {fileName && <small>{fileName}</small>}
    </div>
  );
}

export default function HeightBarrierMap({
  activityName,
  severeEvent,
  stopRule,
  controls,
  sourceLabel,
  sourceKind,
  stateLabels = [],
  travouSource = "verificacao",
}: HeightBarrierMapProps) {
  const [now, setNow] = useState(() => new Date());
  const context = useMemo(() => currentShiftContext(now), [now]);
  const controlKey = controls.map((control) => `${control.id}:${control.title}:${control.criterion}`).join("|");
  const liveControls = useMemo(() => controls, [controlKey]);
  const [record, setRecord] = useState<ShiftVerificationRecord>(() =>
    readCurrentShiftVerification("altura", activityName, controls, now),
  );
  const [draft, setDraft] = useState<HeightScopeContext>(
    () => readCurrentShiftVerification("altura", activityName, controls, now).barrier?.context ?? emptyHeightContext(),
  );
  const [editingScope, setEditingScope] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const mapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const refresh = () => setNow(new Date());
    const timer = window.setInterval(refresh, 30_000);
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);

  useEffect(() => {
    const next = readCurrentShiftVerification("altura", activityName, liveControls, now, context);
    setRecord(next);
    if (next.barrier?.scopeReady && !editingScope) setDraft(next.barrier.context);
  }, [activityName, liveControls, now, context, editingScope]);

  const barrier = record.barrier;
  const progress = barrier ? scopeProgress(barrier) : { total: liveControls.length, traversed: 0, validated: 0, open: 0, percent: 0 };
  const sourceTag = stateLabels[0] ?? (sourceKind === "nexa" ? "Padrão Nexa" : "Norma geral de teste");
  const ActivityIcon = activityIcon("altura");
  const hue = activityHue("altura");
  const scopeReady = Boolean(barrier?.scopeReady) && !editingScope;
  const openGap = barrier?.controls.find((control) => control.id === openId && control.result !== "pendente" && control.result !== "validada");
  const scopeSummary = barrier?.scopeReady ? shortHeightScopeSummary(barrier.context) : "";

  function refresh(next: ShiftVerificationRecord) {
    setRecord(next);
    setNow(new Date());
  }

  function updateDraft<K extends keyof HeightScopeContext>(key: K, value: HeightScopeContext[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  function confirmScope() {
    if (!isHeightContextComplete(draft)) return;
    refresh(saveHeightScope(activityName, liveControls, draft, now));
    setEditingScope(false);
    window.setTimeout(() => mapRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 40);
  }

  async function attachFile(controlId: string, kind: "foto" | "documento", file: File) {
    setBusyId(controlId);
    try {
      const quality = await assessPhotoQuality(file);
      let matchedCode: string | null = null;
      let revision: string | null = null;
      if (quality.ok && kind === "documento") {
        try {
          const text = await readDocumentText(file);
          matchedCode = extractDocumentCode(text);
          revision = extractRevisionHint(text);
        } catch {
          matchedCode = null;
        }
      }
      refresh(saveHeightEvidence(activityName, liveControls, controlId, {
        kind,
        fileName: file.name,
        quality: quality.label,
        matchedCode,
        revision,
        note: quality.ok ? undefined : quality.detail,
      }, now));
      setOpenId(controlId);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <section
      className="mind-map activity-mind-map height-barrier-map"
      data-barrier-pilot="altura"
      data-scope-ready={scopeReady ? "true" : "false"}
      data-scope-percent={progress.percent}
      data-grave-imminent={barrier?.graveImminent ? "true" : "false"}
      data-map-complete={barrier?.consolidated ? "true" : "false"}
      data-verification-state={record.state}
      data-verification-date={record.date}
      data-verification-shift={record.shift}
      style={{ ["--map-hue" as string]: hue }}
    >
      <div className="mind-map-legend" aria-label="Cores do mapa">
        <span className="mind-map-swatch missing">Falta ver</span>
        <span className="mind-map-swatch seen">Validada no campo</span>
        <span className="mind-map-swatch gap">Lacuna</span>
      </div>

      <div className="mind-map-stage" ref={mapRef} data-height-map="true">
        <div className="mind-map-center">
          <span className="mind-map-center-icon" aria-hidden>
            <ActivityIcon size={22} strokeWidth={2.2} />
          </span>
          <h1>{activityName}</h1>
          <p className="mind-map-golden-short">{activityGoldenRuleShort("altura")}</p>
          <span className={sourceKind === "nexa" ? "status-tag received" : "status-tag warning"}>{sourceTag}</span>
          {stateLabels.filter((label) => label !== sourceTag).map((label) => (
            <span key={label} className="status-tag warning">{label}</span>
          ))}
          <p className="mind-map-event"><strong>Risco crítico.</strong> {severeEvent}</p>
          <p className="mind-map-event"><strong>Consequência.</strong> Queda de pessoa ou de objeto, com potencial de fatalidade ou lesão grave.</p>
          <p className="mind-map-source">{shortSourceLabel(sourceLabel, sourceKind)}</p>
          <p className="mind-map-notice">{shortStopRule(stopRule)}</p>
        </div>

        {!scopeReady ? (
          <div className="barrier-scope" data-scope-form="true">
            <span className="eyebrow">ESCOPO</span>
            <div className="barrier-scope-form">
              {HEIGHT_SCOPE_QUESTIONS.map((question) => (
                <fieldset key={question.id} className="barrier-question">
                  <legend>{question.label}</legend>
                  {question.id === "access" ? (
                    <div className="barrier-choices">
                      {([
                        ["andaime", "Andaime"],
                        ["pta", "PTA/PEMT"],
                        ["escada", "Escada"],
                        ["outro", "Outro"],
                      ] as Array<[HeightAccess, string]>).map(([value, label]) => (
                        <button
                          key={value}
                          type="button"
                          className={draft.access === value ? "active" : ""}
                          onClick={() => updateDraft("access", value)}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="barrier-choices">
                      {([
                        ["sim", "Sim"],
                        ["nao", "Não"],
                        ["nao_sei", "Não sei"],
                      ] as Array<[HeightAnswer, string]>).map(([value, label]) => (
                        <button
                          key={value}
                          type="button"
                          className={draft[question.id] === value ? "active" : ""}
                          onClick={() => updateDraft(question.id, value)}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  )}
                </fieldset>
              ))}
              <button type="button" className="primary-button" disabled={!isHeightContextComplete(draft)} onClick={confirmScope}>
                Abrir o mapa
              </button>
            </div>
          </div>
        ) : (
          <div className="mind-map-branches" role="list">
            {liveControls.map((control, index) => {
              const barrierControl = barrier?.controls.find((item) => item.id === control.id);
              const result = barrierControl?.result ?? "pendente";
              const tone = resultTone(result);
              const formed = openId === control.id || result !== "pendente";
              const Icon = controlIcon(control.id);
              const role = heightControlRole(control.id);
              const photoName = barrierControl?.evidences.find((item) => item.kind === "foto")?.fileName;
              const documentName = barrierControl?.evidences.find((item) => item.kind === "documento")?.fileName;
              return (
                <article
                  key={control.id}
                  role="listitem"
                  className={`mind-map-branch ${tone} ${formed ? "formed" : "incomplete"} ${index % 2 === 0 ? "left" : "right"}`}
                  data-control-id={control.id}
                  data-evidence-result={result}
                  data-branch-formed={formed ? "true" : "false"}
                >
                  <span className="mind-map-connector" aria-hidden />
                  <button
                    type="button"
                    className="mind-map-node"
                    onClick={() => setOpenId(control.id)}
                    aria-pressed={formed}
                    aria-label={`Abrir ${control.title}`}
                  >
                    <span className="mind-map-node-icon" aria-hidden>
                      <Icon size={18} strokeWidth={2.2} />
                    </span>
                    <span className="mind-map-node-copy">
                      <strong>{control.title}</strong>
                      <small>{EVIDENCE_RESULT_LABEL[result]}</small>
                    </span>
                  </button>
                  {formed && (
                    <div className="mind-map-detail">
                      {role.role && <p className="mind-map-state">{role.label}</p>}
                      <p className="shift-control-criterion">{controlRuleReminder(sourceLabel, sourceKind, control.criterion)}</p>
                      <p className="shift-control-check">{controlGoCheck(control.id)}</p>
                      <div className="barrier-attach">
                        <FilePickButton
                          label="Anexar foto"
                          fileName={photoName}
                          onFile={(file) => void attachFile(control.id, "foto", file)}
                        />
                        <FilePickButton
                          label="Anexar documento"
                          fileName={documentName}
                          onFile={(file) => void attachFile(control.id, "documento", file)}
                        />
                        {busyId === control.id && <p>Lendo o arquivo…</p>}
                      </div>
                      {barrierControl?.evidences.map((evidence) => (
                        <p key={`${evidence.kind}-${evidence.attachedAt}`} className="mind-map-notice">
                          {EVIDENCE_KIND_LABEL[evidence.kind]}: {evidence.fileName ?? "arquivo"}
                          {evidence.quality ? ` · ${evidence.quality}` : ""}
                          {evidence.matchedCode ? ` · ${evidence.matchedCode}` : ""}
                        </p>
                      ))}
                      {(photoName || documentName) && (
                        <p className="mind-map-notice">{PHOTO_DOES_NOT_APPROVE_BARRIER}</p>
                      )}
                      <label className="barrier-field-check">
                        <input
                          type="checkbox"
                          checked={Boolean(barrierControl?.fieldChecked)}
                          onChange={(event) => refresh(saveHeightFieldCheck(activityName, liveControls, control.id, event.target.checked, now))}
                        />
                        Conferi esta barreira no campo
                      </label>
                      <div className="mind-map-actions">
                        {RESULT_ACTIONS.map((item) => (
                          <button
                            key={item}
                            type="button"
                            className={result === item ? "active" : ""}
                            disabled={item === "validada" && !barrierControl?.fieldChecked}
                            onClick={() => {
                              refresh(saveHeightResult(activityName, liveControls, control.id, item, now));
                              setOpenId(control.id);
                            }}
                          >
                            {EVIDENCE_RESULT_LABEL[item]}
                          </button>
                        ))}
                        <button
                          type="button"
                          className="mind-map-undo"
                          onClick={() => {
                            refresh(saveControlUnmarkVerification("altura", activityName, liveControls, control.id, now));
                            setOpenId(null);
                          }}
                        >
                          Desmarcar
                        </button>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>

      {scopeReady && (
        <>
          <div className="barrier-scope barrier-scope-collapsed" data-scope-summary="true">
            <p>{scopeSummary}</p>
            <button type="button" className="mind-map-undo" onClick={() => setEditingScope(true)}>
              Corrigir contexto
            </button>
          </div>

          <div className="barrier-interrupt">
            <button
              type="button"
              className={barrier?.graveImminent ? "active" : ""}
              onClick={() => refresh(saveHeightGraveImminent(activityName, liveControls, !barrier?.graveImminent, now))}
            >
              {barrier?.graveImminent ? "Desmarcar risco grave e iminente" : "Marcar risco grave e iminente"}
            </button>
            {barrier?.graveImminent && <p className="shift-gap-note">{GRAVE_INTERRUPT_NOTICE}</p>}
          </div>

          <div className="barrier-close" data-scope-percent={progress.percent}>
            <p><strong>{progress.percent}%</strong> · {SCOPE_PERCENT_NOTICE}</p>
            <p>{progress.traversed} de {progress.total} barreiras com resultado. {progress.validated} validadas no campo.</p>
            {barrier?.graveImminent ? null : barrier && canConsolidate(barrier) ? (
              <button type="button" className="primary-button" onClick={() => refresh(saveHeightConsolidation(activityName, liveControls, now))}>
                Consolidar o escopo percorrido
              </button>
            ) : (
              <p>A consolidação espera o resultado de cada barreira do escopo.</p>
            )}
            {barrier?.consolidated && (
              <div className="mind-map-opened" data-consolidation="true">
                <p><strong>Escopo percorrido neste turno.</strong> {FINISH_DOES_NOT_RELEASE}</p>
              </div>
            )}
          </div>
        </>
      )}

      <div className="mind-map-opened">
        <p className="travou-device-notice">{BARRIER_DEVICE_NOTICE}</p>
        <small className="mind-map-shift-note">
          Vale só para {formatShiftDate(context.date)} · {context.shiftLabel}. No próximo turno ou no dia seguinte, volta a Não verificado.
        </small>
      </div>

      {openGap && (
        <div className="shift-gap mind-map-gap" role="status">
          <TravouFlow
            activityId="altura"
            activityName={activityName}
            couldNotShow={liveControls.find((item) => item.id === openGap.id)?.title ?? openGap.id}
            controlId={openGap.id}
            controlTitle={liveControls.find((item) => item.id === openGap.id)?.title ?? openGap.id}
            source={travouSource}
            audience="tst"
          />
        </div>
      )}
    </section>
  );
}
