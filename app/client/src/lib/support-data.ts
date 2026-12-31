import { glossaryEntries, type GlossaryEntry } from "@/lib/glossary-data";

export { glossaryEntries, type GlossaryEntry };

export type EmergencyChannel = {
  label: string;
  detail: string;
  number?: string;
  href?: string;
  copyValue?: string;
  radio?: boolean;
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

export const emergencyChannels: EmergencyChannel[] = [
  { label: "Ramal 9191", detail: "Telefone fixo interno", number: "9191", href: "tel:9191", copyValue: "9191" },
  { label: "Portaria", detail: "Fixo interno e externo", number: "(34) 3813-9191", href: "tel:+553438139191", copyValue: "3438139191" },
  { label: "Rádio Canal 02", detail: "Faixa 2 · repetir EMERGÊNCIA 3 vezes", number: "Canal 02", copyValue: "Canal 02", radio: true },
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
    access: "Há três formas oficiais de registro: computador em https://nexa.siclope.com.br com login e senha; celular no App Deviations com login e senha; ou leitura do QR Code da unidade, que abre o Web App Fale Fácil sem login SICLOPE.",
    prerequisite: "Integração de SSMA. Em caso de dúvida no preenchimento, peça ajuda ao líder imediato.",
    support: "Líder imediato, facilitador de Fale Fácil e SSMA da unidade.",
    href: "https://nexa.siclope.com.br",
    hrefLabel: "Abrir SICLOPE",
    source: "PG-SUS-SSO-114-PT · p. 4 a 6 · MC-SUS-SSO-002-PT · p. 21 e 68 · Guia de Bolso SSMA · p. 3",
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

export type LibraryLink = {
  href: string;
  title: string;
  detail: string;
  code?: string;
};

export type LibraryTheme = {
  id: string;
  title: string;
  detail: string;
  intro: string;
  gap?: string;
  screens: LibraryLink[];
  documents: LibraryLink[];
};

export const libraryThemes: LibraryTheme[] = [
  {
    id: "seguranca",
    title: "Segurança",
    detail: "Regras de Ouro, direito de recusa, APR e riscos críticos.",
    intro: "Telas e documentos oficiais para regra, recusa, análise de risco e verificação de campo.",
    screens: [
      { href: "/regras-de-ouro", title: "Regras de Ouro", detail: "As 12 regras do turno, conforme PG-SUS-SSO-053-PT." },
      { href: "/direito-de-recusa", title: "Direito de recusa", detail: "Quando parar e registrar, conforme PG-SUS-SSO-114-PT." },
      { href: "/checklists", title: "Checklists", detail: "Controles indispensáveis por risco crítico." },
    ],
    documents: [
      { href: "/documentos/src-pg-sus-sso-053", title: "Regras de Ouro", detail: "Diretrizes e critérios para aplicação das Regras de Ouro.", code: "PG-SUS-SSO-053-PT" },
      { href: "/documentos/src-pg-sus-sso-114", title: "Fale Fácil e Direito de Recusa", detail: "Registro e tratamento de condições perigosas, quase acidentes e direito de recusa.", code: "PG-SUS-SSO-114-PT" },
      { href: "/documentos/apr-133", title: "APR — Análise Preliminar de Risco", detail: "Registrar a análise preliminar de risco da atividade antes da execução.", code: "DD-VZ-HSM-SST-133-PT" },
      { href: "/documentos/anexo-7", title: "Requisitos por risco crítico", detail: "Tabela de treinamentos, exames e EPIs por risco crítico.", code: "ANEXO-7" },
    ],
  },
  {
    id: "pessoas",
    title: "Pessoas",
    detail: "Fadiga, prontidão e aptidão para o turno.",
    intro: "Conteúdo oficial de fadiga, prontidão e aptidão. O ASO entra na mobilização e na validade da função.",
    screens: [
      { href: "/fadiga", title: "Fadiga e prontidão", detail: "Processo do turno, Prontos, telemetria e alerta." },
    ],
    documents: [
      { href: "/documentos/src-pgu-vz-hsm-sst-034", title: "Programa Gestão de Fadiga", detail: "Gestão de fadiga na condução e operação de equipamentos em Vazante.", code: "PGU-VZ-HSM-SST-034-PT" },
      { href: "/documentos/src-pg-sus-sso-128", title: "Gestão de Fadiga e Sonolência", detail: "Diretriz corporativa de gestão de risco de fadiga.", code: "PG-SUS-SSO-128-PT" },
      { href: "/documentos/src-anexo-iii-prontidao", title: "Termo de Aptidão Funcional — Autodeclaração", detail: "Autodeclaração de aptidão no sistema PRONTOS.", code: "ANEXO-III-PRONTIDAO" },
      { href: "/documentos/src-anexo-iv-prontos", title: "Questionário de Avaliação — Triagem — Prontos", detail: "Triagem de prontidão do colaborador no turno.", code: "ANEXO-IV-PRONTOS" },
      { href: "/documentos/src-pg-sus-sso-159", title: "Controle de Álcool e Drogas em Funções Críticas", detail: "Padrão corporativo de controle de álcool e drogas em funções críticas.", code: "PG-SUS-SSO-159-PT" },
    ],
  },
  {
    id: "meio-ambiente",
    title: "Meio ambiente",
    detail: "SSMA, emergência ambiental, resíduos e desempenho. Sem procedimento exclusivo no acervo.",
    intro: "O acervo publicado no App não tem um procedimento exclusivo de meio ambiente. Abaixo estão os padrões oficiais da Nexa que tratam o tema dentro de SSMA, emergência, resíduos e avaliação.",
    gap: "Não há, neste acervo, um arquivo só de meio ambiente para abrir no lugar desses padrões.",
    screens: [
      { href: "/emergencia", title: "Emergência Vazante", detail: "Canais oficiais de acionamento da unidade." },
    ],
    documents: [
      { href: "/documentos/src-mc-sus-sso-002", title: "Manual de SSMA para contratadas", detail: "Manual operacional de SSMA para empresas contratadas, incluindo segurança, saúde e meio ambiente.", code: "MC-SUS-SSO-002-PT" },
      { href: "/documentos/src-pg-sus-sus-006", title: "Gestão de SSMA para empresas contratadas", detail: "O padrão atribui à área de SSO e Meio Ambiente da unidade a avaliação de escopo, qualificação e requisitos de SSMA.", code: "PG-SUS-SUS-006-PT" },
      { href: "/documentos/src-mu-vz-hsm-sst-001", title: "Plano de Atendimento a Emergências — Vazante", detail: "PAE da unidade, com Brigada de Emergência Ambiental para emergências ambientais.", code: "MU-VZ-HSM-SST-001-PT" },
      { href: "/documentos/src-pgu-vz-hsm-sst-033", title: "Avaliação de desempenho local", detail: "A avaliação local pontua eventos ambientais, geração de resíduos e inspeção com o ponto focal de Meio Ambiente.", code: "PGU-VZ-HSM-SST-033-PT" },
      { href: "/documentos/src-guia-rapido-vazante", title: "Trilha de Segurança Contratada Nexa Vazante", detail: "O guia rápido cita PGRS, licença da destinadora e avaliação pela equipe de Meio Ambiente quando aplicável.", code: "GUIA-RAPIDO-VAZANTE" },
      { href: "/documentos/src-anexo-3", title: "Avaliação de desempenho", detail: "Os indicadores incluem quase acidentes e acidentes pessoais, ambientais ou patrimoniais.", code: "ANEXO-3" },
    ],
  },
  {
    id: "qualidade",
    title: "Qualidade",
    detail: "Avaliação de desempenho, indicadores e evidências do ciclo.",
    intro: "Documentos oficiais de avaliação de desempenho, indicadores, infrações e verificação de campo.",
    screens: [],
    documents: [
      { href: "/documentos/src-pgu-vz-hsm-sst-033", title: "Avaliação de desempenho local", detail: "Avaliação de desempenho na unidade.", code: "PGU-VZ-HSM-SST-033-PT" },
      { href: "/documentos/src-anexo-3", title: "Avaliação de desempenho", detail: "Lista e critérios de avaliação de desempenho.", code: "ANEXO-3" },
      { href: "/documentos/src-pg-sus-sso-017", title: "Indicadores de SSMA", detail: "Indicadores oficiais de SSMA.", code: "PG-SUS-SSO-017-PT" },
      { href: "/documentos/src-anexo-6", title: "Verificação dos requisitos de SSMA", detail: "Verificação de campo.", code: "ANEXO-6" },
      { href: "/documentos/src-anexo-4", title: "Matriz de infrações", detail: "Matriz de infrações.", code: "ANEXO-4" },
    ],
  },
  {
    id: "mobilizacao",
    title: "Mobilização",
    detail: "Entrada da contratada, documentos e requisitos de acesso.",
    intro: "Padrões oficiais para seleção, documentos de entrada e gerenciamento da contratada em Vazante.",
    screens: [
      { href: "/mobilizacao", title: "Mobilização do administrativo", detail: "Fluxo de empresa, pessoa, documento, validade e situação. Enquanto a lista oficial não entra, os dados são de teste." },
      { href: "/sistemas", title: "Sistemas e acessos", detail: "Rainbow e demais sistemas citados no padrão, com o caminho de acesso publicado." },
    ],
    documents: [
      { href: "/documentos/pg-006", title: "Gestão de SSMA para empresas contratadas", detail: "Ciclo de vida da contratada: seleção, mobilização, execução e desmobilização.", code: "PG-SUS-SUS-006-PT" },
      { href: "/documentos/src-anexo-5", title: "Relação de documentos", detail: "Relação de documentos de mobilização.", code: "ANEXO-5" },
      { href: "/documentos/src-anexo-2", title: "Requisitos de qualificação", detail: "Lista de requisitos de qualificação.", code: "ANEXO-2" },
      { href: "/documentos/src-pgu-vz-hsm-sst-024", title: "Gerenciamento de contratadas em Vazante", detail: "Regra local de gerenciamento de contratadas.", code: "PGU-VZ-HSM-SST-024-PT" },
      { href: "/documentos/src-guia-rapido-vazante", title: "Trilha de Segurança Contratada Nexa Vazante", detail: "Guia rápido da unidade, com documentos e laudos por tempo de contrato.", code: "GUIA-RAPIDO-VAZANTE" },
    ],
  },
  {
    id: "operacao",
    title: "Operação",
    detail: "Circulação, equipamentos móveis e pessoas em campo.",
    intro: "Padrões oficiais de circulação e de equipamentos móveis na unidade e na Nexa.",
    screens: [],
    documents: [
      { href: "/documentos/src-pgu-vz-hsm-sst-002", title: "Plano de Circulação", detail: "Circulação de pessoas, veículos e equipamentos móveis em Vazante.", code: "PGU-VZ-HSM-SST-002-PT" },
      { href: "/documentos/src-pg-sus-sso-093", title: "Protocolo de Risco de Equipamentos Móveis", detail: "Requisitos mínimos para operação e circulação de equipamentos móveis e pessoas.", code: "PG-SUS-SSO-093-PT" },
    ],
  },
];

export function findLibraryTheme(id: string | undefined) {
  return libraryThemes.find((theme) => theme.id === id) ?? null;
}
