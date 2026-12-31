import { useEffect, useMemo, useState } from "react";
import TravouFlow from "@/components/TravouFlow";
import {
  activityGoldenRuleShort,
  activityHue,
  activityIcon,
  branchFormed,
  branchTone,
  controlIcon,
  mapProgress,
} from "@/lib/checklist-map";
import {
  readCurrentShiftVerification,
  saveControlGapVerification,
  saveControlSeenVerification,
  saveControlUnmarkVerification,
} from "@/lib/local-store";
import {
  currentShiftContext,
  formatShiftDate,
  type ShiftControlInput,
  type ShiftVerificationRecord,
} from "@/lib/shift-verification";
import {
  TST_DEVICE_NOTICE,
  controlGoCheck,
  controlRuleReminder,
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
  controls,
  emptyControlsNote,
  sourceLabel,
  sourceKind,
  stateLabels = [],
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

  const progress = mapProgress(record.controls);
  const ActivityIcon = activityIcon(activityId);
  const hue = activityHue(activityId);
  const openGap = record.controls.find((control) => control.id === openGapId && control.state === "nao_consigo_mostrar") ?? null;
  const incomplete = progress.missing > 0 || progress.gaps > 0 || record.controls.length === 0;
  const sourceTag = stateLabels[0] ?? (sourceKind === "nexa" ? "Padrão Nexa" : "Norma geral de teste");
  const anyFormed = record.controls.some((control) => branchFormed(control.state));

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
        <span className="mind-map-swatch missing">Falta ver</span>
        <span className="mind-map-swatch seen">Visto</span>
        <span className="mind-map-swatch gap">Lacuna</span>
      </div>

      <div className="mind-map-stage">
        <div className="mind-map-center">
          <span className="mind-map-center-icon" aria-hidden>
            <ActivityIcon size={22} strokeWidth={2.2} />
          </span>
          <h1>{activityName}</h1>
          <p className="mind-map-golden-short">{activityGoldenRuleShort(activityId)}</p>
          <span className={sourceKind === "nexa" ? "status-tag received" : "status-tag warning"}>{sourceTag}</span>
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
                  aria-label={formed ? control.title : `Marcar ${control.title}`}
                >
                  <span className="mind-map-node-icon" aria-hidden>
                    <Icon size={18} strokeWidth={2.2} />
                  </span>
                  <span className="mind-map-node-copy">
                    <strong>{control.title}</strong>
                  </span>
                </button>
                {formed && (
                  <div className="mind-map-detail">
                    <p className="shift-control-criterion">{controlRuleReminder(sourceLabel, sourceKind, control.criterion)}</p>
                    <p className="shift-control-check">{controlGoCheck(control.id)}</p>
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
                )}
              </article>
            );
          })}
        </div>
      </div>

      {anyFormed && (
        <div className="mind-map-opened">
          <p className="travou-device-notice">{TST_DEVICE_NOTICE}</p>
          <small className="mind-map-shift-note">
            Vale só para {formatShiftDate(context.date)} · {context.shiftLabel}. No próximo turno ou no dia seguinte, volta a Não verificado.
          </small>
        </div>
      )}

      {openGap && (
        <div className="shift-gap mind-map-gap" role="status">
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
    </section>
  );
}
