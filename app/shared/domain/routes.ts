export type AppRoute = {
  path: string;
  label: string;
  phase: number;
  ready: boolean;
};

export const APP_ROUTES: AppRoute[] = [
  { path: "/", label: "Início", phase: 1, ready: true },
  { path: "/comunicados", label: "Comunicado", phase: 1, ready: true },
  { path: "/calendario", label: "Calendário Vazante", phase: 1, ready: true },
  { path: "/calendario/:eventId", label: "Detalhe do evento", phase: 1, ready: true },
  { path: "/prazos", label: "Prazos e rotinas", phase: 2, ready: true },
  { path: "/prazos#entender-documento", label: "Entender um documento", phase: 3, ready: true },
  { path: "/documentos", label: "Documentos", phase: 5, ready: true },
  { path: "/documentos/:documentId", label: "Leitor documental", phase: 5, ready: true },
  { path: "/sistemas", label: "Sistemas e acessos", phase: 5, ready: true },
  { path: "/mobilizacao", label: "Mobilização", phase: 5, ready: true },
  { path: "/checklists", label: "Checklists", phase: 5, ready: true },
  { path: "/checklists/:checklistId", label: "Checklist", phase: 5, ready: true },
  { path: "/ajuda", label: "Ajuda e contatos", phase: 5, ready: true },
  { path: "/emergencia", label: "Emergência", phase: 5, ready: true },
  { path: "/siglas", label: "Dicionário de siglas", phase: 5, ready: true },
  { path: "/biblioteca", label: "Biblioteca", phase: 5, ready: true },
  { path: "/historico", label: "Histórico", phase: 5, ready: true },
  { path: "/minhas-rotinas", label: "Minhas rotinas", phase: 5, ready: true },
  { path: "/perfil", label: "Perfil", phase: 5, ready: true },
  { path: "/editor", label: "Editor", phase: 7, ready: true },
  { path: "/admin", label: "Administração", phase: 7, ready: true },
];
