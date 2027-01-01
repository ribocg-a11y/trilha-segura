import { useEffect, useMemo, useState } from "react";
import { Copy } from "lucide-react";
import { toast } from "sonner";
import AppShell from "@/components/AppShell";
import TravouFlow, { TravouRecordCard } from "@/components/TravouFlow";
import { loadAcervoCatalog, type CatalogItem } from "@/lib/acervo-catalog";
import { isValidEmail, submitHelpRequest } from "@/lib/admin-sheet";
import { resolveAllContentSlots, type ResolvedContentSlot } from "@/lib/content-slots";
import {
  findTravouForGap,
  readCurrentShiftVerifications,
  readEscalations,
  readTravouRecords,
  saveEscalation,
  type EscalationRecord,
} from "@/lib/local-store";
import { TRAVOU_DEVICE_NOTICE, TRAVOU_STATUS_LABEL, type TravouRecord } from "@/lib/travou";

type OpenGap = {
  activityId: string;
  activityName: string;
  controlId: string;
  couldNotShow: string;
};

async function copyText(value: string, label: string) {
  try {
    await navigator.clipboard.writeText(value);
    toast.success(`${label} copiado`);
  } catch {
    toast(label, { description: value });
  }
}

function currentShiftGaps(): OpenGap[] {
  return readCurrentShiftVerifications().flatMap((record) =>
    record.controls
      .filter((control) => control.state === "nao_consigo_mostrar")
      .map((control) => ({
        activityId: record.activityId,
        activityName: record.activityName,
        controlId: control.id,
        couldNotShow: control.title,
      })),
  );
}

