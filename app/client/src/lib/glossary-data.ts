import type { SourceRef } from "@/lib/pilot-data";

export type GlossaryEntry = {
  acronym: string;
  term: string;
  area: string;
  definition: string;
  context: string;
  aliases?: string[];
  source: SourceRef;
};

export type ReplacedAcronym = {
  old: string;
  current: string;
  note: string;
};

const guiaRapido = (page: string): SourceRef => ({
  title: "Trilha de Segurança Contratada Nexa Vazante",
  page,
  revision: "Padrão Nexa",
  status: "recebida",
});

const source = (title: string, page: string): SourceRef => ({
  title,
  page,
  revision: "Padrão Nexa",
  status: "recebida",
});

export const glossaryAreas = [
  "Mobilização",
  "Campo",
  "Emergência",
  "Saúde",
  "Indicadores",
  "Documentos",
  "Pessoas",
] as const;

export const glossaryEntries: GlossaryEntry[] = [
  { acronym: "AET", term: "Análise / Laudo Ergonômico do Trabalho", area: "Saúde", definition: "Análise ou laudo ergonômico do trabalho.", context: "O guia de Vazante registra a exigência para contrato acima de 6 meses.", source: guiaRapido("p. 12") },
  { acronym: "APR", term: "Análise Preliminar de Riscos", area: "Campo", definition: "Análise preliminar de riscos feita antes da atividade.", context: "A rotina diária pede APR na frente. A leitura no App orienta e não aprova a atividade.", aliases: ["análise preliminar"], source: guiaRapido("p. 12") },
  { acronym: "ART", term: "Anotação de Responsabilidade Técnica", area: "Documentos", definition: "Anotação de Responsabilidade Técnica.", context: "O guia associa a ART ao CREA.", source: guiaRapido("p. 12") },
  { acronym: "ASO", term: "Atestado de Saúde Ocupacional", area: "Mobilização", definition: "Atestado de saúde ocupacional. O guia descreve como o exame que libera a função.", context: "Entra na mobilização e precisa estar válido e compatível com a função.", source: guiaRapido("p. 12") },
  { acronym: "AST", term: "Análise de Segurança da Tarefa", area: "Campo", definition: "Análise de segurança da tarefa, com foco prático na frente.", context: "O checklist de bolso pede APR e AST atualizados antes do turno.", source: guiaRapido("p. 12") },
  { acronym: "BEA", term: "Brigada de Emergência", area: "Emergência", definition: "Brigada de emergência.", context: "O guia de Vazante registra atuação em raio de 200 km.", source: guiaRapido("p. 12") },
  { acronym: "BI", term: "Business Intelligence", area: "Indicadores", definition: "Business Intelligence.", context: "O guia cita a área de Performance & BI.", source: guiaRapido("p. 12") },
  { acronym: "CAL", term: "Planilha de normas técnicas ambientais", area: "Documentos", definition: "Planilha de normas técnicas ambientais.", context: "O guia cita a referência IUS Natura.", source: guiaRapido("p. 12") },
  { acronym: "CAT", term: "Comunicação de Acidente de Trabalho", area: "Indicadores", definition: "Comunicação de Acidente de Trabalho.", context: "O PG-009 registra a emissão da CAT para acidente ou doença do trabalho.", source: guiaRapido("p. 12") },
  { acronym: "CIPA", term: "Comissão Interna de Prevenção de Acidentes", area: "Pessoas", definition: "Comissão Interna de Prevenção de Acidentes.", context: "O guia associa a CIPA à NR-05.", source: guiaRapido("p. 12") },
  { acronym: "CIPAMIN", term: "CIPA na Mineração", area: "Pessoas", definition: "CIPA na mineração.", context: "O guia associa a CIPAMIN à NR-22. O relatório mensal cita participação nas reuniões de CIPA/CIPAMIN.", source: guiaRapido("p. 12") },
  { acronym: "CREA", term: "Conselho Regional de Engenharia e Agronomia", area: "Documentos", definition: "Conselho Regional de Engenharia e Agronomia.", context: "Aparece junto da ART no dicionário do guia.", source: guiaRapido("p. 12") },
  { acronym: "CRM", term: "Critical Risk Management", area: "Campo", definition: "Gestão de riscos críticos: controles indispensáveis, regra de parada e verificação em camadas.", context: "O Anexo 7 trata requisitos por risco crítico.", source: source("Anexo 7 — Risco Crítico", "p. 1–2") },
  { acronym: "CTPS", term: "Carteira de Trabalho e Previdência Social", area: "Mobilização", definition: "Carteira de Trabalho e Previdência Social, física ou digital.", context: "Entra na relação de documentos de vínculo e qualificação.", source: guiaRapido("p. 12") },
  { acronym: "DD", term: "Documento Diretivo", area: "Documentos", definition: "Documento diretivo.", context: "O guia cita como exemplo o DD-VZ-HSM-SST-046-PT, de alarmes.", source: guiaRapido("p. 12") },
  { acronym: "DDS", term: "Diálogo Diário de Segurança", area: "Campo", definition: "Diálogo Diário de Segurança.", context: "O PG-EXP-EXP-036-PT torna obrigatório o DDS antes da jornada de trabalho.", source: guiaRapido("p. 12") },
  { acronym: "DHO", term: "Desenvolvimento Humano e Organizacional", area: "Pessoas", definition: "Desenvolvimento Humano e Organizacional.", context: "O PG-017 cita o DHO da unidade na contabilização de indicadores.", source: guiaRapido("p. 12") },
  { acronym: "DRT", term: "Delegacia Regional do Trabalho", area: "Documentos", definition: "Delegacia Regional do Trabalho.", context: "O guia registra o uso como registro técnico.", source: guiaRapido("p. 12") },
  { acronym: "EPI", term: "Equipamento de Proteção Individual", area: "Campo", definition: "Equipamento de Proteção Individual.", context: "A rotina diária pede EPIs adequados ao risco.", source: guiaRapido("p. 12") },
  { acronym: "ESG", term: "Ambiental, Social e Governança", area: "Indicadores", definition: "Ambiental, Social e Governança.", context: "O guia traz também a forma em inglês: Environmental, Social & Governance.", source: guiaRapido("p. 12") },
  { acronym: "FCS", term: "Funções Críticas para a Segurança", area: "Saúde", definition: "Funções críticas para a segurança.", context: "O PD-SUS-SSO-026-PT trata FCS no sistema de gestão do risco de fadiga.", source: source("PD-SUS-SSO-026-PT", "p. 1–2") },
  { acronym: "FALE FÁCIL", term: "Registro de condição perigosa, comportamento de risco ou quase acidente", area: "Campo", definition: "Metodologia para registro, análise e tratamento de condições perigosas, comportamentos de risco, quase acidentes e direitos de recusa.", context: "O PG-SUS-SSO-114-PT estabelece essa metodologia para trabalhadores e contratados.", aliases: ["fale facil"], source: source("PG-SUS-SSO-114-PT", "p. 1") },
  { acronym: "REGRAS DE OURO", term: "Doze regras para prevenir acidentes graves", area: "Campo", definition: "Regras que têm por objetivo a prevenção de acidentes graves e definem práticas que devem ser rigorosamente seguidas.", context: "O PG-SUS-SSO-053-PT registra que a Nexa adotou 12 Regras de Ouro para empregados e terceiros.", aliases: ["regra de ouro", "regras de ouro"], source: source("PG-SUS-SSO-053-PT", "p. 2") },
  { acronym: "DIREITO DE RECUSA", term: "Direito de não iniciar ou interromper atividade com grave e iminente risco", area: "Campo", definition: "Ato preventivo que assegura aos trabalhadores da Nexa, próprios e terceiros, o direito de não iniciar ou de interromper qualquer atividade de trabalho por considerar que ela envolva grave e iminente risco para a sua segurança e saúde ou de outras pessoas.", context: "O PG-SUS-SSO-114-PT pede o exercício do direito de recusa quando necessário e o registro pelos canais habilitados.", aliases: ["recusa", "direito de recusa"], source: source("PG-SUS-SSO-114-PT", "p. 2") },
  { acronym: "PRONTOS", term: "Sistema de prontidão e triagem de fadiga", area: "Saúde", definition: "Sistema de prontidão usado na gestão de fadiga da unidade.", context: "O termo de aptidão e o questionário de triagem identificam o Sistema PRONTOS.", aliases: ["prontos", "prontidao"], source: source("ANEXO-III — Termo de Aptidão Funcional", "p. 1") },
  { acronym: "FDS", term: "Ficha de Dados de Segurança", area: "Campo", definition: "Ficha de Dados de Segurança de produtos químicos.", context: "O guia registra que a FDS substitui a FISPQ.", aliases: ["FISPQ"], source: guiaRapido("p. 12") },
  { acronym: "FISPQ", term: "Identificação e Segurança de Produto Químico", area: "Campo", definition: "Nome antigo da ficha de segurança de produto químico.", context: "O PAE ainda cita FISPQ. O guia de Vazante orienta o uso atual de FDS.", aliases: ["FDS"], source: source("MU-VZ-HSM-SST-001-PT", "p. 52") },
  { acronym: "FRMS", term: "Sistema de Gestão do Risco de Fadiga", area: "Saúde", definition: "Sistema de Gestão do Risco de Fadiga.", context: "É o título do PD-SUS-SSO-026-PT.", source: source("PD-SUS-SSO-026-PT", "p. 2") },
  { acronym: "GAP", term: "Grupo de Apoio Permanente", area: "Emergência", definition: "Grupo de apoio permanente da brigada de emergências.", context: "O PAE de Vazante descreve o GAP como profissionais cuja função está voltada a serviços especializados.", source: source("MU-VZ-HSM-SST-001-PT", "p. 13") },
  { acronym: "GAT", term: "Grupo de Apoio Técnico", area: "Emergência", definition: "Grupo de apoio técnico.", context: "O PAE descreve o GAT como grupo de profissionais diretos ou terceiros.", source: source("MU-VZ-HSM-SST-001-PT", "p. 13") },
  { acronym: "GCE", term: "Grupo de Controle de Emergências", area: "Emergência", definition: "Grupo de controle de emergências.", context: "O PAE forma o GCE com o responsável do Plano de Atendimento a Emergências.", source: source("MU-VZ-HSM-SST-001-PT", "p. 13") },
  { acronym: "GM", term: "Gerenciamento de Mudanças", area: "Documentos", definition: "Gerenciamento de Mudanças.", context: "Consta no dicionário do guia de Vazante.", source: guiaRapido("p. 12") },
  { acronym: "G-MIRM", term: "Metodologia corporativa de gestão de riscos", area: "Campo", definition: "Metodologia corporativa de gestão de riscos em 4 camadas.", context: "Consta no dicionário do guia de Vazante.", source: guiaRapido("p. 12") },
  { acronym: "GQI", term: "Gestão de Qualidade Integrada", area: "Documentos", definition: "Gestão de Qualidade Integrada.", context: "O guia cita como referência de documentos.", source: guiaRapido("p. 12") },
  { acronym: "HHT", term: "Horas-Homem Trabalhadas", area: "Indicadores", definition: "Horas-homem trabalhadas.", context: "O guia registra como base de cálculo de taxas. O relatório mensal pede HHT.", source: guiaRapido("p. 12") },
  { acronym: "HPI", term: "High Potential Incident", area: "Indicadores", definition: "Incidente de alto potencial.", context: "A avaliação de desempenho cita HPI causado pela contratada.", aliases: ["IAP"], source: guiaRapido("p. 12") },
  { acronym: "HSMQ", term: "Saúde, Segurança, Meio Ambiente e Qualidade", area: "Pessoas", definition: "Saúde, Segurança, Meio Ambiente e Qualidade.", context: "O guia identifica como área local.", source: guiaRapido("p. 12") },
  { acronym: "IAP", term: "Incidentes de alto potencial", area: "Indicadores", definition: "Incidentes de alto potencial.", context: "O PG-017 define IAP como eventos cuja liberação de energia foi ou pode ser suficiente para causar dano grave.", aliases: ["HPI"], source: source("PG-SUS-SSO-017-PT", "p. 3") },
  { acronym: "IDA", term: "Impacto no Desempenho Geral", area: "Indicadores", definition: "Impacto no desempenho geral.", context: "O guia cita o uso na avaliação.", source: guiaRapido("p. 12") },
  { acronym: "ISO", term: "International Organization for Standardization", area: "Documentos", definition: "International Organization for Standardization.", context: "O guia cita como normas de gestão.", source: guiaRapido("p. 12") },
  { acronym: "KOM", term: "Kick-Off Meeting", area: "Mobilização", definition: "Reunião inicial de alinhamento do contrato.", context: "O guia coloca o KOM antes do início, com Gestor do Contrato, Suprimentos e SSMA.", source: guiaRapido("p. 12") },
  { acronym: "KPI", term: "Indicador-chave de desempenho", area: "Indicadores", definition: "Indicador-chave de desempenho.", context: "O guia cita como exemplo a nota mensal de SSMA.", source: guiaRapido("p. 12") },
  { acronym: "LGPD", term: "Lei Geral de Proteção de Dados", area: "Documentos", definition: "Lei Geral de Proteção de Dados.", context: "O guia associa a LGPD à privacidade.", source: guiaRapido("p. 12") },
  { acronym: "LMP", term: "Limite Máximo Permitido", area: "Campo", definition: "Limite máximo permitido.", context: "O guia cita gases e ventilação na mina.", source: guiaRapido("p. 12") },
  { acronym: "L.O.", term: "Licença Operacional", area: "Documentos", definition: "Licença Operacional.", context: "O guia associa a L.O. ao Meio Ambiente.", aliases: ["LO"], source: guiaRapido("p. 12") },
  { acronym: "LTCAT", term: "Laudo Técnico das Condições Ambientais do Trabalho", area: "Saúde", definition: "Laudo técnico das condições ambientais do trabalho.", context: "O Anexo 5 cita LTCAT junto de laudos de insalubridade e periculosidade.", source: guiaRapido("p. 12") },
  { acronym: "LVCC", term: "Lista de Verificação de Controles Críticos", area: "Campo", definition: "Lista de Verificação de Controles Críticos em Mineração.", context: "Consta no dicionário do guia de Vazante.", source: guiaRapido("p. 12") },
  { acronym: "MC", term: "Manual Corporativo", area: "Documentos", definition: "Manual corporativo.", context: "O guia cita como exemplo o MC-SUS-SSO-002-PT.", source: guiaRapido("p. 13") },
  { acronym: "MTE", term: "Ministério do Trabalho e Emprego", area: "Documentos", definition: "Ministério do Trabalho e Emprego.", context: "Consta no dicionário do guia de Vazante.", source: guiaRapido("p. 13") },
  { acronym: "MU", term: "Manual da Unidade", area: "Documentos", definition: "Manual da unidade.", context: "O guia cita como exemplo o MU-VZ-HSM-SST-001-PT, o PAE.", source: guiaRapido("p. 13") },
  { acronym: "NBR", term: "Norma Brasileira", area: "Documentos", definition: "Norma Brasileira.", context: "O guia associa a NBR à ABNT.", source: guiaRapido("p. 13") },
  { acronym: "NR", term: "Norma Regulamentadora", area: "Documentos", definition: "Norma Regulamentadora.", context: "O guia cita NR-01, NR-10, NR-19, NR-22 e NR-33.", source: guiaRapido("p. 13") },
  { acronym: "OPT", term: "Observação Planejada da Tarefa", area: "Campo", definition: "Observação Planejada da Tarefa.", context: "A Agenda do Líder registra OPT no SICLOPE.", source: guiaRapido("p. 13") },
  { acronym: "ORT", term: "Observação de Riscos do Trabalho", area: "Campo", definition: "Observação de Riscos do Trabalho.", context: "O guia descreve como ferramenta de campo.", source: guiaRapido("p. 13") },
  { acronym: "PAE", term: "Plano de Atendimento a Emergências", area: "Emergência", definition: "Plano de Atendimento a Emergências.", context: "Em Vazante, o PAE é o MU-VZ-HSM-SST-001-PT.", source: guiaRapido("p. 13") },
  { acronym: "PAEBM", term: "Plano de Ação de Emergência para Barragens de Mineração", area: "Emergência", definition: "Plano de Ação de Emergência para Barragens de Mineração.", context: "O guia cita o PAEBM da Barragem Aroeira.", source: guiaRapido("p. 13") },
  { acronym: "PCA", term: "Programa de Conservação Auditiva", area: "Saúde", definition: "Programa de Conservação Auditiva.", context: "O guia registra a exigência acima de 6 meses.", source: guiaRapido("p. 13") },
  { acronym: "PCMSO", term: "Programa de Controle Médico de Saúde Ocupacional", area: "Saúde", definition: "Programa de Controle Médico de Saúde Ocupacional.", context: "Relaciona-se a exames ocupacionais, ASO e aptidão.", source: guiaRapido("p. 13") },
  { acronym: "PET", term: "Permissão de Entrada e Trabalho", area: "Campo", definition: "Permissão de Entrada e Trabalho.", context: "O Anexo 7 cita EPIs adequados aos riscos identificados na PET.", source: source("Anexo 7 — Risco Crítico", "p. 2") },
  { acronym: "PETAR", term: "Permissão Escrita para Trabalho de Alto Risco", area: "Campo", definition: "Documento formal que autoriza a execução de atividades de risco específico.", context: "O PD-SUS-SSO-027-PT pede verificação da qualidade da PETAR em campo.", source: source("PD-SUS-SSO-027-PT", "p. 3") },
  { acronym: "PG", term: "Padrão Gerencial", area: "Documentos", definition: "Padrão gerencial corporativo.", context: "O guia distingue PG corporativo e PGU da unidade.", source: guiaRapido("p. 13") },
  { acronym: "PGU", term: "Padrão Gerencial da Unidade", area: "Documentos", definition: "Padrão gerencial da unidade.", context: "O guia distingue PG corporativo e PGU da unidade.", source: guiaRapido("p. 13") },
  { acronym: "PGR", term: "Programa de Gerenciamento de Riscos", area: "Saúde", definition: "Programa de Gerenciamento de Riscos.", context: "O guia associa o PGR à NR-01. Substitui PPRA e PCMAT em textos antigos.", aliases: ["PPRA", "PCMAT"], source: guiaRapido("p. 13") },
  { acronym: "PGRS", term: "Plano de Gerenciamento de Resíduos Sólidos", area: "Documentos", definition: "Plano de Gerenciamento de Resíduos Sólidos.", context: "Consta no dicionário do guia de Vazante.", source: guiaRapido("p. 13") },
  { acronym: "PO", term: "Procedimento Operacional", area: "Campo", definition: "Procedimento operacional.", context: "O guia descreve como o passo a passo da tarefa.", source: guiaRapido("p. 13") },
  { acronym: "PPDD", term: "Programa de Prevenção de Doenças Dérmicas", area: "Saúde", definition: "Programa de Prevenção de Doenças Dérmicas.", context: "O guia identifica o programa em Vazante.", source: guiaRapido("p. 13") },
  { acronym: "PPR", term: "Programa de Proteção Respiratória", area: "Saúde", definition: "Programa de Proteção Respiratória.", context: "O guia registra a exigência acima de 6 meses.", source: guiaRapido("p. 13") },
  { acronym: "PPT", term: "Permissão Para Trabalho", area: "Campo", definition: "Permissão Para Trabalho.", context: "A rotina diária pede PPT assinada para atividade de alto risco.", aliases: ["PT"], source: guiaRapido("p. 13") },
  { acronym: "PQS", term: "Pó Químico Seco", area: "Emergência", definition: "Pó químico seco.", context: "O PAE cita carreta e extintores de PQS no controle de incêndio.", source: source("MU-VZ-HSM-SST-001-PT", "p. 66") },
  { acronym: "PRC", term: "Protocolos de Riscos Críticos", area: "Campo", definition: "Protocolos de Riscos Críticos.", context: "O guia registra autorização obrigatória.", source: guiaRapido("p. 13") },
  { acronym: "PROA", term: "Movimento Proa", area: "Pessoas", definition: "Movimento Proa.", context: "O guia descreve como programa Nexa focado em dezembro e janeiro.", source: guiaRapido("p. 13") },
  { acronym: "PTA", term: "Plataforma de Trabalho Aéreo", area: "Campo", definition: "Plataforma de Trabalho Aéreo.", context: "O Anexo 5 pede certificado de curso e treinamento para trabalho com PTA.", source: source("Anexo 5 — Relação de documentos", "p. 1") },
  { acronym: "PTQ", term: "Trabalho a Quente", area: "Campo", definition: "Trabalho a quente.", context: "O guia apresenta PPT / PTQ como Permissão Para Trabalho / Trabalho a Quente.", source: guiaRapido("p. 13") },
  { acronym: "PUE", term: "Eventos Indesejados Prioritários", area: "Campo", definition: "Eventos Indesejados Prioritários.", context: "O guia traz também Priority Unwanted Events.", source: guiaRapido("p. 13") },
  { acronym: "RACI", term: "Matriz de responsabilidades", area: "Documentos", definition: "Matriz de Responsável, Aprovador, Consultado e Informado.", context: "Consta no dicionário do guia de Vazante.", source: guiaRapido("p. 13") },
  { acronym: "SESMT", term: "Serviço Especializado em Segurança e Medicina do Trabalho", area: "Pessoas", definition: "Serviço Especializado em Segurança e Medicina do Trabalho.", context: "Consta no dicionário do guia de Vazante.", source: guiaRapido("p. 13") },
  { acronym: "SGV", term: "Protocolo interno citado no PGU-024", area: "Documentos", definition: "Protocolo interno citado no PGU-024.", context: "O próprio guia pede para validar o escopo local.", source: guiaRapido("p. 13") },
  { acronym: "SICLOPE", term: "Plataforma de registro e gestão de incidentes e acidentes", area: "Indicadores", definition: "Plataforma de registro e gestão de incidentes e acidentes.", context: "A contratada usa o SICLOPE para Fale Fácil, incidentes e Agenda do Líder.", source: guiaRapido("p. 13") },
  { acronym: "SINARM", term: "Sistema Nacional de Armas", area: "Documentos", definition: "Sistema Nacional de Armas.", context: "O guia cita uso em vigilância, com validade de 2 anos.", source: guiaRapido("p. 13") },
  { acronym: "SIPAT", term: "Semana Interna de Prevenção de Acidentes do Trabalho", area: "Pessoas", definition: "Semana Interna de Prevenção de Acidentes do Trabalho.", context: "Consta no dicionário do guia de Vazante.", source: guiaRapido("p. 13") },
  { acronym: "SOQ", term: "Saúde Ocupacional / Higiene Ocupacional", area: "Saúde", definition: "Saúde Ocupacional / Higiene Ocupacional.", context: "O guia identifica como código de área.", source: guiaRapido("p. 13") },
  { acronym: "SPDA", term: "Sistema de Proteção contra Descargas Atmosféricas", area: "Campo", definition: "Sistema de Proteção contra Descargas Atmosféricas.", context: "Consta no dicionário do guia de Vazante.", source: guiaRapido("p. 13") },
  { acronym: "SSMA", term: "Saúde, Segurança e Meio Ambiente", area: "Pessoas", definition: "Saúde, Segurança e Meio Ambiente.", context: "Aparece em integração, relatório mensal e rotinas da contratada.", source: guiaRapido("p. 13") },
  { acronym: "SSO", term: "Saúde e Segurança Ocupacional", area: "Saúde", definition: "Saúde e Segurança Ocupacional.", context: "O guia distingue SSMA e SSO.", source: guiaRapido("p. 13") },
  { acronym: "TF", term: "Taxa de Frequência", area: "Indicadores", definition: "Taxa de frequência de acidentes.", context: "O guia apresenta TF junto da taxa de gravidade.", source: guiaRapido("p. 13") },
  { acronym: "TG", term: "Taxa de Gravidade", area: "Indicadores", definition: "Taxa de gravidade de acidentes.", context: "O guia apresenta TG junto da taxa de frequência.", source: guiaRapido("p. 13") },
  { acronym: "TST", term: "Técnico de Segurança do Trabalho", area: "Pessoas", definition: "Técnico de Segurança do Trabalho.", context: "Consta no dicionário do guia de Vazante.", source: guiaRapido("p. 13") },
];

export const replacedAcronyms: ReplacedAcronym[] = [
  { old: "PPRA", current: "PGR", note: "O guia registra a substituição pela NR-01." },
  { old: "FISPQ", current: "FDS", note: "Textos antigos ainda podem citar FISPQ." },
  { old: "PCMAT", current: "PGR", note: "O guia registra a substituição pela NR-01." },
  { old: "OHSAS 18001", current: "ISO 45001", note: "Sigla antiga citada no quadro de substituição." },
];

export function glossaryLetter(acronym: string) {
  const letter = acronym.replace(/[^A-Za-z]/g, "").charAt(0).toUpperCase();
  return letter || "#";
}
