import { Link, useRoute } from "wouter";
import AppShell from "@/components/AppShell";
import { STOP_RULE, VERIFICATION_LAYERS, criticalActivities } from "@/lib/pilot-data";

export default function ChecklistDetail() {
  const [, params] = useRoute("/checklists/:checklistId");
  const activity = criticalActivities.find((item) => item.id === params?.checklistId);

  if (!activity) {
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
        <span className="eyebrow">CONTROLES INDISPENSÁVEIS — CRM</span>
        <h1>{activity.name}</h1>
        <p>{activity.crmReady ? "Controles vinculados à fonte confirmada." : "Conteúdo demonstrativo. A fonte CRM oficial da unidade ainda não foi confirmada."}</p>
      </section>
      <Link href="/checklists" className="page-back-link">Voltar aos checklists</Link>
      <div className="crm-briefing">
        <div className="crm-block">
          <h3>1 · Controles indispensáveis</h3>
          {activity.indispensableControls.length > 0 ? (
            <ol>{activity.indispensableControls.map((control) => <li key={control}>{control}</li>)}</ol>
          ) : (
            <p>A lista de controles indispensáveis desta atividade ainda não pode ser publicada. Não complete a lacuna por inferência.</p>
          )}
        </div>
        <div className="crm-block stop">
          <h3>2 · Regra de ouro da parada</h3>
          <p>{STOP_RULE}</p>
        </div>
        <div className="crm-block">
          <h3>3 · Verificação em três camadas</h3>
          {VERIFICATION_LAYERS.map((layer) => <p key={layer.id}><strong>{layer.title}.</strong> {layer.focus}</p>)}
        </div>
        <div className="crm-block">
          <h3>4 · Depois da barreira</h3>
          <p><strong>Documentos.</strong> {activity.documents.join(" ")}</p>
          <p><strong>Proteções.</strong> {activity.protections.join(" ")}</p>
          <p><strong>Pessoas.</strong> {activity.people.join(" ")}</p>
          <p><strong>Evidências.</strong> {activity.evidence.join(" ")}</p>
        </div>
        <small>{activity.source.title} · {activity.source.revision}</small>
      </div>
    </AppShell>
  );
}
