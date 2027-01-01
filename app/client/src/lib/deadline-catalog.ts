export type DeadlineCatalogItem = {
  id: string;
  kind: string;
  title: string;
  summary: string;
  path: string;
  source: string;
};

export const agoraItems: DeadlineCatalogItem[] = [
  {
    id: "docs-before-activity",
    kind: "PREPARAÇÃO",
    title: "Conferir documentação aplicável antes da atividade",
    summary: "Use a orientação, o documento e o responsável corretos antes de avançar com uma atividade.",
    path: "Antes do início",
    source: "Guia de Bolso SSMA",
  },
  {
    id: "incident-24h",
    kind: "RESPOSTA",
    title: "Comunicar e registrar incidentes",
    summary: "Comunicação de incidente em até 24h, conforme o padrão oficial da Nexa.",
    path: "Quando ocorrer · até 24h",
    source: "Guia de Bolso SSMA · p. 1",
  },
];

export const cicloItems: DeadlineCatalogItem[] = [
  {
    id: "monthly-ssma-report",
    kind: "CICLO",
    title: "Relatório mensal de SSMA e evidências",
    summary: "Entrega mensal até o 5º dia útil.",
    path: "Mensal · até o 5º dia útil",
    source: "Guia de Bolso SSMA · p. 4",
  },
  {
    id: "quarterly-performance-review",
    kind: "CICLO",
    title: "Avaliação trimestral de desempenho",
    summary: "Ciclo trimestral identificado no Guia de Bolso e relacionado ao documento de avaliação.",
    path: "Trimestral",
    source: "Guia de Bolso SSMA · p. 4",
  },
];

export const publishedDeadlines = [...agoraItems, ...cicloItems];

export function publishedDeadline(id: string) {
  return publishedDeadlines.find((item) => item.id === id);
}
