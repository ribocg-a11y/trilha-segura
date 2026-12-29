import { guideSource, type SourceRef } from "@/lib/pilot-data";

export type GlossaryEntry = {
  acronym: string;
  term: string;
  area: string;
  definition: string;
  context: string;
  source: SourceRef;
};

export type EmergencyChannel = {
  label: string;
  detail: string;
  number?: string;
  internal: boolean;
};

export type SupportSystem = {
  id: string;
  name: string;
  purpose: string;
  access: string;
  status: "pendente" | "recebida";
  source: string;
};

export const glossaryEntries: GlossaryEntry[] = [
  { acronym: "SSMA", term: "Segurança, Saúde e Meio Ambiente", area: "SSMA", definition: "Área e conjunto de práticas que cuidam das condições de segurança, saúde ocupacional e meio ambiente.", context: "Aparece em relatórios, evidências, indicadores e rotinas das empresas contratadas.", source: guideSource },
  { acronym: "PGR", term: "Programa de Gerenciamento de Riscos", area: "Saúde e segurança", definition: "Programa que organiza a identificação, avaliação e controle dos riscos ocupacionais.", context: "Consulte o PGR aplicável antes de iniciar ou alterar uma atividade.", source: guideSource },
  { acronym: "PCMSO", term: "Programa de Controle Médico de Saúde Ocupacional", area: "Saúde ocupacional", definition: "Programa que orienta o acompanhamento médico ocupacional dos trabalhadores.", context: "Relaciona-se a exames ocupacionais, ASO e aptidão para atividades.", source: guideSource },
  { acronym: "LTCAT", term: "Laudo Técnico das Condições Ambientais do Trabalho", area: "Saúde ocupacional", definition: "Laudo técnico que registra condições ambientais e exposição a agentes no trabalho.", context: "Pode ser exigido conforme o contrato, atividade e documentação aplicável.", source: guideSource },
  { acronym: "PAE", term: "Plano de Atendimento a Emergências", area: "Emergência", definition: "Plano que orienta o acionamento, a resposta e a evacuação em situações de emergência.", context: "Use junto dos canais oficiais da Unidade Vazante e dos procedimentos locais.", source: guideSource },
  { acronym: "ASO", term: "Atestado de Saúde Ocupacional", area: "Mobilização", definition: "Documento que registra a conclusão do exame ocupacional e a aptidão correspondente.", context: "Antes de avançar, confirme validade, escopo e autorização com o responsável.", source: guideSource },
  { acronym: "APR", term: "Análise Preliminar de Risco", area: "Execução", definition: "Documento que registra a análise preliminar de risco da atividade antes da execução.", context: "A leitura no App orienta e não aprova a atividade.", source: { title: "APR DD-VZ-HSM-SST-133-PT", page: "foto recebida", revision: "Revisão a confirmar", status: "pendente", path: "/sources/apr-exemplo-a.jpg" } },
  { acronym: "CRM", term: "Critical Risk Management", area: "Riscos críticos", definition: "Gestão de riscos críticos: controles indispensáveis, regra de parada e verificação em camadas.", context: "O resumo do App abre pelos controles indispensáveis quando houver risco crítico.", source: { title: "Fonte CRM oficial da Unidade Vazante", page: "a confirmar", revision: "Ainda não confirmada pela unidade", status: "pendente" } },
];

export const emergencyChannels: EmergencyChannel[] = [
  { label: "Emergência da Unidade Vazante", detail: "Contato oficial da unidade", internal: true },
  { label: "Brigada / ambulância interna", detail: "Atendimento no site", internal: true },
  { label: "Responsável da contratada", detail: "Líder ou gestor de plantão", internal: true },
  { label: "SAMU", detail: "Urgência médica", number: "192", internal: false },
  { label: "Corpo de Bombeiros", detail: "Incêndio e resgate", number: "193", internal: false },
  { label: "Polícia Militar", detail: "Emergência policial", number: "190", internal: false },
];

export const supportSystems: SupportSystem[] = [
  {
    id: "siclope",
    name: "SICLOPE",
    purpose: "Sistema citado no material de contratadas. Um arquivo recebido grafa SIPLOPE; o nome a confirmar é SICLOPE.",
    access: "Endereço, perfil e pedido de acesso ainda precisam ser confirmados pela unidade.",
    status: "pendente",
    source: "MC-SUS-SSO-002-PT · conflito de grafia registrado",
  },
  {
    id: "canal-ssma",
    name: "Canal de envio de SSMA",
    purpose: "Receber relatório mensal, evidências e comunicações do ciclo da contratada.",
    access: "O canal oficial de envio ainda não foi vinculado ao App.",
    status: "pendente",
    source: "Guia de Bolso SSMA · p. 4",
  },
];

export const libraryThemes = [
  { id: "seguranca", title: "Segurança", detail: "Riscos críticos, APR, prazos e parada da atividade.", href: "/prazos" },
  { id: "pessoas", title: "Pessoas", detail: "ASO, mobilização e competência, com validação pendente.", href: "/documentos" },
  { id: "meio-ambiente", title: "Meio ambiente", detail: "Rotinas de SSMA citadas no material recebido.", href: "/documentos/guia-bolso" },
  { id: "qualidade", title: "Qualidade", detail: "Avaliação de desempenho e evidências do ciclo.", href: "/documentos/pg-006" },
  { id: "mobilizacao", title: "Mobilização", detail: "Entrada da contratada e documentos de acesso.", href: "/documentos/pg-006" },
  { id: "operacao", title: "Operação", detail: "Calendário, checklists e acompanhamento de campo.", href: "/calendario" },
];
