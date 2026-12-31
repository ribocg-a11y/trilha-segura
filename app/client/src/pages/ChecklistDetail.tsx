import { useEffect, useState } from "react";
import { Link, useRoute } from "wouter";
import AppShell from "@/components/AppShell";
import ShiftVerification from "@/components/ShiftVerification";
import { loadAcervoCatalog, type CatalogItem } from "@/lib/acervo-catalog";
import { AI_DOES_NOT_PUBLISH, PHOTO_DOES_NOT_APPROVE, resolveContentSlot } from "@/lib/content-slots";
import { STOP_RULE, criticalActivities } from "@/lib/pilot-data";
import { TST_CHECK_PURPOSE } from "@/lib/tst-check";

export default function ChecklistDetail() {
  const [, params] = useRoute("/checklists/:checklistId");
  const activity = criticalActivities.find((item) => item.id === params?.checklistId);
  const [catalogItems, setCatalogItems] = useState<CatalogItem[]>([]);

  useEffect(() => {
    void loadAcervoCatalog().then((catalog) => setCatalogItems(catalog.itens)).catch(() => setCatalogItems([]));
  }, []);

  const slot = activity ? resolveContentSlot(activity.id, catalogItems) : null;

  if (!activity || !slot) {
    return (
      <AppShell eyebrow="VERIFICAÇÃO DE CAMPO" title="Checklist não encontrado" active="Checklists">
        <p>Esta atividade ainda não está no catálogo.</p>
        <Link href="/checklists">Voltar aos checklists</Link>
      </AppShell>
    );
  }

  return (
    <AppShell eyebrow="VERIFICAÇÃO DE CAMPO" title={activity.name} active="Checklists">
      <section className="prazos-hero">
        <span className="eyebrow">CONTROLES INDISPENSÁVEIS</span>
        <h1>{activity.name}</h1>
        <p>{TST_CHECK_PURPOSE}</p>
        <p>{slot.notice}</p>
        <div>
          {slot.stateLabels.map((label) => (
            <span key={label} className={slot.state === "padrao_nexa" ? "status-tag received" : "status-tag warning"}>{label}</span>
          ))}
        </div>
      </section>
      <Link href="/checklists" className="page-back-link">Voltar aos checklists</Link>
      <div className="crm-briefing">
        <div className="crm-block">
          <h3>1 · Evento grave</h3>
          <p>{slot.severeEvent}</p>
        </div>
        <div className="crm-block">
          <h3>2 · Controles indispensáveis</h3>
          {slot.controls.length > 0 ? (
            <ol>
              {slot.controls.map((control) => (
                <li key={control.id}>
                  <strong>{control.title}.</strong> {control.criterion}
                </li>
              ))}
            </ol>
          ) : (
            <p>O documento Nexa desta atividade já está no acervo. Leia os controles em {slot.nexaDocumentCode}. A norma geral de teste não entra como Padrão Nexa.</p>
          )}
        </div>
        <div className="crm-block stop">
          <h3>3 · Regra de ouro da parada</h3>
          <p>{STOP_RULE}</p>
        </div>
        <ShiftVerification
          activityId={activity.id}
          activityName={activity.name}
          controls={slot.controls}
          emptyControlsNote={`O documento Nexa desta atividade já está no acervo. Leia os controles em ${slot.nexaDocumentCode}. A norma geral de teste não entra como Padrão Nexa.`}
          stopRule={STOP_RULE}
          sourceLabel={slot.sourceLabel}
          sourceKind={slot.sourceKind}
          stateLabels={slot.stateLabels}
        />
        <div className="crm-block">
          <h3>4 · Depois da barreira</h3>
          <p><strong>Documentos.</strong> {activity.documents.join(" ")}</p>
          <p><strong>Proteções.</strong> {activity.protections.join(" ")}</p>
          <p><strong>Pessoas.</strong> {activity.people.join(" ")}</p>
          <p><strong>Evidências.</strong> {activity.evidence.join(" ")}</p>
        </div>
        <small>{slot.sourceLabel}</small>
        <p className="limit-note">{PHOTO_DOES_NOT_APPROVE} {AI_DOES_NOT_PUBLISH} O sistema não aprova atividade, não concede liberação e não substitui APR, permissão ou inspeção técnica.</p>
      </div>
    </AppShell>
  );
}
