import { useMemo, useState } from "react";
import {
  AlertTriangle,
  Bell,
  CalendarClock,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  Cloud,
  CloudOff,
  FileCheck2,
  FileText,
  Filter,
  Flag,
  Home as HomeIcon,
  LayoutGrid,
  LifeBuoy,
  List,
  MapPin,
  RefreshCw,
  Search,
  Settings2,
  ShieldCheck,
  SlidersHorizontal,
  UsersRound,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Link } from "wouter";
import { calendarEvents, type CalendarEvent } from "@/lib/calendar-data";
import { assetUrl } from "@/lib/asset-url";
import { useIdentity } from "@/hooks/useIdentity";

type CalendarView = "lista" | "mes" | "semana" | "alertas";
type Category = "Todos" | CalendarEvent["category"];

type SyncOperation = {
  mutationId: string;
  type: "UPSERT_REMINDER" | "REMOVE_REMINDER";
  eventId: string;
  createdAt: string;
};

const unitEvents = calendarEvents;
const weekDays = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"];
const monthNames = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];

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

function sourceLabel(event: CalendarEvent) {
  return `${event.source.title} · ${event.source.page}`;
}

function startOfWeek(date: Date) {
  const next = new Date(date);
  const day = (next.getDay() + 6) % 7;
  next.setDate(next.getDate() - day);
  next.setHours(0, 0, 0, 0);
  return next;
}

