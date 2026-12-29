export type CalendarCategory = "Prazos" | "Reuniões" | "Campanhas" | "Emergência" | "Rotinas";
export type DateStatus = "official";

export type CalendarEvent = {
  id: string;
  title: string;
  category: CalendarCategory;
  dateStatus: DateStatus;
  whenLabel: string;
  audience: string;
  scope: string;
  location: string;
  channel: string;
  summary: string;
  preparation: string;
  owner: string;
  recurrence: string;
  source: {
    title: string;
    page: string;
    revision: string;
    path?: string;
  };
  related: string[];
};

const guideSource = {
  title: "Trilha Segura da Contratada — Guia de Bolso SSMA",
  page: "p. 1 / p. 4",
  revision: "Padrão Nexa",
  path: "/sources/guia-de-bolso-ssma.pdf",
};

const performanceSource = {
  title: "PG-SUS-SUS-006-PT — Avaliação de desempenho",
  page: "Documento oficial",
  revision: "2.1",
  path: "/sources/pg-sus-sus-006-pt.pdf",
};

export const calendarEvents: CalendarEvent[] = [
  {
    id: "monthly-ssma-report",
    title: "Relatório mensal de SSMA e evidências",
    category: "Prazos",
    dateStatus: "official",
    whenLabel: "ATÉ O 5º DIA ÚTIL",
    audience: "Administrativo / SSMA",
    scope: "Contratadas da Unidade Vazante",
    location: "Unidade Vazante",
    channel: "Documento e evidências",
    summary: "Entrega mensal até o 5º dia útil.",
    preparation: "Reunir evidências do período e enviar pelo canal oficial da unidade.",
    owner: "SSMA / governança local",
    recurrence: "Mensal · até o 5º dia útil",
    source: { ...guideSource, page: "p. 4" },
    related: ["Prazo recorrente", "Evidências", "Documento fonte"],
  },
  {
    id: "quarterly-performance-review",
    title: "Avaliação trimestral de desempenho",
    category: "Rotinas",
    dateStatus: "official",
    whenLabel: "TRIMESTRAL",
    audience: "Líderes / SSMA",
    scope: "Contratadas da Unidade Vazante",
    location: "Unidade Vazante",
    channel: "Avaliação de desempenho",
    summary: "Ciclo trimestral do padrão oficial da Nexa, relacionado ao documento de avaliação.",
    preparation: "Conferir indicadores, evidências e responsáveis pelo ciclo.",
    owner: "SSMA / gestão de contratadas",
    recurrence: "Trimestral",
    source: { ...guideSource, page: "p. 4" },
    related: ["Avaliação de desempenho", "Indicadores", "Evidências"],
  },
  {
    id: "incident-24-hours",
    title: "Registro e comunicação de incidentes",
    category: "Prazos",
    dateStatus: "official",
    whenLabel: "ATÉ 24H",
    audience: "Todos os colaboradores e líderes",
    scope: "Contratadas da Unidade Vazante",
    location: "Unidade Vazante",
    channel: "Canal oficial de incidentes",
    summary: "Comunicação de incidente em até 24h, conforme o padrão oficial da Nexa.",
    preparation: "Acionar o canal oficial e preservar as informações do ocorrido.",
    owner: "SSMA / responsável definido pela unidade",
    recurrence: "Quando ocorrer · até 24h",
    source: { ...guideSource, page: "p. 1" },
    related: ["Emergência", "Ajuda e contatos", "Checklist de incidente"],
  },
  {
    id: "leader-agenda",
    title: "Agenda do Líder",
    category: "Reuniões",
    dateStatus: "official",
    whenLabel: "ROTINA",
    audience: "Líderes operacionais",
    scope: "Contratadas da Unidade Vazante",
    location: "Unidade Vazante",
    channel: "Agenda e reunião",
    summary: "Rotina do padrão oficial da Nexa.",
    preparation: "Confirmar pauta, participantes e orientações vigentes antes da reunião.",
    owner: "Gestão de contratadas",
    recurrence: "Conforme o padrão oficial da Nexa",
    source: { ...guideSource, page: "p. 1" },
    related: ["Reuniões", "Ajuda e contatos", "Avisos da unidade"],
  },
  {
    id: "pae-drill",
    title: "PAE, simulado e evacuação",
    category: "Emergência",
    dateStatus: "official",
    whenLabel: "PAE",
    audience: "Público definido pela unidade",
    scope: "Unidade Vazante",
    location: "Unidade Vazante",
    channel: "PAE / comunicação oficial",
    summary: "PAE, simulado e evacuação, conforme o padrão oficial da Nexa.",
    preparation: "Conhecer o PAE, os canais oficiais e o ponto de encontro da unidade.",
    owner: "Emergência / SSMA local",
    recurrence: "Conforme calendário da unidade",
    source: { ...guideSource, page: "p. 1" },
    related: ["PAE", "Emergência Vazante", "Canais oficiais"],
  },
  {
    id: "sipat-campaign",
    title: "SIPAT / campanhas da unidade",
    category: "Campanhas",
    dateStatus: "official",
    whenLabel: "CAMPANHA",
    audience: "Contratadas e público definido",
    scope: "Unidade Vazante",
    location: "Unidade Vazante",
    channel: "Comunicação e campanha",
    summary: "SIPAT e campanhas da unidade, conforme o padrão oficial da Nexa.",
    preparation: "Consultar a programação da unidade.",
    owner: "SSMA / comunicação local",
    recurrence: "Conforme calendário da unidade",
    source: { ...performanceSource, page: "Documento oficial" },
    related: ["Campanhas", "Treinamentos", "Biblioteca"],
  },
];

export function findCalendarEvent(id: string) {
  return calendarEvents.find((event) => event.id === id) ?? null;
}
