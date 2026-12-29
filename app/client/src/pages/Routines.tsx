import { Link } from "wouter";
import AppShell from "@/components/AppShell";
import { calendarEvents } from "@/lib/calendar-data";
import { readAlerts, readPreparations } from "@/lib/local-store";

export default function Routines() {
  const alerts = readAlerts();
  const preparations = readPreparations();
  const reminders = JSON.parse(localStorage.getItem("trilha-calendar-reminders") ?? "[]") as string[];
  const watched = calendarEvents.filter((event) => reminders.includes(event.id));

  return (
    <AppShell eyebrow="ACOMPANHAMENTO VOLUNTÁRIO" title="Vazante · Minhas rotinas" active="Prazos e rotinas">
      <section className="prazos-hero">
        <span className="eyebrow">MINHAS ROTINAS</span>
        <h1>O que você escolheu acompanhar</h1>
        <p>Alertas e preparações são voluntários. As datas continuam a validar até o calendário oficial.</p>
      </section>
      <div className="prazos-stats">
        <div><strong>{watched.length}</strong><span>eventos acompanhados</span></div>
        <div><strong>{preparations.length}</strong><span>preparações marcadas</span></div>
        <div><strong>{alerts.length}</strong><span>alertas de prazo</span></div>
      </div>
      <div className="support-list">
        {watched.length === 0 && <p>Nenhum evento do calendário está sendo acompanhado neste dispositivo.</p>}
        {watched.map((event) => (
          <Link key={event.id} href={`/calendario/${event.id}`} className="prazo-item">
            <div>
              <span className="status-tag warning">DATA A VALIDAR</span>
              <h3>{event.title}</h3>
              <p>{event.summary}</p>
            </div>
          </Link>
        ))}
      </div>
    </AppShell>
  );
}