function monthCells(year: number, month: number) {
  const first = new Date(year, month, 1);
  const startOffset = (first.getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: Array<number | null> = Array.from({ length: startOffset }, () => null);
  for (let day = 1; day <= daysInMonth; day += 1) cells.push(day);
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

export default function Calendar() {
  const { initials } = useIdentity();
  const today = useMemo(() => new Date(), []);
  const [view, setView] = useState<CalendarView>("lista");
  const [category, setCategory] = useState<Category>("Todos");
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);
  const [offline, setOffline] = useState(() => readStorage("trilha-calendar-offline", false));
  const [reminders, setReminders] = useState<string[]>(() => readStorage("trilha-calendar-reminders", []));
  const [queue, setQueue] = useState<SyncOperation[]>(() => readStorage("trilha-calendar-queue", []));

  const filteredEvents = useMemo(() => {
    const byCategory = category === "Todos" ? unitEvents : unitEvents.filter((event) => event.category === category);
    return view === "alertas" ? byCategory.filter((event) => reminders.includes(event.id)) : byCategory;
  }, [category, reminders, view]);

  const monthGrid = useMemo(() => monthCells(today.getFullYear(), today.getMonth()), [today]);
  const weekGrid = useMemo(() => {
    const start = startOfWeek(today);
    return Array.from({ length: 7 }, (_, index) => {
      const date = new Date(start);
      date.setDate(start.getDate() + index);
      return date;
    });
  }, [today]);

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

  const sideMenu = [
    { href: "/", label: "Início", icon: HomeIcon },
    { href: "/buscar", label: "Buscar", icon: Search },
    { href: "/calendario", label: "Calendário Vazante", icon: CalendarDays },
    { href: "/prazos", label: "Prazos e rotinas", icon: CalendarClock },
    { href: "/documentos", label: "Documentos", icon: FileText },
    { href: "/sistemas", label: "Sistemas e acessos", icon: Settings2 },
    { href: "/checklists", label: "Checklists", icon: LayoutGrid },
    { href: "/ajuda", label: "Ajuda e contatos", icon: LifeBuoy },
  ];

  const navigation = [
    { label: "Início", href: "/", icon: HomeIcon },
    { label: "Buscar", href: "/buscar", icon: Search },
    { label: "Calendário", href: "/calendario", icon: CalendarDays },
    { label: "Prazos", href: "/prazos", icon: CalendarClock },
    { label: "Mais", href: "/", icon: LayoutGrid },
  ];

  function renderEventCard(event: CalendarEvent) {
    const Icon = categoryIcons[event.category];
    const saved = reminders.includes(event.id);
    return (
      <article className="calendar-event-card" key={event.id}>
        <div className="calendar-event-icon"><Icon size={19} /></div>
        <div className="calendar-event-main">
          <div className="calendar-event-top">
            <span className="calendar-category">{event.category}</span>
            <span className="calendar-date-status"><span />{event.whenLabel}</span>
          </div>
          <h3>{event.title}</h3>
          <p>{event.summary}</p>
          <div className="calendar-event-meta">
            <span><CalendarDays size={13} /> {event.recurrence}</span>
            <span><UsersRound size={13} /> {event.audience}</span>
            <span><MapPin size={13} /> {event.location}</span>
          </div>
          <div className="calendar-source-line"><FileCheck2 size={13} /> <span>{sourceLabel(event)}</span></div>
        </div>
        <div className="calendar-event-actions">
          <button className={saved ? "calendar-alert saved" : "calendar-alert"} onClick={() => toggleReminder(event.id)}><Bell size={15} /> {saved ? "Acompanhando" : "Acompanhar"}</button>
          <Link className="calendar-detail-button" href={`/calendario/${event.id}`}>Abrir detalhe <ChevronRight size={15} /></Link>
        </div>
      </article>
    );
  }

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
          <Link className="calendar-avatar" href="/perfil" aria-label="Perfil">{initials}</Link>
        </div>
      </header>

      <div className="calendar-layout">
        <aside className="calendar-sidebar">
          <div className="calendar-side-intro"><span>TRILHA SEGURA</span><h2>O movimento da unidade, em um só caminho.</h2><div className="trail-line"><i /><i /><i /><i /><i /></div></div>
          <nav className="calendar-side-nav">
            {sideMenu.map((item) => (
              <Link key={item.label} className={item.href === "/calendario" ? "active" : ""} href={item.href}>
                <item.icon size={17} /> {item.label}
              </Link>
            ))}
          </nav>
          <div className="calendar-sidebar-note"><ShieldCheck size={16} /><span>Os documentos do acervo são o padrão oficial da Nexa.</span></div>
        </aside>

        <main className="calendar-content">
          <section className="calendar-hero">
            <div>
              <span className="calendar-eyebrow">CALENDÁRIO VAZANTE</span>
              <h1>O que vai movimentar a unidade?</h1>
              <p>Reuniões, campanhas, prazos, simulados e rotinas reunidos em uma visão temporal para as contratadas.</p>
            </div>
            <div className="calendar-hero-mark"><CalendarDays size={25} /><strong>{unitEvents.length}</strong><span>eventos</span><small>Unidade Vazante</small></div>
          </section>

          <section className="calendar-toolbar"><div className="calendar-tabs">{([['lista', List, "Lista"], ['mes', CalendarDays, "Mês"], ['semana', SlidersHorizontal, "Semana"], ['alertas', Bell, "Meus alertas"]] as const).map(([key, Icon, label]) => <button key={key} className={view === key ? "active" : ""} onClick={() => setView(key)}><Icon size={15} /> {label}{key === "alertas" && reminders.length > 0 && <b>{reminders.length}</b>}</button>)}</div><div className="calendar-filter"><Filter size={15} /><select value={category} onChange={(event) => setCategory(event.target.value as Category)} aria-label="Filtrar eventos por categoria"><option>Todos</option><option>Prazos</option><option>Reuniões</option><option>Campanhas</option><option>Emergência</option><option>Rotinas</option></select></div></section>

          {view === "mes" && (
            <section className="calendar-period-view">
              <div className="calendar-list-head">
                <div>
                  <span className="calendar-eyebrow">VISÃO MENSAL</span>
                  <h2>{monthNames[today.getMonth()]} {today.getFullYear()}</h2>
                </div>
              </div>
              <div className="calendar-month-grid">
                {weekDays.map((day) => <span className="calendar-month-weekday" key={day}>{day}</span>)}
                {monthGrid.map((day, index) => (
                  <span className={`calendar-month-day${day === today.getDate() ? " is-today" : ""}${day ? "" : " is-empty"}`} key={`${day ?? "empty"}-${index}`}>{day ?? ""}</span>
                ))}
              </div>
              <div className="calendar-list-head calendar-period-events">
                <div>
                  <span className="calendar-eyebrow">NESTE MÊS</span>
                  <h2>Eventos e regras da unidade</h2>
                </div>
                <span className="calendar-count">{filteredEvents.length} {filteredEvents.length === 1 ? "item" : "itens"}</span>
              </div>
              <div className="calendar-event-list">{filteredEvents.map(renderEventCard)}</div>
            </section>
          )}

          {view === "semana" && (
            <section className="calendar-period-view">
              <div className="calendar-list-head">
                <div>
                  <span className="calendar-eyebrow">VISÃO SEMANAL</span>
                  <h2>Semana de {weekGrid[0].getDate()} a {weekGrid[6].getDate()} de {monthNames[weekGrid[6].getMonth()]}</h2>
                </div>
              </div>
              <div className="calendar-week-grid">
                {weekGrid.map((date) => (
                  <div className={`calendar-week-day${date.toDateString() === today.toDateString() ? " is-today" : ""}`} key={date.toISOString()}>
                    <span>{weekDays[(date.getDay() + 6) % 7]}</span>
                    <strong>{date.getDate()}</strong>
                  </div>
                ))}
              </div>
              <div className="calendar-list-head calendar-period-events">
                <div>
                  <span className="calendar-eyebrow">NESTA SEMANA</span>
                  <h2>Eventos e regras da unidade</h2>
                </div>
                <span className="calendar-count">{filteredEvents.length} {filteredEvents.length === 1 ? "item" : "itens"}</span>
              </div>
              <div className="calendar-event-list">{filteredEvents.map(renderEventCard)}</div>
            </section>
          )}

          {(view === "lista" || view === "alertas") && (
            <section className="calendar-list-section">
              <div className="calendar-list-head">
                <div>
                  <span className="calendar-eyebrow">{view === "alertas" ? "MEUS ALERTAS" : "LISTA DE EVENTOS"}</span>
                  <h2>{view === "alertas" ? "O que você escolheu acompanhar" : "Eventos e regras da unidade"}</h2>
                </div>
                <span className="calendar-count">{filteredEvents.length} {filteredEvents.length === 1 ? "item" : "itens"}</span>
              </div>
              {filteredEvents.length === 0 ? (
                <div className="calendar-no-results"><Bell size={19} /><strong>Nenhum alerta salvo nesta categoria.</strong><span>Salve um evento para acompanhá-lo.</span></div>
              ) : (
                <div className="calendar-event-list">{filteredEvents.map(renderEventCard)}</div>
              )}
            </section>
          )}

          <section className="calendar-offline-card"><div className="calendar-offline-copy"><span className={`offline-dot ${offline ? "pending" : "ready"}`} />{offline ? <><strong>Modo offline de teste</strong><span>Eventos e alertas locais continuam disponíveis.</span></> : <><strong>{queue.length ? `${queue.length} alteração(ões) aguardando envio` : "Sincronização pronta"}</strong><span>Fila idempotente para alertas voluntários e mudanças locais.</span></>}</div><button onClick={syncQueue}><RefreshCw size={14} /> {queue.length ? "Sincronizar agora" : "Verificar fila"}</button></section>
        </main>
      </div>

      <nav className="calendar-mobile-nav">{navigation.map((item) => <Link key={item.label} className={item.label === "Calendário" ? "active" : ""} href={item.href}><item.icon size={18} /><span>{item.label}</span></Link>)}</nav>

      {selectedEvent && (
        <div className="calendar-modal-backdrop" role="presentation" onClick={() => setSelectedEvent(null)}>
          <section className="calendar-event-modal" role="dialog" aria-modal="true" aria-labelledby="calendar-event-title" onClick={(event) => event.stopPropagation()}>
            <div className="calendar-modal-head">
              <div>
                <span className="calendar-eyebrow">DETALHE DO EVENTO · {selectedEvent.category.toUpperCase()}</span>
                <h2 id="calendar-event-title">{selectedEvent.title}</h2>
              </div>
              <button className="calendar-close" onClick={() => setSelectedEvent(null)} aria-label="Fechar detalhe"><X size={17} /></button>
            </div>
            <div className="calendar-detail-grid">
              <div><small>QUANDO</small><strong>{selectedEvent.whenLabel}</strong><span>{selectedEvent.recurrence}</span></div>
              <div><small>PARA QUEM</small><strong>{selectedEvent.audience}</strong><span>{selectedEvent.scope}</span></div>
              <div><small>ONDE / CANAL</small><strong>{selectedEvent.location}</strong><span>{selectedEvent.channel}</span></div>
              <div><small>RESPONSÁVEL</small><strong>{selectedEvent.owner}</strong><span>Unidade Vazante</span></div>
            </div>
            <div className="calendar-detail-block"><strong>O que preparar</strong><p>{selectedEvent.preparation}</p></div>
            <div className="calendar-detail-block"><strong>Conexões</strong><div className="calendar-related">{selectedEvent.related.map((item) => <span key={item}>{item}</span>)}</div></div>
            <div className="calendar-modal-source"><FileText size={16} /><div><strong>Fonte de origem</strong><span>{sourceLabel(selectedEvent)} · {selectedEvent.source.revision}</span></div>{selectedEvent.source.path && <a href={assetUrl(selectedEvent.source.path)} target="_blank" rel="noreferrer">Abrir PDF</a>}</div>
            <button className={reminders.includes(selectedEvent.id) ? "primary-button calendar-primary saved" : "primary-button calendar-primary"} onClick={() => toggleReminder(selectedEvent.id)}>{reminders.includes(selectedEvent.id) ? <><CheckCircle2 size={15} /> Acompanhando</> : <><Bell size={15} /> Acompanhar este evento</>}</button>
          </section>
        </div>
      )}
    </div>
  );
}
