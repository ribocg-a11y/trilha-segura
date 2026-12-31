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

type ShiftVerificationProps = {
  activityId: string;
  activityName: string;
  controls: ShiftControlInput[];
  emptyControlsNote?: string;
  stopRule: string;
  travouSource?: TravouSource;
};

export default function ShiftVerification({
  activityId,
  activityName,
  controls,
  emptyControlsNote,
  stopRule,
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

  return (
    <div className="crm-block shift-verification" data-verification-state={record.state} data-verification-date={record.date} data-verification-shift={record.shift}>
      <span className="eyebrow">VERIFICAÇÃO DO TURNO</span>
      <h3>{activityName}</h3>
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
      <p className="shift-verification-question">Qual barreira você não consegue mostrar agora?</p>
      <p className="shift-verification-status">
        Estado deste turno: <strong>{VERIFICATION_STATE_LABEL[record.state]}</strong>
      </p>
      {controls.length === 0 && emptyControlsNote && <p>{emptyControlsNote}</p>}
      <div className="shift-control-list">
        {record.controls.map((control) => (
          <article key={control.id} className={`shift-control ${control.state === "nao_consigo_mostrar" ? "gap" : ""}`} data-control-state={control.state}>
            <div>
              <strong>{control.title}</strong>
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
          <strong>Lacuna deste controle</strong>
          <p>{openGap.title}</p>
          <p>{openGap.criterion}</p>
          <p>{stopRule}</p>
          <TravouFlow
            activityId={activityId}
            activityName={activityName}
            couldNotShow={openGap.title}
            controlId={openGap.id}
            controlTitle={openGap.title}
            source={travouSource}
          />
        </div>
      )}
      {happyPathDone ? (
        <p className="quality-ok">As barreiras deste turno foram marcadas como demonstráveis. Isso não aprova a atividade.</p>
      ) : record.state === "lacuna" ? (
        <p className="shift-gap-note">A lacuna deste turno permanece aberta. A atividade não deve ser tratada como controlada.</p>
      ) : (
        <button type="button" className="primary-button" onClick={confirmHappyPath}>
          Consigo mostrar as barreiras deste turno
        </button>
      )}
      <small>A verificação vale só para {formatShiftDate(context.date)} · turno {context.shiftLabel}. No próximo turno ou no dia seguinte, volta a Não verificado.</small>
    </div>
  );
}
