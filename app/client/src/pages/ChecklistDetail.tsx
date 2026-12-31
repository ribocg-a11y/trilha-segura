import { useEffect, useState } from "react";
import { Link, useRoute } from "wouter";
import ActivityMindMap from "@/components/ActivityMindMap";
import AppShell from "@/components/AppShell";
import { loadAcervoCatalog, type CatalogItem } from "@/lib/acervo-catalog";
import { AI_DOES_NOT_PUBLISH, PHOTO_DOES_NOT_APPROVE, resolveContentSlot } from "@/lib/content-slots";
import { STOP_RULE, criticalActivities } from "@/lib/pilot-data";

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
      <Link href="/checklists" className="page-back-link">Voltar aos checklists</Link>
      <ActivityMindMap
        activityId={activity.id}
        activityName={activity.name}
        severeEvent={slot.severeEvent}
        stopRule={STOP_RULE}
        controls={slot.controls}
        emptyControlsNote={`O documento Nexa desta atividade já está no acervo. Leia os controles em ${slot.nexaDocumentCode}. A norma geral de teste não entra como Padrão Nexa.`}
        sourceLabel={slot.sourceLabel}
        sourceKind={slot.sourceKind}
        stateLabels={slot.stateLabels}
        notice={slot.notice}
      />
      <p className="limit-note">{PHOTO_DOES_NOT_APPROVE} {AI_DOES_NOT_PUBLISH} O sistema não aprova atividade, não concede liberação e não substitui APR, permissão ou inspeção técnica.</p>
      <small>{slot.sourceLabel}</small>
    </AppShell>
  );
}
