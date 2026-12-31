import { useEffect, useMemo, useState } from "react";
import TravouFlow from "@/components/TravouFlow";
import {
  activityHue,
  activityIcon,
  branchFormed,
  branchTone,
  CHECKLIST_MAP_HOWTO,
  CHECKLIST_MAP_PURPOSE,
  controlIcon,
  GOLDEN_RULE_ICON,
  MAP_TONE_LABEL,
  mapProgress,
} from "@/lib/checklist-map";
import {
  readCurrentShiftVerification,
  saveControlGapVerification,
  saveControlSeenVerification,
  saveControlUnmarkVerification,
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
import {
  TST_DEVICE_NOTICE,
  controlGoCheck,
  controlRuleReminder,
  shortRuleSource,
} from "@/lib/tst-check";

type ActivityMindMapProps = {
  activityId: string;
  activityName: string;
  severeEvent: string;
  stopRule: string;
  controls: ShiftControlInput[];
  emptyControlsNote?: string;
  sourceLabel: string;
  sourceKind: "norma_geral" | "nexa";
  stateLabels?: string[];
  notice?: string;
};

export default function ActivityMindMap({
  activityId,
  activityName,
  severeEvent,
  stopRule,
  controls,
  emptyControlsNote,
  sourceLabel,
  sourceKind,
  stateLabels = [],
  notice,
}: ActivityMindMapProps) {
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

  function markSeen(controlId: string) {
    const next = saveControlSeenVerification(activityId, activityName, liveControls, controlId, now);
    setRecord(next);
    setOpenGapId(next.controls.find((control) => control.state === "nao_consigo_mostrar")?.id ?? null);
  }

  function markGap(controlId: string) {
    const next = saveControlGapVerification(activityId, activityName, liveControls, controlId, now);
    setRecord(next);
    setOpenGapId(controlId);
  }

  function unmarkControl(controlId: string) {
    const next = saveControlUnmarkVerification(activityId, activityName, liveControls, controlId, now);
    setRecord(next);
    setOpenGapId(next.controls.find((control) => control.state === "nao_consigo_mostrar")?.id ?? null);
  }

  function confirmHappyPath() {
    const next = saveHappyPathVerification(activityId, activityName, liveControls, now);
    setRecord(next);
    setOpenGapId(null);
  }

  const progress = mapProgress(record.controls);
  const ActivityIcon = activityIcon(activityId);
  const GoldenIcon = GOLDEN_RULE_ICON;
  const hue = activityHue(activityId);
  const sourceReminder =
    sourceKind === "nexa"
      ? `Lembre o padrão: ${shortRuleSource(sourceLabel, sourceKind)}`
      : `Lembre a norma: ${shortRuleSource(sourceLabel, sourceKind)}`;
  const openGap = record.controls.find((control) => control.id === openGapId && control.state === "nao_consigo_mostrar") ?? null;
  const incomplete = progress.missing > 0 || progress.gaps > 0 || record.controls.length === 0;

  return (
    <section
      className="mind-map activity-mind-map"
      data-map-complete={incomplete ? "false" : "true"}
      data-verification-state={record.state}
      data-verification-date={record.date}
      data-verification-shift={record.shift}
      style={{ ["--map-hue" as string]: hue }}
    >
      <div className="mind-map-legend" aria-label="Cores do mapa">
        <span className="mind-map-swatch missing">Ainda falta ver</span>
        <span className="mind-map-swatch seen">Já visto</span>
        <span className="mind-map-swatch gap">Ainda falta garantir</span>
      </div>

      <div className="mind-map-stage">
        <div className="mind-map-center">
          <span className="mind-map-center-icon" aria-hidden>
            <ActivityIcon size={28} strokeWidth={2.2} />
          </span>
          <span className="eyebrow">RISCO CRÍTICO</span>
          <h1>{activityName}</h1>
          <p className="mind-map-purpose">{CHECKLIST_MAP_PURPOSE}</p>
          <p className="mind-map-howto">{CHECKLIST_MAP_HOWTO}</p>
          {stateLabels.length > 0 && (
            <div className="shift-verification-labels">
              {stateLabels.map((label) => (
                <span key={label} className={label === "Padrão Nexa" ? "status-tag received" : "status-tag warning"}>{label}</span>
              ))}
            </div>
          )}
          {notice && <p className="mind-map-notice">{notice}</p>}
          <p className="mind-map-source">{sourceReminder}</p>
          <p className="mind-map-event"><strong>Evento grave.</strong> {severeEvent}</p>
          <div className="mind-map-golden">
            <span className="mind-map-golden-icon" aria-hidden>
              <GoldenIcon size={16} />
            </span>
            <div>
              <strong>Regra de ouro</strong>
              <p>{stopRule}</p>
            </div>
          </div>
          <dl className="mind-map-meta">
            <div>
              <dt>Turno</dt>
              <dd>{formatShiftDate(context.date)} · {context.shiftLabel}</dd>
            </div>
            <div>
              <dt>Mapa</dt>
              <dd>{progress.label} · {progress.seen + progress.gaps}/{progress.total || 0}</dd>
            </div>
          </dl>
          <p className="shift-verification-status">
            Estado deste turno: <strong>{VERIFICATION_STATE_LABEL[record.state]}</strong>
          </p>
        </div>

        <div className="mind-map-branches" role="list">
          {record.controls.length === 0 && emptyControlsNote && <p className="mind-map-empty">{emptyControlsNote}</p>}
          {record.controls.map((control, index) => {
            const tone = branchTone(control.state);
            const formed = branchFormed(control.state);
            const Icon = controlIcon(control.id);
            return (
              <article
                key={control.id}
                role="listitem"
                className={`mind-map-branch ${tone} ${formed ? "formed" : "incomplete"} ${index % 2 === 0 ? "left" : "right"}`}
                data-control-state={control.state}
                data-branch-formed={formed ? "true" : "false"}
              >
                <span className="mind-map-connector" aria-hidden />
                <button
                  type="button"
                  className="mind-map-node"
                  onClick={() => {
                    if (control.state === "nao_verificado") markSeen(control.id);
                  }}
                  aria-pressed={formed}
                  aria-label={formed ? `${control.title}. ${MAP_TONE_LABEL[tone]}` : `Marcar ${control.title} e formar o ramo`}
                >
                  <span className="mind-map-node-icon" aria-hidden>
                    <Icon size={20} strokeWidth={2.2} />
                  </span>
                  <span className="mind-map-node-copy">
                    <strong>{control.title}</strong>
                    <small>{formed ? MAP_TONE_LABEL[tone] : "Toque para formar o ramo"}</small>
                  </span>
                </button>
                {formed ? (
                  <div className="mind-map-detail">
                    <p>{control.criterion}</p>
                    <p className="shift-control-criterion">{controlRuleReminder(sourceLabel, sourceKind, control.criterion)}</p>
                    <p className="shift-control-check">{controlGoCheck(control.id)}</p>
                    <span className="mind-map-state">{CONTROL_STATE_LABEL[control.state]}</span>
                    {control.state === "nao_consigo_mostrar" && (
                      <p className="travou-device-notice">{TST_DEVICE_NOTICE}</p>
                    )}
                    <div className="mind-map-actions">
                      {control.state !== "nao_consigo_mostrar" && (
                        <button type="button" className="mind-map-gap-button" onClick={() => markGap(control.id)}>
                          Não consigo mostrar
                        </button>
                      )}
                      <button type="button" className="mind-map-undo" onClick={() => unmarkControl(control.id)}>
                        Desmarcar
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="mind-map-actions pending-actions">
                    <button type="button" className="mind-map-mark" onClick={() => markSeen(control.id)}>
                      Marcar
                    </button>
                    <button type="button" className="mind-map-gap-button" onClick={() => markGap(control.id)}>
                      Não consigo mostrar
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </div>

      {openGap && (
        <div className="shift-gap mind-map-gap" role="status">
          <strong>{openGap.title}</strong>
          <p>{controlRuleReminder(sourceLabel, sourceKind, openGap.criterion)}</p>
          <p className="shift-control-check">{controlGoCheck(openGap.id)}</p>
          <p className="travou-device-notice">{TST_DEVICE_NOTICE}</p>
          <button type="button" className="shift-gap-undo" onClick={() => unmarkControl(openGap.id)}>
            Desmarcar e voltar a Não verificado
          </button>
          <TravouFlow
            activityId={activityId}
            activityName={activityName}
            couldNotShow={openGap.title}
            controlId={openGap.id}
            controlTitle={openGap.title}
            source="verificacao"
            audience="tst"
          />
        </div>
      )}

      {record.state === "consigo_mostrar" ? (
        <p className="quality-ok">Os ramos deste turno foram vistos. Isso não aprova a atividade.</p>
      ) : record.state === "lacuna" ? (
        <p className="shift-gap-note">A lacuna deste turno permanece neste aparelho. Volte ao campo e confira o que ainda precisa estar garantido. A atividade não deve ser tratada como controlada.</p>
      ) : (
        liveControls.length > 0 && (
          <button type="button" className="primary-button" onClick={confirmHappyPath}>
            Consigo mostrar as barreiras deste turno
          </button>
        )
      )}
      <small className="mind-map-shift-note">A verificação vale só para {formatShiftDate(context.date)} · turno {context.shiftLabel}. No próximo turno ou no dia seguinte, volta a Não verificado.</small>
      <p className="travou-device-notice">{TST_DEVICE_NOTICE}</p>
    </section>
  );
}