export default function Help() {
  const [question, setQuestion] = useState("");
  const [email, setEmail] = useState("");
  const [helpSent, setHelpSent] = useState(false);
  const [helpError, setHelpError] = useState("");
  const [catalogItems, setCatalogItems] = useState<CatalogItem[]>([]);
  const [travouRecords, setTravouRecords] = useState<TravouRecord[]>(() => readTravouRecords());
  const [escalations, setEscalations] = useState<EscalationRecord[]>(() => readEscalations());
  const [gaps, setGaps] = useState<OpenGap[]>(() => currentShiftGaps());
  const [activityId, setActivityId] = useState("");
  const [controlId, setControlId] = useState("");

  useEffect(() => {
    void loadAcervoCatalog().then((catalog) => setCatalogItems(catalog.itens)).catch(() => setCatalogItems([]));
  }, []);

  useEffect(() => {
    const refresh = () => {
      setTravouRecords(readTravouRecords());
      setEscalations(readEscalations());
      setGaps(currentShiftGaps());
    };
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);

  const slots = useMemo(() => resolveAllContentSlots(catalogItems), [catalogItems]);
  const selectedSlot: ResolvedContentSlot | null = slots.find((slot) => slot.activityId === activityId) ?? null;
  const selectedControl = selectedSlot?.controls.find((control) => control.id === controlId) ?? null;

  function refreshQueue() {
    setTravouRecords(readTravouRecords());
    setEscalations(readEscalations());
    setGaps(currentShiftGaps());
  }

  async function send() {
    if (!question.trim()) {
      setHelpError("Descreva a dúvida.");
      return;
    }
    if (!isValidEmail(email)) {
      setHelpError("Informe um e-mail válido para receber a resposta.");
      return;
    }
    setHelpError("");
    try {
      await submitHelpRequest(question, email);
      saveEscalation(question.trim());
      setHelpSent(true);
      setQuestion("");
      toast.success("Pedido enviado", { description: "A resposta virá no e-mail informado." });
      refreshQueue();
    } catch (cause) {
      setHelpError(cause instanceof Error ? cause.message : "Não foi possível enviar o pedido.");
    }
  }

  return (
    <AppShell eyebrow="PESSOA CERTA" title="Vazante · Ajuda" active="Ajuda e contatos">
      <section className="prazos-hero">
        <span className="eyebrow">AJUDA E CONTATOS</span>
        <h1>Registre o Travou sem inventar o responsável</h1>
        <p>Dois toques gravam o motivo, a atividade e o que não pôde ser mostrado. O dono e o prazo continuam a validar pela unidade. O App não inventa responsável, telefone nem canal.</p>
      </section>

      <div className="prazos-warning" role="status">
        <span>{TRAVOU_DEVICE_NOTICE} O canal oficial ainda não existe.</span>
      </div>

      <section className="travou-help-block">
        <span className="eyebrow">TRAVOU DESTE TURNO</span>
        <h2>O que não pôde ser mostrado</h2>
        {gaps.length > 0 ? (
          <div className="travou-gap-list">
            {gaps.map((gap) => {
              const recorded = findTravouForGap(gap.activityId, gap.couldNotShow, gap.controlId);
              return (
              <div key={`${gap.activityId}:${gap.controlId}`} className="shift-gap">
                <strong>{gap.activityName}</strong>
                <p>{gap.couldNotShow}</p>
                {recorded ? (
                  <p className="travou-device-notice">Este Travou já está na fila local. {TRAVOU_DEVICE_NOTICE}</p>
                ) : (
                <TravouFlow
                  activityId={gap.activityId}
                  activityName={gap.activityName}
                  couldNotShow={gap.couldNotShow}
                  controlId={gap.controlId}
                  controlTitle={gap.couldNotShow}
                  source="ajuda"
                  onSaved={refreshQueue}
                />
                )}
              </div>
              );
            })}
          </div>
        ) : (
          <div className="travou-manual">
            <p>Ainda não há lacuna aberta na verificação deste turno. Escolha a atividade e o que não pôde ser mostrado. Depois, dois toques registram o Travou.</p>
            <div className="activity-chips">
              {slots.map((slot) => (
                <button
                  key={slot.activityId}
                  type="button"
                  className={activityId === slot.activityId ? "active" : ""}
                  onClick={() => {
                    setActivityId(slot.activityId);
                    setControlId("");
                  }}
                >
                  {slot.activityName}
                </button>
              ))}
            </div>
            {selectedSlot && selectedSlot.controls.length > 0 && (
              <div className="travou-reasons">
                {selectedSlot.controls.map((control) => (
                  <button
                    key={control.id}
                    type="button"
                    className={controlId === control.id ? "active" : ""}
                    onClick={() => setControlId(control.id)}
                  >
                    {control.title}
                  </button>
                ))}
              </div>
            )}
            {selectedSlot && selectedSlot.controls.length === 0 && (
              <p>O documento Nexa desta atividade já está no acervo. Diga o que não pôde ser mostrado a partir da leitura desse padrão. A norma geral de teste não entra como Padrão Nexa.</p>
            )}
            {selectedSlot && selectedControl && (
              findTravouForGap(selectedSlot.activityId, selectedControl.title, selectedControl.id) ? (
                <p className="travou-device-notice">Este Travou já está na fila local. {TRAVOU_DEVICE_NOTICE}</p>
              ) : (
              <TravouFlow
                activityId={selectedSlot.activityId}
                activityName={selectedSlot.activityName}
                couldNotShow={selectedControl.title}
                controlId={selectedControl.id}
                controlTitle={selectedControl.title}
                source="ajuda"
                onSaved={refreshQueue}
              />
              )
            )}
          </div>
        )}
      </section>

      <section className="travou-help-block">
        <span className="eyebrow">FILA LOCAL</span>
        <h2>Registros que ficaram neste aparelho</h2>
        <p>Estado atual: {TRAVOU_STATUS_LABEL}. Dono e prazo: a validar pela unidade.</p>
        {travouRecords.length === 0 && <p className="panel-empty">Nenhum Travou registrado neste aparelho.</p>}
        <div className="travou-queue">
          {travouRecords.map((record) => (
            <TravouRecordCard key={record.id} record={record} />
          ))}
        </div>
      </section>

      <div className="prazo-item">
        <div>
          <span className="status-tag warning">PEDIDO DE AJUDA</span>
          <h3>Envie a dúvida e o seu e-mail</h3>
          <p>O pedido entra na fila do ADM. A resposta será enviada para o e-mail informado.</p>
          <div className="help-ask">
            <input value={email} onChange={(event) => setEmail(event.target.value)} placeholder="seu@email.com" aria-label="E-mail para resposta" />
            <input value={question} onChange={(event) => setQuestion(event.target.value)} placeholder="Ex.: quem confirma a documentação da equipe?" aria-label="Dúvida" />
            <button className="primary-button" onClick={() => void send()}>Enviar pedido</button>
          </div>
          {helpError && <p className="identity-error">{helpError}</p>}
          {helpSent && <p>Pedido enviado. A resposta virá no e-mail informado.</p>}
        </div>
      </div>

      {escalations.length > 0 && (
        <section className="travou-help-block">
          <span className="eyebrow">ENCAMINHAMENTOS LOCAIS</span>
          <h2>Perguntas que ainda não chegaram a uma pessoa</h2>
          {escalations.map((item) => (
            <article key={item.id} className="travou-record" data-escalation-status={item.delivery}>
              <span className="status-tag warning">{TRAVOU_STATUS_LABEL}</span>
              <h3>{item.question}</h3>
              <p><strong>Dono.</strong> {item.owner}</p>
              <p><strong>Prazo.</strong> {item.returnDeadline}</p>
              <p className="travou-device-notice">{TRAVOU_DEVICE_NOTICE}</p>
              <label className="travou-copy">
                Texto pronto para copiar
                <textarea readOnly value={item.copyText} rows={7} />
              </label>
              <button type="button" className="text-button" onClick={() => void copyText(item.copyText, "Texto de encaminhamento")}>
                <Copy size={14} /> Copiar texto
              </button>
            </article>
          ))}
        </section>
      )}
    </AppShell>
  );
}
