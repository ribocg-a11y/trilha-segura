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

export type SystemAudience = "contratada" | "interno" | "citado";

export type SupportSystem = {
  id: string;
  name: string;
  audience: SystemAudience;
  purpose: string;
  whenToUse: string;
  access: string;
  prerequisite: string;
  support: string;
  ifLate?: string;
  href?: string;
  hrefLabel?: string;
  source: string;
  tags: string[];
};

export const glossaryEntries: GlossaryEntry[] = [
  { acronym: "SSMA", term: "Segurança, Saúde e Meio Ambiente", area: "SSMA", definition: "Área e conjunto de práticas que cuidam das condições de segurança, saúde ocupacional e meio ambiente.", context: "Aparece em relatórios, evidências, indicadores e rotinas das empresas contratadas.", source: guideSource },
  { acronym: "PGR", term: "Programa de Gerenciamento de Riscos", area: "Saúde e segurança", definition: "Programa que organiza a identificação, avaliação e controle dos riscos ocupacionais.", context: "Consulte o PGR aplicável antes de iniciar ou alterar uma atividade.", source: guideSource },
  { acronym: "PCMSO", term: "Programa de Controle Médico de Saúde Ocupacional", area: "Saúde ocupacional", definition: "Programa que orienta o acompanhamento médico ocupacional dos trabalhadores.", context: "Relaciona-se a exames ocupacionais, ASO e aptidão para atividades.", source: guideSource },
  { acronym: "LTCAT", term: "Laudo Técnico das Condições Ambientais do Trabalho", area: "Saúde ocupacional", definition: "Laudo técnico que registra condições ambientais e exposição a agentes no trabalho.", context: "Pode ser exigido conforme o contrato, atividade e documentação aplicável.", source: guideSource },
  { acronym: "PAE", term: "Plano de Atendimento a Emergências", area: "Emergência", definition: "Plano que orienta o acionamento, a resposta e a evacuação em situações de emergência.", context: "Use junto dos canais oficiais da Unidade Vazante e dos procedimentos locais.", source: guideSource },
  { acronym: "ASO", term: "Atestado de Saúde Ocupacional", area: "Mobilização", definition: "Documento que registra a conclusão do exame ocupacional e a aptidão correspondente.", context: "Antes de avançar, confirme validade, escopo e autorização com o responsável.", source: guideSource },
  { acronym: "APR", term: "Análise Preliminar de Risco", area: "Execução", definition: "Documento que registra a análise preliminar de risco da atividade antes da execução.", context: "A leitura no App orienta e não aprova a atividade.", source: { title: "APR DD-VZ-HSM-SST-133-PT", page: "foto oficial", revision: "Padrão Nexa", status: "recebida", path: "/sources/apr-exemplo-a.jpg" } },
  { acronym: "CRM", term: "Critical Risk Management", area: "Riscos críticos", definition: "Gestão de riscos críticos: controles indispensáveis, regra de parada e verificação em camadas.", context: "O resumo do App abre pelos controles indispensáveis quando houver risco crítico.", source: { title: "Anexo 7 — Risco Crítico", page: "p. 1–2", revision: "Padrão Nexa", status: "recebida" } },
];

export const emergencyChannels: EmergencyChannel[] = [
  { label: "Emergência da Unidade Vazante", detail: "Contato oficial da unidade", internal: true },
  { label: "Brigada / ambulância interna", detail: "Atendimento no site", internal: true },
  { label: "Responsável da contratada", detail: "Líder ou gestor de plantão", internal: true },
  { label: "SAMU", detail: "Urgência médica", number: "192", internal: false },
  { label: "Corpo de Bombeiros", detail: "Incêndio e resgate", number: "193", internal: false },
  { label: "Polícia Militar", detail: "Emergência policial", number: "190", internal: false },
];

export const systemNeeds = [
  { id: "mobilizar", label: "Entrar ou trocar equipe", systemIds: ["rainbow"] },
  { id: "desvio", label: "Relatar desvio ou quase acidente", systemIds: ["fale-facil", "siclope"] },
  { id: "incidente", label: "Registrar incidente ou acidente", systemIds: ["siclope"] },
  { id: "relatorio", label: "Enviar relatório mensal", systemIds: ["sharepoint"] },
  { id: "esocial", label: "Manter obrigação legal", systemIds: ["esocial"] },
  { id: "acesso", label: "Pedir acesso a sistema", systemIds: ["siclope", "rainbow", "sharepoint"] },
  { id: "fadiga", label: "Programa de fadiga", systemIds: ["conexa", "prontidao", "telemetria"] },
] as const;

