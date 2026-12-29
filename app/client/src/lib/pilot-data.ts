export type SourceStatus = "recebida" | "piloto" | "pendente";

export type SourceRef = {
  title: string;
  page: string;
  revision: string;
  status: SourceStatus;
  path?: string;
};

export const guideSource: SourceRef = {
  title: "Trilha Segura da Contratada — Guia de Bolso SSMA",
  page: "p. 4",
  revision: "PDF recebido · revisão a confirmar",
  status: "recebida",
  path: "/sources/guia-de-bolso-ssma.pdf",
};

export const anexo7Source: SourceRef = {
  title: "Anexo 7 — Requisitos por risco crítico",
  page: "p. 1–2",
  revision: "Área/Versão SSMA / 01 · vigência a confirmar",
  status: "recebida",
};

export const aprSource: SourceRef = {
  title: "APR DD-VZ-HSM-SST-133-PT",
  page: "frente e verso · foto A",
  revision: "Revisão a confirmar · foto B tem lista ligeiramente diferente",
  status: "pendente",
  path: "/sources/apr-exemplo-a.jpg",
};

export const crmPendingSource: SourceRef = {
  title: "Fonte CRM oficial da Unidade Vazante",
  page: "a confirmar",
  revision: "Ainda não confirmada pela unidade",
  status: "pendente",
};

export type CriticalActivity = {
  id: string;
  name: string;
  aliases: string[];
  source: SourceRef;
  crmReady: boolean;
  severeEvent: string;
  indispensableControls: string[];
  inspectionStart: string[];
  documents: string[];
  protections: string[];
  people: string[];
  evidence: string[];
  stopRule: string;
};

export const STOP_RULE =
  "Se uma barreira crítica não estiver presente, compatível, compreendida ou demonstrável, a atividade não deve ser tratada como controlada. A lacuna deve ser registrada e encaminhada ao responsável definido.";

export const VERIFICATION_LAYERS = [
  { id: "gerente", title: "Gerentes gerais e gerentes", focus: "Visão sistêmica e de recursos." },
  { id: "supervisor", title: "Supervisores e coordenadores", focus: "Condições antes e durante a execução." },
  { id: "executante", title: "Operadores, executantes e mantenedores", focus: "Checagem direta antes de iniciar a tarefa." },
] as const;

export const criticalActivities: CriticalActivity[] = [
  {
    id: "altura",
    name: "Trabalho em altura",
    aliases: ["altura", "nr 35", "nr35", "andaime", "pta", "pemt"],
    source: crmPendingSource,
    crmReady: false,
    severeEvent: "Queda de pessoa ou de objeto, com potencial de fatalidade.",
    indispensableControls: [
      "Proteção contra queda",
      "Acesso e posicionamento",
      "Proteção coletiva",
      "Sistema contra quedas",
      "Ancoragem",
      "Compatibilidade dos equipamentos",
      "Controle de queda de objetos",
      "Plano de resgate",
      "Condição real encontrada no campo",
    ],
    inspectionStart: [
      "Confirmar se a atividade é trabalho em altura e se a APR correspondente está disponível.",
      "Olhar primeiro as barreiras de queda, antes de documentos ou EPI.",
      "Comparar o que está no campo com o que a fonte oficial exigir, quando ela for confirmada.",
    ],
    documents: [
      "APR da atividade, com revisão a confirmar.",
      "Anexo 7 cita treinamento NR 35 e protocolo de risco crítico de trabalho em altura.",
    ],
    protections: [
      "Anexo 7 lista capacete com jugular, óculos, protetor auricular e cinto tipo paraquedista com talabarte duplo e absorvedor, além de trava-quedas.",
      "Luvas, máscara e botina aparecem como definidos pela unidade. Não tratar essa lista como publicação vigente.",
    ],
    people: [
      "Anexo 7 exige treinamento no protocolo de risco crítico e NR 35.",
      "Competência específica de andaime e PTA/PEMT aparece no mesmo anexo, quando aplicável.",
    ],
    evidence: [
      "Registro da verificação das barreiras.",
      "Evidência de treinamento e autorização, quando a unidade confirmar o fluxo.",
    ],
    stopRule: STOP_RULE,
  },
  {
    id: "confinado",
    name: "Espaço confinado",
    aliases: ["confinado", "nr 33", "nr33", "espaço confinado", "espaco confinado"],
    source: crmPendingSource,
    crmReady: false,
    severeEvent: "O evento grave e as barreiras deste risco ainda dependem da fonte CRM oficial da unidade.",
    indispensableControls: [],
    inspectionStart: [
      "Confirmar se a atividade é entrada em espaço confinado.",
      "A lista de controles indispensáveis desta atividade ainda depende da fonte CRM oficial da unidade.",
    ],
    documents: [
      "Anexo 7 cita PET — Permissão de Entrada e Trabalho.",
      "APR da atividade, com revisão a confirmar.",
    ],
    protections: [
      "Anexo 7 lista capacete com jugular, óculos, protetor auricular e EPIs adequados aos riscos da PET.",
      "Luvas, proteção de corpo, máscara e botina aparecem como definidos pela unidade.",
    ],
    people: [
      "Anexo 7 cita NR 33: entrante/vigia 16 horas e supervisor de entrada 40 horas, com reciclagem.",
    ],
    evidence: [
      "Permissão de entrada, quando o fluxo oficial for confirmado.",
      "Registro da lacuna se a barreira não puder ser demonstrada.",
    ],
    stopRule: STOP_RULE,
  },
  pendingActivity("cargas", "Cargas suspensas", ["carga suspensa", "içamento", "icamento", "guincho"]),
  pendingActivity("energias", "Liberação de energias", ["energia", "bloqueio", "loto", "liberação de energias"]),
  pendingActivity("moveis", "Equipamentos móveis", ["equipamento móvel", "equipamentos moveis"]),
  pendingActivity("veiculos", "Veículos automotores", ["veículo", "veiculo", "direção"]),
  pendingActivity("explosivos", "Explosivos", ["explosivo", "detonação"]),
  pendingActivity("eletricidade", "Eletricidade", ["elétrico", "eletrico", "eletricidade"]),
  pendingActivity("quimicos", "Produtos químicos perigosos", ["químico", "quimico", "produto perigoso"]),
  pendingActivity("pressurizados", "Sistemas pressurizados", ["pressurizado", "pressão"]),
  pendingActivity("macico", "Instabilidade de maciço rochoso", ["maciço", "macico", "rocha"]),
  pendingActivity("avalanche", "Avalanche e inundação subterrânea", ["avalanche", "inundação", "inundacao"]),
  pendingActivity("explosao-sub", "Explosão e incêndio subterrâneo", ["explosão subterrânea", "incêndio subterrâneo"]),
  pendingActivity("gaseificacao", "Gaseificação subterrânea", ["gaseificação", "gaseificacao", "gás subterrâneo"]),
];

