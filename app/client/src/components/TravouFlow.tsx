import { useEffect, useState } from "react";
import { Copy } from "lucide-react";
import { toast } from "sonner";
import { findTravouForGap, saveTravou } from "@/lib/local-store";
import {
  TRAVOU_DEVICE_NOTICE,
  TRAVOU_REASONS,
  TRAVOU_STATUS_LABEL,
  type TravouReasonId,
  type TravouRecord,
  type TravouSource,
} from "@/lib/travou";
import {
  TST_DEVICE_NOTICE,
  TST_TRAVOU_HEADING,
  TST_TRAVOU_INTRO,
  controlGoCheck,
  controlRuleReminder,
} from "@/lib/tst-check";

type TravouAudience = "help" | "tst";

type TravouFlowProps = {
  activityId: string;
  activityName: string;
  couldNotShow: string;
  controlId?: string | null;
  controlTitle?: string | null;
  criterion?: string | null;
  sourceLabel?: string | null;
  sourceKind?: "norma_geral" | "nexa";
  source: TravouSource;
  audience?: TravouAudience;
  onSaved?: (record: TravouRecord) => void;
};

async function copyTravouText(value: string) {
  try {
    await navigator.clipboard.writeText(value);
    toast.success("Texto de Travou copiado");
  } catch {
    toast("Copie o texto de Travou", { description: value });
  }
}

export function TravouRecordCard({
  record,
  audience = "help",
  criterion = null,
  sourceLabel = null,
  sourceKind = "norma_geral",
}: {
  record: TravouRecord;
  audience?: TravouAudience;
  criterion?: string | null;
  sourceLabel?: string | null;
  sourceKind?: "norma_geral" | "nexa";
}) {
  if (audience === "tst") {
    return (
      <article className="travou-record travou-record-local" data-travou-status={record.status} data-travou-id={record.id} data-travou-audience="tst">
        <span className="status-tag warning">Ficou neste aparelho</span>
        <h3>{record.activityName}</h3>
        <p><strong>Motivo.</strong> {record.reason}</p>
        <p><strong>O que não pôde ser mostrado.</strong> {record.couldNotShow}</p>
        {sourceLabel && <p>{controlRuleReminder(sourceLabel, sourceKind)}</p>}
        {criterion && <p>{controlGoCheck(record.controlTitle || record.couldNotShow, criterion)}</p>}
        <p className="travou-device-notice">{TST_DEVICE_NOTICE}</p>
      </article>
    );
  }

  return (
    <article className="travou-record" data-travou-status={record.status} data-travou-id={record.id}>
      <span className="status-tag warning">{TRAVOU_STATUS_LABEL}</span>
      <h3>{record.activityName}</h3>
      <p><strong>Motivo.</strong> {record.reason}</p>
      <p><strong>O que não pôde ser mostrado.</strong> {record.couldNotShow}</p>
      <p><strong>Dono.</strong> {record.owner}</p>
      <p><strong>Prazo.</strong> {record.returnDeadline}</p>
      <p className="travou-device-notice">{TRAVOU_DEVICE_NOTICE}</p>
      <label className="travou-copy">
        Texto pronto para copiar
        <textarea readOnly value={record.copyText} rows={10} />
      </label>
      <button type="button" className="text-button" onClick={() => void copyTravouText(record.copyText)}>
        <Copy size={14} /> Copiar texto
      </button>
    </article>
  );
}

export default function TravouFlow({
  activityId,
  activityName,
  couldNotShow,
  controlId = null,
  controlTitle = null,
  criterion = null,
  sourceLabel = null,
  sourceKind = "norma_geral",
  source,
  audience = "help",
  onSaved,
}: TravouFlowProps) {
  const [reasonId, setReasonId] = useState<TravouReasonId | null>(null);
  const [record, setRecord] = useState<TravouRecord | null>(() =>
    findTravouForGap(activityId, couldNotShow, controlId),
  );
  const localOnly = audience === "tst";

  useEffect(() => {
    setReasonId(null);
    setRecord(findTravouForGap(activityId, couldNotShow, controlId));
  }, [activityId, couldNotShow, controlId]);

  function register() {
    if (!reasonId) return;
    const next = saveTravou({
      activityId,
      activityName,
      reasonId,
      couldNotShow,
      controlId,
      controlTitle,
      source,
    });
    setRecord(next);
    onSaved?.(next);
    if (localOnly) {
      toast(TST_DEVICE_NOTICE);
      return;
    }
    toast(TRAVOU_DEVICE_NOTICE, { description: "Dono e prazo continuam a validar pela unidade." });
  }

  if (record) {
    return (
      <TravouRecordCard
        record={record}
        audience={audience}
        criterion={criterion}
        sourceLabel={sourceLabel}
        sourceKind={sourceKind}
      />
    );
  }

  return (
    <div className="travou-flow" data-travou-ready={reasonId ? "motivo" : "aberto"} data-travou-audience={audience}>
      <span className="eyebrow">{localOnly ? "ANOTAÇÃO LOCAL" : "TRAVOU"}</span>
      <h3>{localOnly ? TST_TRAVOU_HEADING : "Registrar o que travou neste turno"}</h3>
      <p>
        {localOnly
          ? TST_TRAVOU_INTRO
          : "Dois toques gravam o motivo, a atividade e o que não pôde ser mostrado. O dono e o prazo continuam a validar pela unidade."}
      </p>
      <dl className="shift-verification-meta">
        <div>
          <dt>Atividade</dt>
          <dd>{activityName}</dd>
        </div>
        <div>
          <dt>O que não pôde ser mostrado</dt>
          <dd>{couldNotShow}</dd>
        </div>
      </dl>
      {localOnly && sourceLabel && <p>{controlRuleReminder(sourceLabel, sourceKind)}</p>}
      {localOnly && criterion && <p>{controlGoCheck(controlTitle || couldNotShow, criterion)}</p>}
      <div className="travou-reasons" role="group" aria-label={localOnly ? "O que observar agora" : "Motivo do Travou"}>
        {TRAVOU_REASONS.map((reason) => (
          <button
            key={reason.id}
            type="button"
            className={reasonId === reason.id ? "active" : ""}
            onClick={() => setReasonId(reason.id)}
          >
            {reason.label}
          </button>
        ))}
      </div>
      <button type="button" className="primary-button" onClick={register} disabled={!reasonId}>
        {localOnly ? "Guardar neste aparelho" : "Registrar Travou"}
      </button>
      <p className="travou-device-notice">
        {localOnly ? TST_DEVICE_NOTICE : `${TRAVOU_DEVICE_NOTICE} O canal oficial ainda não existe.`}
      </p>
    </div>
  );
}