export const supportSystems: SupportSystem[] = [
  {
    id: "rainbow",
    name: "Rainbow",
    audience: "contratada",
    purpose: "Gerencia o recebimento e a validade dos documentos exigidos para entrada e permanência de trabalhadores e empresas na unidade, além do ponto eletrônico integrado.",
    whenToUse: "Na mobilização, em trocas de equipe e sempre que vencer ASO, treinamento ou laudo.",
    access: "O endereço de login do Rainbow não está impresso nos documentos do acervo. A contratada cadastra os documentos no sistema, quando aplicável, ou entrega ao gestor do contrato e à área de SSO.",
    prerequisite: "Documentos do Anexo 5 alinhados ao sistema de gestão de SSMA. Sem aprovação da área de SSO e Meio Ambiente, a empresa não acessa a unidade.",
    support: "Gestor do contrato e SSMA da unidade.",
    ifLate: "Bloqueio de acesso e risco de infração leve por atraso documental.",
    source: "PG-SUS-SUS-006-PT · p. 5 e 15 · MC-SUS-SSO-002-PT · p. 55 · Anexo 5 · Guia rápido Vazante · p. 4",
    tags: ["mobilização", "documentos", "ASO", "ponto eletrônico"],
  },
  {
    id: "siclope",
    name: "SICLOPE",
    audience: "contratada",
    purpose: "Sistema Integrado de Controle de Operações. Plataforma padrão da Nexa para Fale Fácil, ocorrências de SSMA, planos e ações, comportamento seguro, inspeções e auditorias.",
    whenToUse: "Para registrar Fale Fácil, lançar incidente em até 24 horas, acompanhar planos de ação e cumprir rotinas da Agenda do Líder.",
    access: "A empresa contratada deve solicitar acesso ou liberação na plataforma SICLOPE na unidade, no KOM ou com o SSMA. Endereço impresso no padrão: https://nexa.siclope.com.br",
    prerequisite: "Acesso ou liberação pedidos na unidade. No MC-002 aparece uma vez a grafia SIPLOPE; o nome correto é SICLOPE.",
    support: "SSMA da unidade e gestor do contrato.",
    ifLate: "Incidente sem registro em 24 horas e omissão de comunicação são tratados como infração muito grave no Guia de Bolso.",
    href: "https://nexa.siclope.com.br",
    hrefLabel: "Abrir SICLOPE",
    source: "PG-SUS-SSO-017-PT · p. 4 · MC-SUS-SSO-002-PT · p. 11 e 21 · PGU-VZ-HSM-SST-027-PT · p. 9 · Guia de Bolso SSMA · p. 3",
    tags: ["incidente", "Fale Fácil", "Agenda do Líder", "24 horas"],
  },
  {
    id: "fale-facil",
    name: "Fale Fácil",
    audience: "contratada",
    purpose: "Canal para comunicar desvios, condições inseguras, quase acidentes e apoiar o Direito de Recusa. A plataforma padrão da Nexa para registrar e gerenciar o Fale Fácil é o SICLOPE.",
    whenToUse: "De forma contínua, desde a integração. Todo colaborador mobilizado precisa conhecer e saber usar o Fale Fácil.",
    access: "O registro oficial é feito no SICLOPE. O QR do canal Fale Fácil no Guia rápido de Vazante ainda está reservado, sem link publicado.",
    prerequisite: "Integração de SSMA e acesso ao SICLOPE quando o registro for feito na plataforma.",
    support: "SSMA da unidade. Relatar mostra maturidade; esconder gera risco grave.",
    source: "MC-SUS-SSO-002-PT · p. 21 e 68 · Guia rápido Vazante · p. 4 · Guia de Bolso SSMA · p. 3",
    tags: ["desvio", "quase acidente", "Direito de Recusa"],
  },
  {
    id: "sharepoint",
    name: "SharePoint / Plataforma Local",
    audience: "contratada",
    purpose: "Espaço da unidade para a contratada disponibilizar o relatório mensal de SSMA e as evidências, e para consultar padrões e formulários atualizados.",
    whenToUse: "Todo mês, até o 5º dia útil, no prazo definido pelo gestor do contrato e pelo SSMA.",
    access: "A unidade deve ter uma plataforma, sistema ou SharePoint. O link da pasta de Vazante ainda não está publicado no acervo do App.",
    prerequisite: "Relatório mensal com, no mínimo, acidentes e HPIs, HHT, Agenda do Líder, infrações, CIPA/CIPAMIN e planos de ação.",
    support: "Gestor do contrato e áreas de SSO e Meio Ambiente.",
    ifLate: "Atraso de relatório ou indicador é infração leve e impacta a nota mensal.",
    source: "MC-SUS-SSO-002-PT · p. 71 · PG-SUS-SUS-006-PT · p. 22 · Guia de Bolso SSMA · p. 4 · Guia rápido Vazante · p. 4 e 6",
    tags: ["relatório mensal", "5º dia útil", "evidências"],
  },
  {
    id: "esocial",
    name: "eSocial",
    audience: "contratada",
    purpose: "Sistema federal de escrituração digital das obrigações fiscais, previdenciárias e trabalhistas, incluindo eventos de Saúde e Segurança do Trabalho.",
    whenToUse: "De forma contínua. A Nexa pode exigir evidência objetiva de que o eSocial da contratada está atualizado.",
    access: "O envio é responsabilidade da própria contratada. O acervo não publica um endereço específico da unidade para esse sistema.",
    prerequisite: "Eventos de SST em conformidade com as diretrizes de SSMA da Nexa.",
    support: "A própria contratada mantém o envio. A conferência pode ocorrer nas auditorias da Nexa.",
    source: "PG-SUS-SUS-006-PT · p. 17 · MC-SUS-SSO-002-PT · p. 66 · Guia rápido Vazante · p. 4",
    tags: ["obrigação legal", "SST", "auditoria"],
  },
  {
    id: "apollus",
    name: "Apollus",
    audience: "interno",
    purpose: "Plataforma oficial e única da Nexa para saúde e higiene ocupacional: monitoramentos, exames, indicadores, doenças e afastamentos.",
    whenToUse: "Uso interno da Nexa. A contratada não opera o Apollus.",
    access: "As empresas contratadas não têm acesso direto ao Apollus. Devem manter sistema próprio de saúde e higiene ocupacional, auditável pela Nexa. Endereço impresso no padrão, para o ambiente Nexa: https://empresa.apollusehs.com.br/apollus/login.html?uri=/apollus/index.html",
    prerequisite: "Não se aplica à contratada como usuária. Os dados de ASO e exames seguem no Rainbow e nos documentos da empresa.",
    support: "Saúde Ocupacional da unidade, para dúvida de ASO, PCMSO e restrição médica.",
    source: "MC-SUS-SSO-002-PT · p. 17 e 18 · PG-SUS-SSO-017-PT · p. 4 · Guia rápido Vazante · p. 4",
    tags: ["saúde ocupacional", "uso interno"],
  },
  {
    id: "sap-hcm",
    name: "SAP HCM",
    audience: "interno",
    purpose: "Sistema interno de RH e folha de pagamento da Nexa. Integra afastamentos do Apollus com o ponto eletrônico do Rainbow.",
    whenToUse: "Uso interno da Nexa.",
    access: "A contratada não precisa operar o SAP HCM. Deve manter os dados no Rainbow sempre corretos.",
    prerequisite: "Cadastro e ponto da equipe atualizados no Rainbow.",
    support: "Gestor do contrato, se houver divergência de ponto ou afastamento.",
    source: "MC-SUS-SSO-002-PT · p. 85 · Guia rápido Vazante · p. 4",
    tags: ["folha", "uso interno"],
  },
  {
    id: "inspection-now",
    name: "Inspection Now",
    audience: "citado",
    purpose: "Aplicativo citado como alternativa ao módulo Inspeções e Auditorias do SICLOPE no registro de ferramentas da Agenda do Líder.",
    whenToUse: "Quando a unidade orientar o registro de verificação de controle crítico, VRC ou VPRC por esse aplicativo.",
    access: "O padrão não publica o endereço do Inspection Now. O caminho de registro continua sendo o SICLOPE ou o app, conforme a unidade.",
    prerequisite: "Público da Agenda do Líder e orientação da unidade.",
    support: "SSMA da unidade.",
    source: "PD-SUS-SSO-027-PT · p. 5 e 6",
    tags: ["Agenda do Líder", "inspeção"],
  },
  {
    id: "power-bi",
    name: "Power BI · BI Agenda Líder",
    audience: "interno",
    purpose: "Painel que consolida as ferramentas registradas no SICLOPE e a base de público elegível de cada unidade.",
    whenToUse: "Acompanhamento de indicadores da Agenda do Líder. Também há dashboards pela conexão do SICLOPE ao Power BI via Databricks.",
    access: "Uso de acompanhamento da Nexa. O acervo não publica login da contratada nesse painel.",
    prerequisite: "Registros feitos no SICLOPE e base de público elegível atualizada pela unidade.",
    support: "SSMA da unidade e Performance & BI.",
    source: "PD-SUS-SSO-027-PT · p. 7 e 11",
    tags: ["indicadores", "Agenda do Líder"],
  },
  {
    id: "conexa",
    name: "CONEXA",
    audience: "citado",
    purpose: "Plataforma de treinamento do Sistema de Prontidão, no Programa de Gestão de Fadiga de Vazante.",
    whenToUse: "Treinamento obrigatório para empregados próprios e contratadas do público elegível.",
    access: "O padrão não publica o endereço da CONEXA. O cadastro nos sistemas de fadiga é feito pela Central de Monitoramento depois que a empresa informa os dados do colaborador.",
    prerequisite: "Público elegível do Sistema de Prontidão. Implantação prevista até outubro de 2026, com etapas trimestrais.",
    support: "Central de Monitoramento e Time de Saúde da unidade.",
    source: "PGU-VZ-HSM-SST-034-PT · p. 24 e 50",
    tags: ["fadiga", "treinamento"],
  },
  {
    id: "prontidao",
    name: "Sistema de Prontidão",
    audience: "citado",
    purpose: "Sistema do programa de fadiga para teste de prontidão no início do turno e acompanhamento de alterações.",
    whenToUse: "No início de cada turno, para o público elegível, próprios e contratadas.",
    access: "A Central de Monitoramento cadastra o colaborador e informa matrícula e acessos. A empresa parceira envia os dados desde a admissão.",
    prerequisite: "Treinamento na CONEXA e na plataforma do Sistema de Prontidão.",
    support: "Central de Monitoramento, gestor imediato e ambulatório.",
    source: "PGU-VZ-HSM-SST-034-PT · p. 7, 24 e 50",
    tags: ["fadiga", "prontidão"],
  },
  {
    id: "telemetria",
    name: "Sistema de telemetria",
    audience: "citado",
    purpose: "Sistema homologado de telemetria para veículos e equipamentos móveis, próprios e de contratadas, no monitoramento de fadiga e outros alertas.",
    whenToUse: "Na operação de veículos e equipamentos do público do programa, depois da etapa de implantação.",
    access: "O padrão não nomeia o fornecedor nem o endereço. Cadastro e bloqueio ficam com a Central de Monitoramento.",
    prerequisite: "Equipamento integrado e colaborador cadastrado no programa de fadiga.",
    support: "Central de Monitoramento da unidade.",
    source: "PGU-VZ-HSM-SST-034-PT · p. 10, 13 e 50",
    tags: ["fadiga", "veículos"],
  },
  {
    id: "coupa",
    name: "COUPA",
    audience: "citado",
    purpose: "Portal de compras da Nexa. O Anexo 3 pede o número do contrato ou pedido COUPA na avaliação mensal.",
    whenToUse: "Quando a contratada precisar identificar o contrato ou o pedido na avaliação de SSMA, ou tratar tema de suprimentos.",
    access: "O acervo de SSMA não publica o login da contratada no COUPA.",
    prerequisite: "Contrato ou pedido formalizado com Suprimentos.",
    support: "Suprimentos e gestor do contrato.",
    source: "PG-SUP-SUP-001-PT · p. 1 · Anexo 3",
    tags: ["contrato", "suprimentos"],
  },
  {
    id: "ezproc",
    name: "EZPROC",
    audience: "citado",
    purpose: "Portal de adesão de fornecedores ao Coupa, para participação nos processos de cotação da Nexa e do Grupo Votorantim.",
    whenToUse: "Na etapa de fornecimento e cotação, antes ou fora da rotina diária de SSMA em campo.",
    access: "O padrão de suprimentos cita o portal. O endereço não está no acervo de SSMA do App.",
    prerequisite: "Cadastro de fornecedor, quando a empresa estiver em processo de cotação.",
    support: "Suprimentos.",
    source: "PG-SUP-SUP-001-PT · p. 1",
    tags: ["fornecedor", "cotação"],
  },
  {
    id: "linkana",
    name: "LINKANA",
    audience: "citado",
    purpose: "Software de gestão de fornecedores que automatiza homologação, compliance e análise de riscos ESG.",
    whenToUse: "Na homologação e no acompanhamento cadastral do fornecedor.",
    access: "O padrão de suprimentos cita o software. O endereço não está no acervo de SSMA do App.",
    prerequisite: "Processo de homologação conduzido com Suprimentos.",
    support: "Suprimentos.",
    source: "PG-SUP-SUP-001-PT · p. 1",
    tags: ["homologação", "fornecedor"],
  },
];

export const libraryThemes = [
  { id: "seguranca", title: "Segurança", detail: "Riscos críticos, APR, prazos e parada da atividade.", href: "/prazos" },
  { id: "pessoas", title: "Pessoas", detail: "ASO, mobilização e competência.", href: "/documentos" },
  { id: "meio-ambiente", title: "Meio ambiente", detail: "Rotinas de SSMA do padrão oficial da Nexa.", href: "/documentos/guia-bolso" },
  { id: "qualidade", title: "Qualidade", detail: "Avaliação de desempenho e evidências do ciclo.", href: "/documentos/pg-006" },
  { id: "mobilizacao", title: "Mobilização", detail: "Entrada da contratada e documentos de acesso.", href: "/documentos/pg-006" },
  { id: "operacao", title: "Operação", detail: "Calendário, checklists e acompanhamento de campo.", href: "/calendario" },
];
