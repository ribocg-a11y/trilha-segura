import { useEffect, useMemo, useState } from "react";
import TravouFlow from "@/components/TravouFlow";
import {
  readCurrentShiftVerification,
  saveControlGapVerification,
  saveHappyPathVerification,
} from "@/lib/local-store";
import {
  CONTROL_STATE_LABEL,
  VERIFICATION_STATE_LABEL,
  currentShiftContext,
  formatShiftDate,
  type ShiftControlInput,
  type ShiftVerificationRecord,
} from "@/lib/shift-verification";
import type { TravouSource } from "@/lib/travou";
import {
  TST_CHECK_PURPOSE,
  TST_DEVICE_NOTICE,
  TST_GAP_NOTE,
  controlGoCheck,
  controlRuleReminder,
} from "@/lib/tst-check";

type ShiftVerificationProps = {
  activityId: string;
  activityName: string;
  controls: ShiftControlInput[];
  emptyControlsNote?: string;
  stopRule: string;
  sourceLabel: string;
  sourceKind: "norma_geral" | "nexa";
  stateLabels?: string[];
  travouSource?: TravouSource;
};

export default function ShiftVerification({
  activityId,
  activityName,
  controls,
  emptyControlsNote,
  stopRule,
  sourceLabel,
  sourceKind,
  stateLabels = [],
  travouSource = "verificacao",
}: ShiftVerificationProps) {
  const [now, setNow] = useState(() => new Date());
  const context = useMemo(() => currentShiftContext(now), [now]);
  const controlKey = controls.map((control) => `${control.id}:${control.title}:${control.criterion}`).join("|");
  const liveControls = useMemo(() => controls, [controlKey]);
  const [record, setRecord] = useState<ShiftVerificationRecord>(() =>
    readCurrentShiftVerification(activityId, activityName, controls, now),
  );
  const [openGapId, setOpenGapId] = useState<string | null>(null);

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
    const next = readCurrentShiftVerification(activityId, activityName, liveControls, now, context);
    setRecord(next);
    setOpenGapId(next.controls.find((control) => control.state === "nao_consigo_mostrar")?.id ?? null);
  }, [activityId, activityName, liveControls, now, context]);

  function confirmHappyPath() {
    const next = saveHappyPathVerification(activityId, activityName, liveControls, now);
    setRecord(next);
    setOpenGapId(null);
  }

  function openControlGap(controlId: string) {
    const next = saveControlGapVerification(activityId, activityName, liveControls, controlId, now);
    setRecord(next);
    setOpenGapId(controlId);
  }

  const happyPathDone = record.state === "consigo_mostrar";
  const openGap = record.controls.find((control) => control.id === openGapId) ?? null;
  const ruleReminder = controlRuleReminder(sourceLabel, sourceKind);

  return (
    <div className="crm-block shift-verification" data-verification-state={record.state} data-verification-date={record.date} data-verification-shift={record.shift}>
      <span className="eyebrow">CONFERIR A TAREFA AGORA</span>
      <h3>{activityName}</h3>
      <p className="shift-verification-purpose">{TST_CHECK_PURPOSE}</p>
      {stateLabels.length > 0 && (
        <div className="shift-verification-labels">
          {stateLabels.map((label) => (
            <span key={label} className={label === "Padrão Nexa" ? "status-tag received" : "status-tag warning"}>{label}</span>
          ))}
        </div>
      )}
      <p className="shift-verification-source">{ruleReminder}</p>
      <dl className="shift-verification-meta">
        <div>
          <dt>Atividade</dt>
          <dd>{activityName}</dd>
        </div>
        <div>
          <dt>Data</dt>
          <dd>{formatShiftDate(context.date)}</dd>
        </div>
        <div>
          <dt>Turno</dt>
          <dd>{context.shiftLabel}</dd>
        </div>
        <div>
          <dt>Frente</dt>
          <dd>a classificar</dd>
        </div>
      </dl>
      <p className="shift-verification-question">O que você ainda precisa garantir nesta tarefa?</p>
      <p className="shift-verification-status">
        Estado deste turno: <strong>{VERIFICATION_STATE_LABEL[record.state]}</strong>
      </p>
      {controls.length === 0 && emptyControlsNote && <p>{emptyControlsNote}</p>}
      <div className="shift-control-list">
        {record.controls.map((control) => (
          <article key={control.id} className={`shift-control ${control.state === "nao_consigo_mostrar" ? "gap" : ""}`} data-control-state={control.state}>
            <div className="shift-control-body">
              <strong>{control.title}</strong>
              <span className="shift-control-source">{ruleReminder}</span>
              <p className="shift-control-criterion">{control.criterion}</p>
              <p className="shift-control-check">{controlGoCheck(control.title, control.criterion)}</p>
              <span>{CONTROL_STATE_LABEL[control.state]}</span>
            </div>
            <button
              type="button"
              className={control.state === "nao_consigo_mostrar" ? "active gap" : ""}
              onClick={() => openControlGap(control.id)}
            >
              Não consigo mostrar
            </button>
          </article>
        ))}
      </div>
      {openGap && (
        <div className="shift-gap" role="status">
          <strong>O que ainda precisa estar garantido</strong>
          <p>{openGap.title}</p>
          <p>{ruleReminder}</p>
          <p>{openGap.criterion}</p>
          <p>{controlGoCheck(openGap.title, openGap.criterion)}</p>
          <p>{stopRule}</p>
          <p className="shift-gap-note">{TST_GAP_NOTE}</p>
          <p className="travou-device-notice">{TST_DEVICE_NOTICE}</p>
          <TravouFlow
            activityId={activityId}
            activityName={activityName}
            couldNotShow={openGap.title}
            controlId={openGap.id}
            controlTitle={openGap.title}
            criterion={openGap.criterion}
            sourceLabel={sourceLabel}
            sourceKind={sourceKind}
            source={travouSource}
            audience="tst"
          />
        </div>
      )}
      {happyPathDone ? (
        <p className="quality-ok">As barreiras deste turno foram marcadas como demonstráveis. Isso não aprova a atividade.</p>
      ) : record.state === "lacuna" ? (
        <p className="shift-gap-note">A lacuna deste turno permanece neste aparelho. Volte ao campo e confira o que ainda precisa estar garantido. A atividade não deve ser tratada como controlada.</p>
      ) : (
        <button type="button" className="primary-button" onClick={confirmHappyPath}>
          Consigo mostrar as barreiras deste turno
        </button>
      )}
      <small>A verificação vale só para {formatShiftDate(context.date)} · turno {context.shiftLabel}. No próximo turno ou no dia seguinte, volta a Não verificado. {TST_DEVICE_NOTICE}</small>
    </div>
  );
}
