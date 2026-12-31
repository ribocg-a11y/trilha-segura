import { Link, useRoute } from "wouter";
import AppShell from "@/components/AppShell";
import { findCalendarEvent } from "@/lib/calendar-data";

export default function CalendarEventPage() {
  const [, params] = useRoute("/calendario/:eventId");
  const event = params?.eventId ? findCalendarEvent(params.eventId) : null;

  if (!event) {
    return (
      <AppShell eyebrow="CALENDÁRIO VAZANTE" title="Evento não encontrado" active="Calendário Vazante">
        <p>Este evento ainda não está no calendário.</p>
        <Link href="/calendario">Voltar ao calendário</Link>
      </AppShell>
    );
  }

  return (
    <AppShell eyebrow="DETALHE DO EVENTO" title={event.title} active="Calendário Vazante">
      <section className="prazos-hero">
        <span className="eyebrow">{event.category.toUpperCase()} · PADRÃO NEXA</span>
        <h1>{event.title}</h1>
        <p>{event.summary}</p>
      </section>
      <Link href="/calendario" className="page-back-link">Voltar ao calendário</Link>
      <div className="crm-briefing">
        <div className="crm-block"><h3>Quando</h3><p>{event.recurrence}</p></div>
        <div className="crm-block"><h3>Para quem</h3><p>{event.audience} · {event.scope}</p></div>
        <div className="crm-block"><h3>Onde / canal</h3><p>{event.location} · {event.channel}</p></div>
        <div className="crm-block"><h3>Responsável</h3><p>{event.owner}</p></div>
        <div className="crm-block"><h3>O que preparar</h3><p>{event.preparation}</p></div>
        <small>{event.source.title} · {event.source.page} · {event.source.revision}</small>
      </div>
    </AppShell>
  );
}
