export type CalendarCategory = "Prazos" | "Reuniões" | "Campanhas" | "Emergência" | "Rotinas";
export type DateStatus = "to_validate";

export type CalendarEvent = {
  id: string;
  title: string;
  category: CalendarCategory;
  dateStatus: DateStatus;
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
  revision: "PDF recebido · revisão a confirmar",
  path: "/sources/guia-de-bolso-ssma.pdf",
};

const performanceSource = {
  title: "PG-SUS-SUS-006-PT — Avaliação de desempenho",
  page: "página a confirmar",
  revision: "Documento recebido · revisão a confirmar",
  path: "/sources/pg-sus-sus-006-pt.pdf",
};

export const calendarEvents: CalendarEvent[] = [
  {
    id: "monthly-ssma-report",
    title: "Relatório mensal de SSMA e evidências",
    category: "Prazos",
    dateStatus: "to_validate",
    audience: "Administrativo / SSMA",
    scope: "Contratadas da Unidade Vazante",
    location: "Canal de envio a confirmar",
    channel: "Documento e evidências",
    summary: "Entrega mensal indicada no material recebido, com referência a até o 5º dia útil.",
    preparation: "Reunir evidências do período e confirmar o canal oficial de envio.",
    owner: "SSMA / governança local",
    recurrence: "Mensal · data não publicada",
    source: { ...guideSource, page: "p. 4" },
    related: ["Prazo recorrente", "Evidências", "Documento fonte"],
  },
  {
    id: "quarterly-performance-review",
    title: "Avaliação trimestral de desempenho",
    category: "Rotinas",
    dateStatus: "to_validate",
    audience: "Líderes / SSMA",
    scope: "Contratadas da Unidade Vazante",
    location: "Local a confirmar",
    channel: "Avaliação de desempenho",
    summary: "Ciclo trimestral identificado no Guia de Bolso e relacionado ao documento de avaliação.",
    preparation: "Conferir indicadores, evidências e responsáveis pelo ciclo.",
    owner: "SSMA / gestão de contratadas",
    recurrence: "Trimestral · data não publicada",
    source: { ...guideSource, page: "p. 4" },
    related: ["Avaliação de desempenho", "Indicadores", "Evidências"],
  },
  {
    id: "incident-24-hours",
    title: "Registro e comunicação de incidentes",
    category: "Prazos",
    dateStatus: "to_validate",
    audience: "Todos os colaboradores e líderes",
    scope: "Contratadas da Unidade Vazante",
    location: "Unidade Vazante",
    channel: "Canal oficial de incidentes",
    summary: "O material menciona comunicação em até 24h; o editor deve definir se é SLA, regra ou gatilho de checklist.",
    preparation: "Acionar o canal oficial e preservar as informações do ocorrido.",
    owner: "SSMA / responsável definido pela unidade",
    recurrence: "Quando ocorrer · regra a classificar",
    source: { ...guideSource, page: "p. 1" },
    related: ["Emergência", "Ajuda e contatos", "Checklist de incidente"],
  },
  {
    id: "leader-agenda",
    title: "Agenda do Líder",
    category: "Reuniões",
    dateStatus: "to_validate",
    audience: "Líderes operacionais",
    scope: "Contratadas da Unidade Vazante",
    location: "Local a confirmar",
    channel: "Agenda e reunião",
    summary: "Rotina citada no material recebido, ainda sem periodicidade e agenda oficial vinculadas.",
    preparation: "Confirmar pauta, participantes e orientações vigentes antes da reunião.",
    owner: "Gestão de contratadas",
    recurrence: "Recorrência a validar",
    source: { ...guideSource, page: "p. 1" },
    related: ["Reuniões", "Ajuda e contatos", "Avisos da unidade"],
  },
  {
    id: "pae-drill",
    title: "PAE, simulado e evacuação",
    category: "Emergência",
    dateStatus: "to_validate",
    audience: "Público definido pela unidade",
    scope: "Unidade Vazante",
    location: "Rota e ponto de encontro a confirmar",
    channel: "PAE / comunicação oficial",
    summary: "Candidato a evento do calendário; a agenda oficial do exercício ainda precisa ser inserida.",
    preparation: "Conhecer o PAE, os canais oficiais e o ponto de encontro validado.",
    owner: "Emergência / SSMA local",
    recurrence: "Conforme calendário oficial",
    source: { ...guideSource, page: "p. 1" },
    related: ["PAE", "Emergência Vazante", "Canais oficiais"],
  },
  {
    id: "sipat-campaign",
    title: "SIPAT / campanhas da unidade",
    category: "Campanhas",
    dateStatus: "to_validate",
    audience: "Contratadas e público definido",
    scope: "Unidade Vazante",
    location: "Local a confirmar",
    channel: "Comunicação e campanha",
    summary: "O calendário deve receber as datas oficiais de SIPAT/SIPATs e campanhas da unidade.",
    preparation: "Aguardar o calendário oficial e consultar a programação publicada.",
    owner: "SSMA / comunicação local",
    recurrence: "Conforme calendário oficial",
    source: { ...performanceSource, page: "fonte de calendário a inserir" },
    related: ["Campanhas", "Treinamentos", "Biblioteca"],
  },
];

export function findCalendarEvent(id: string) {
  return calendarEvents.find((event) => event.id === id) ?? null;
}