function pendingActivity(id: string, name: string, aliases: string[]): CriticalActivity {
  return {
    id,
    name,
    aliases,
    source: aprSource,
    crmReady: false,
    severeEvent: "O evento grave e as barreiras deste risco ainda dependem da fonte CRM oficial da unidade.",
    indispensableControls: [],
    inspectionStart: [
      "Confirmar se a atividade fiscalizada corresponde a este risco crítico da APR recebida.",
      "A lista de controles indispensáveis ainda depende da fonte CRM oficial da unidade.",
    ],
    documents: [
      "APR da atividade, com revisão a confirmar.",
      "Anexo 7 recebido contém requisitos de treinamento, exames e EPI por risco crítico. A publicação vigente ainda depende de validação.",
    ],
    protections: [
      "Não há lista de EPI publicada neste App para esta atividade. Consulte o Anexo 7 recebido e a unidade antes de tratar qualquer item como vigente.",
    ],
    people: [
      "Competência e autorização devem ser confirmadas na fonte oficial da unidade.",
    ],
    evidence: [
      "Registrar a lacuna se a barreira crítica não puder ser demonstrada.",
    ],
    stopRule: STOP_RULE,
  };
}

export const aprCriticalRisksPhotoA = [
  "Trabalho em altura",
  "Espaços confinados",
  "Cargas suspensas",
  "Liberação de energias",
  "Equipamentos móveis",
  "Veículos automotores",
  "Explosivos",
  "Eletricidade",
  "Produtos químicos perigosos",
  "Sistemas pressurizados",
  "Instabilidade de maciço rochoso",
  "Avalanche e inundação subterrânea",
  "Explosão e incêndio subterrâneo",
  "Gaseificação subterrânea",
];

export type OfficialDocument = {
  id: string;
  code: string;
  title: string;
  revision: string;
  status: SourceStatus;
  path?: string;
  purpose: string;
  howToUse: string;
  changed?: string;
};

export const officialDocuments: OfficialDocument[] = [
  {
    id: "apr-133",
    code: "DD-VZ-HSM-SST-133-PT",
    title: "APR — Análise Preliminar de Risco",
    revision: "a confirmar",
    status: "pendente",
    path: "/sources/apr-exemplo-a.jpg",
    purpose: "Registrar a análise preliminar de risco da atividade antes da execução.",
    howToUse: "Use para entender o documento. A leitura não aprova a atividade e não substitui a APR vigente.",
    changed: "Há duas fotos recebidas com listas de riscos críticos ligeiramente diferentes. A revisão vigente ainda precisa ser confirmada.",
  },
  {
    id: "guia-bolso",
    code: "GUIA-BOLSO-SSMA",
    title: "Guia de Bolso SSMA",
    revision: "a confirmar",
    status: "recebida",
    path: "/sources/guia-de-bolso-ssma.pdf",
    purpose: "Resumo de rotinas, prazos e canais para contratadas.",
    howToUse: "Consulte como material recebido. Não substitui o procedimento oficial.",
  },
  {
    id: "pg-006",
    code: "PG-SUS-SUS-006-PT",
    title: "Gestão de SSMA para empresas contratadas",
    revision: "2.1 no arquivo principal · cópia do protótipo a conferir",
    status: "recebida",
    path: "/sources/pg-sus-sus-006-pt.pdf",
    purpose: "Ciclo de vida da contratada: seleção, mobilização, execução e desmobilização.",
    howToUse: "Abra a fonte e confira a revisão antes de usar como orientação.",
    changed: "Existe uma cópia usada pelo protótipo. Conferir se é a mesma revisão 2.1 do arquivo principal.",
  },
  {
    id: "anexo-7",
    code: "ANEXO-7",
    title: "Requisitos por risco crítico",
    revision: "SSMA / 01",
    status: "recebida",
    purpose: "Tabela de treinamentos, exames e EPIs por risco crítico.",
    howToUse: "Use como fonte recebida. A publicação vigente depende de validação da unidade.",
  },
];

export function findActivity(query: string) {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return null;
  return (
    criticalActivities.find((activity) =>
      [activity.name, ...activity.aliases].some((alias) => normalized.includes(alias.toLowerCase())),
    ) ?? null
  );
}

export function findDocument(query: string) {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return null;
  return (
    officialDocuments.find((document) =>
      [document.code, document.title, document.id].some((value) => normalized.includes(value.toLowerCase())),
    ) ?? null
  );
}
