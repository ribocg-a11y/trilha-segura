import { useMemo, useState } from "react";
import {
  AlertTriangle,
  Bell,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  Cloud,
  CloudOff,
  FileCheck2,
  FileText,
  Filter,
  Flag,
  GitBranch,
  List,
  MapPin,
  RefreshCw,
  ShieldCheck,
  SlidersHorizontal,
  UsersRound,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Link } from "wouter";
import { calendarEvents, type CalendarEvent, type DateStatus } from "@/lib/calendar-data";
import { assetUrl } from "@/lib/asset-url";

type CalendarView = "lista" | "mes" | "semana" | "alertas";
type Category = "Todos" | CalendarEvent["category"];

type SyncOperation = {
  mutationId: string;
  type: "UPSERT_REMINDER" | "REMOVE_REMINDER";
  eventId: string;
  createdAt: string;
};

const seedEvents = calendarEvents;

const categoryIcons = {
  Prazos: Flag,
  Reuniões: UsersRound,
  Campanhas: CalendarDays,
  Emergência: AlertTriangle,
  Rotinas: RefreshCw,
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "null") ?? fallback;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T) {
  localStorage.setItem(key, JSON.stringify(value));
}

function newMutationId() {
  return `calendar-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function dateStatusLabel(_: DateStatus) {
  return "DATA A VALIDAR";
}

function sourceLabel(event: CalendarEvent) {
  return `${event.source.title} · ${event.source.page}`;
}

export default function Calendar() {
  const [view, setView] = useState<CalendarView>("lista");
  const [category, setCategory] = useState<Category>("Todos");
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);
  const [offline, setOffline] = useState(() => readStorage("trilha-calendar-offline", false));
  const [reminders, setReminders] = useState<string[]>(() => readStorage("trilha-calendar-reminders", []));
  const [queue, setQueue] = useState<SyncOperation[]>(() => readStorage("trilha-calendar-queue", []));
  const [showGovernance, setShowGovernance] = useState(false);

  const filteredEvents = useMemo(() => {
    const byCategory = category === "Todos" ? seedEvents : seedEvents.filter((event) => event.category === category);
    return view === "alertas" ? byCategory.filter((event) => reminders.includes(event.id)) : byCategory;
  }, [category, reminders, view]);

  function persistQueue(next: SyncOperation[]) {
    setQueue(next);
    writeStorage("trilha-calendar-queue", next);
  }

  function toggleOffline() {
    const next = !offline;
    setOffline(next);
    writeStorage("trilha-calendar-offline", next);
    toast(next ? "Modo offline de teste ativado" : "Conexão simulada restaurada", {
      description: next ? "Novos alertas ficam na fila local até a sincronização." : "A fila idempotente está pronta para envio.",
    });
  }

  function toggleReminder(eventId: string) {
    const exists = reminders.includes(eventId);
    const next = exists ? reminders.filter((id) => id !== eventId) : [...reminders, eventId];
    setReminders(next);
    writeStorage("trilha-calendar-reminders", next);
    const operation: SyncOperation = {
      mutationId: newMutationId(),
      type: exists ? "REMOVE_REMINDER" : "UPSERT_REMINDER",
      eventId,
      createdAt: new Date().toISOString(),
    };
    persistQueue([...queue, operation]);
    toast(exists ? "Alerta removido" : offline ? "Alerta salvo neste dispositivo" : "Alerta salvo", {
      description: offline ? "A alteração aguarda sincronização quando a conexão voltar." : "O lembrete é voluntário e pode ser removido a qualquer momento.",
    });
  }

  function syncQueue() {
    if (offline) {
      toast("Ainda sem conexão", { description: "Desative o modo offline de teste para enviar a fila." });
      return;
    }
    if (!queue.length) {
      toast("Tudo sincronizado", { description: "Não há alterações locais pendentes." });
      return;
    }
    persistQueue([]);
    toast.success("Calendário sincronizado", { description: "Alterações locais enviadas sem duplicar operações." });
  }

  const navigation = [
    { label: "Início", href: "/" },
    { label: "Buscar", href: "/buscar" },
    { label: "Calendário", href: "/calendario" },
    { label: "Prazos", href: "/prazos" },
    { label: "Mais", href: "/" },
  ];

  return (
    <div className="calendar-shell">
      <header className="calendar-topbar">
        <Link className="calendar-brand" href="/">
          <span className="calendar-brand-mark"><img src={assetUrl("/trilha-segura-mark.svg")} alt="" /></span>
          <span><strong>Trilha Segura</strong><small>CONTRATADAS NEXA</small></span>
        </Link>
        <div className="calendar-context"><span>CALENDÁRIO DA UNIDADE</span><strong>Vazante <ChevronRight size={14} /> Contratadas</strong></div>
        <div className="calendar-top-actions">
          <button className={`calendar-connection ${offline ? "is-offline" : ""}`} onClick={toggleOffline}>{offline ? <CloudOff size={15} /> : <Cloud size={15} />} {offline ? "Offline de teste" : "Online"}</button>
          <Link className="calendar-avatar" href="/" aria-label="Voltar para a home">JN</Link>
        </div>
      </header>

      <div className="calendar-layout">
        <aside className="calendar-sidebar">
          <div className="calendar-side-intro"><span>TRILHA SEGURA</span><h2>O movimento da unidade, em um só caminho.</h2><div className="trail-line"><i /><i /><i /><i /><i /></div></div>
          <nav className="calendar-side-nav">
            <Link href="/">Início</Link>
            <Link href="/buscar">Buscar</Link>
            <Link className="active" href="/calendario"><CalendarDays size={17} /> Calendário Vazante</Link>
            <Link href="/prazos">Prazos e rotinas</Link>
            <Link href="/documentos">Documentos</Link>
            <Link href="/sistemas">Sistemas e acessos</Link>
            <Link href="/checklists">Checklists</Link>
            <Link href="/ajuda">Ajuda e contatos</Link>
          </nav>
          <div className="calendar-sidebar-note"><ShieldCheck size={16} /><span>Evento publicado precisa de fonte, dono, escopo e vigência.</span></div>
        </aside>

        <main className="calendar-content">
          <section className="calendar-hero">
            <div>
              <span className="calendar-eyebrow">CALENDÁRIO VAZANTE · PILOTO EDITORIAL</span>
              <h1>O que vai movimentar a unidade?</h1>
              <p>Reuniões, campanhas, prazos, simulados e rotinas reunidos em uma visão temporal para as contratadas.</p>
            </div>
            <div className="calendar-hero-mark"><CalendarDays size={25} /><strong>6</strong><span>eventos candidatos</span><small>Todos aguardam validação oficial</small></div>
          </section>

          <section className="calendar-status-bar">
            <div className="calendar-status-copy"><span className="calendar-status-icon"><GitBranch size={16} /></span><div><strong>Dados seed em revisão editorial</strong><span>Nenhum item abaixo é uma data oficial publicada. As fontes e regras ficam visíveis.</span></div></div>
            <button onClick={() => setShowGovernance(!showGovernance)}>{showGovernance ? "Ocultar regras" : "Ver regras de governança"} <ChevronRight size={15} /></button>
          </section>

          {showGovernance && <section className="calendar-governance"><div className="calendar-governance-head"><div><span className="calendar-eyebrow">GOVERNANÇA EDITORIAL</span><h2>Como um procedimento vira evento</h2></div><button className="calendar-close" onClick={() => setShowGovernance(false)} aria-label="Fechar governança"><X size={16} /></button></div><div className="governance-steps"><div><b>01</b><strong>Extrair</strong><span>Localizar prazo, periodicidade ou evento na fonte.</span></div><div><b>02</b><strong>Revisar</strong><span>Conferir trecho, página, escopo, dono e tipo.</span></div><div><b>03</b><strong>Validar</strong><span>Confirmar a agenda oficial, sem completar lacunas por inferência.</span></div><div><b>04</b><strong>Publicar</strong><span>Somente após aprovação; alterações preservam histórico.</span></div></div><div className="governance-rule"><AlertTriangle size={15} /><span>“Até o 5º dia útil” continua como regra a validar: não é convertido em uma data fixa sem calendário oficial e feriados validados.</span></div></section>}

          <section className="calendar-toolbar"><div className="calendar-tabs">{([['lista', List, "Lista"], ['mes', CalendarDays, "Mês"], ['semana', SlidersHorizontal, "Semana"], ['alertas', Bell, "Meus alertas"]] as const).map(([key, Icon, label]) => <button key={key} className={view === key ? "active" : ""} onClick={() => setView(key)}><Icon size={15} /> {label}{key === "alertas" && reminders.length > 0 && <b>{reminders.length}</b>}</button>)}</div><div className="calendar-filter"><Filter size={15} /><select value={category} onChange={(event) => setCategory(event.target.value as Category)} aria-label="Filtrar eventos por categoria"><option>Todos</option><option>Prazos</option><option>Reuniões</option><option>Campanhas</option><option>Emergência</option><option>Rotinas</option></select></div></section>

          {view === "mes" || view === "semana" ? <section className="calendar-empty-view"><div className="empty-view-icon"><CalendarDays size={28} /></div><span className="calendar-eyebrow">{view === "mes" ? "VISÃO MENSAL" : "VISÃO SEMANAL"}</span><h2>Agenda oficial em construção</h2><p>A grade temporal só deve receber posições quando a data, o fuso e o calendário oficial forem confirmados. Enquanto isso, os candidatos ficam disponíveis em lista.</p><div className="empty-view-facts"><span><strong>{seedEvents.length}</strong> candidatos encontrados</span><span><strong>{seedEvents.filter((event) => event.category === "Prazos").length}</strong> prazos ou regras</span><span><strong>{reminders.length}</strong> alertas salvos</span></div><button className="primary-button calendar-primary" onClick={() => setView("lista")}>Ver lista de candidatos <List size={15} /></button></section> : <section className="calendar-list-section"><div className="calendar-list-head"><div><span className="calendar-eyebrow">{view === "alertas" ? "MEUS ALERTAS" : "LISTA DE EVENTOS"}</span><h2>{view === "alertas" ? "O que você escolheu acompanhar" : "Eventos e regras encontrados"}</h2></div><span className="calendar-count">{filteredEvents.length} {filteredEvents.length === 1 ? "item" : "itens"}</span></div>{filteredEvents.length === 0 ? <div className="calendar-no-results"><Bell size={19} /><strong>Nenhum alerta salvo nesta categoria.</strong><span>Salve um evento para acompanhá-lo quando a agenda oficial for confirmada.</span></div> : <div className="calendar-event-list">{filteredEvents.map((event) => { const Icon = categoryIcons[event.category]; const saved = reminders.includes(event.id); return <article className="calendar-event-card" key={event.id}><div className="calendar-event-icon"><Icon size={19} /></div><div className="calendar-event-main"><div className="calendar-event-top"><span className="calendar-category">{event.category}</span><span className="calendar-date-status"><span />{dateStatusLabel(event.dateStatus)}</span></div><h3>{event.title}</h3><p>{event.summary}</p><div className="calendar-event-meta"><span><CalendarDays size={13} /> {event.recurrence}</span><span><UsersRound size={13} /> {event.audience}</span><span><MapPin size={13} /> {event.location}</span></div><div className="calendar-source-line"><FileCheck2 size={13} /> <span>{sourceLabel(event)}</span></div></div><div className="calendar-event-actions"><button className={saved ? "calendar-alert saved" : "calendar-alert"} onClick={() => toggleReminder(event.id)}><Bell size={15} /> {saved ? "Acompanhando" : "Acompanhar"}</button><Link className="calendar-detail-button" href={`/calendario/${event.id}`}>Abrir detalhe <ChevronRight size={15} /></Link></div></article>; })}</div>}</section>}

          <section className="calendar-offline-card"><div className="calendar-offline-copy"><span className={`offline-dot ${offline ? "pending" : "ready"}`} />{offline ? <><strong>Modo offline de teste</strong><span>Eventos e alertas locais continuam disponíveis.</span></> : <><strong>{queue.length ? `${queue.length} alteração(ões) aguardando envio` : "Sincronização pronta"}</strong><span>Fila idempotente para alertas voluntários e mudanças locais.</span></>}</div><button onClick={syncQueue}><RefreshCw size={14} /> {queue.length ? "Sincronizar agora" : "Verificar fila"}</button></section>
        </main>
      </div>

      <nav className="calendar-mobile-nav">{navigation.map((item) => <Link key={item.label} className={item.label === "Calendário" ? "active" : ""} href={item.href}>{item.label === "Calendário" ? <CalendarDays size={18} /> : item.label === "Início" ? <CalendarDays size={18} /> : item.label === "Buscar" ? <SlidersHorizontal size={18} /> : item.label === "Prazos" ? <Flag size={18} /> : <UsersRound size={18} />}<span>{item.label}</span></Link>)}</nav>

      {selectedEvent && <div className="calendar-modal-backdrop" role="presentation" onClick={() => setSelectedEvent(null)}><section className="calendar-event-modal" role="dialog" aria-modal="true" aria-labelledby="calendar-event-title" onClick={(event) => event.stopPropagation()}><div className="calendar-modal-head"><div><span className="calendar-eyebrow">DETALHE DO EVENTO · {selectedEvent.category.toUpperCase()}</span><h2 id="calendar-event-title">{selectedEvent.title}</h2></div><button className="calendar-close" onClick={() => setSelectedEvent(null)} aria-label="Fechar detalhe"><X size={17} /></button></div><div className="calendar-modal-warning"><AlertTriangle size={16} /><div><strong>Data ainda não validada</strong><span>Este registro é um candidato editorial e não deve ser tratado como agenda oficial.</span></div></div><div className="calendar-detail-grid"><div><small>QUANDO</small><strong>Data a validar</strong><span>{selectedEvent.recurrence}</span></div><div><small>PARA QUEM</small><strong>{selectedEvent.audience}</strong><span>{selectedEvent.scope}</span></div><div><small>ONDE / CANAL</small><strong>{selectedEvent.location}</strong><span>{selectedEvent.channel}</span></div><div><small>RESPONSÁVEL</small><strong>{selectedEvent.owner}</strong><span>Validação local pendente</span></div></div><div className="calendar-detail-block"><strong>O que preparar</strong><p>{selectedEvent.preparation}</p></div><div className="calendar-detail-block"><strong>Conexões</strong><div className="calendar-related">{selectedEvent.related.map((item) => <span key={item}>{item}</span>)}</div></div><div className="calendar-modal-source"><FileText size={16} /><div><strong>Fonte de origem</strong><span>{sourceLabel(selectedEvent)} · {selectedEvent.source.revision}</span></div>{selectedEvent.source.path && <a href={assetUrl(selectedEvent.source.path)} target="_blank" rel="noreferrer">Abrir PDF</a>}</div><button className={reminders.includes(selectedEvent.id) ? "primary-button calendar-primary saved" : "primary-button calendar-primary"} onClick={() => toggleReminder(selectedEvent.id)}>{reminders.includes(selectedEvent.id) ? <><CheckCircle2 size={15} /> Acompanhando</> : <><Bell size={15} /> Acompanhar este evento</>}</button></section></div>}
    </div>
  );
}
