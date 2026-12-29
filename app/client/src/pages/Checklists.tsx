import { Link } from "wouter";
import AppShell from "@/components/AppShell";
import { criticalActivities } from "@/lib/pilot-data";

export default function Checklists() {
  return (
    <AppShell eyebrow="VERIFICAÇÃO DE CAMPO" title="Vazante · Checklists" active="Checklists">
      <section className="prazos-hero">
        <span className="eyebrow">CHECKLISTS · PILOTO</span>
        <h1>Confira a barreira antes de avançar</h1>
        <p>A lista abre pelos controles indispensáveis. Onde a fonte CRM oficial ainda não foi confirmada, o App declara a lacuna.</p>
      </section>
      <div className="support-list">
        {criticalActivities.map((activity) => (
          <Link key={activity.id} href={`/checklists/${activity.id}`} className="prazo-item">
            <div>
              <span className="status-tag warning">{activity.crmReady ? "CRM vinculado" : "CRM pendente"}</span>
              <h3>{activity.name}</h3>
              <p>{activity.severeEvent}</p>
              <small>{activity.source.title}</small>
            </div>
          </Link>
        ))}
      </div>
    </AppShell>
  );
}
