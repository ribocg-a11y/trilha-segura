export const fatigueProcessSteps = [
  {
    id: "cadastro",
    title: "Cadastro na Central",
    summary: "Antes da primeira atividade operacional.",
    detail: "A empresa informa a Central de Monitoramento, por e-mail, desde a admissão. Quem vai dirigir informa também o número do crachá. A Central cadastra o colaborador e depois informa matrícula e acessos.",
    page: "034 p. 50",
    target: "comeco",
  },
  {
    id: "prontos",
    title: "Prontos no início da jornada",
    summary: "Teste obrigatório do público elegível, antes de operar.",
    detail: "O teste do Sistema de Prontidão é obrigatório no início da jornada. A Central verifica se todos realizaram o teste no início de cada turno.",
    page: "034 p. 8 e 13",
    target: "comeco",
  },
  {
    id: "camera",
    title: "Teste da câmera",
    summary: "Veículo parado, antes de qualquer deslocamento.",
    detail: "Com o veículo parado, é obrigatório gerar um alerta comprometido de teste, com fechamento dos olhos por dois segundos, para a Central validar o equipamento. Esse alerta é técnico e não entra nos indicadores de fadiga.",
    page: "034 p. 31",
    target: "comeco",
  },
  {
    id: "operacao",
    title: "Operação com telemetria",
    summary: "A câmera inicia sozinha ao ligar o veículo.",
    detail: "A inteligência artificial identifica o condutor e monitora o comportamento. A cada evento, o sistema gera um vídeo de 4 a 5 segundos.",
    page: "034 p. 29",
    target: "operacao",
  },
  {
    id: "alerta",
    title: "Alerta e tratativa",
    summary: "Pré-Fadiga, Reduzido ou Comprometido.",
    detail: "Todos os alertas de fadiga devem ser tratados conforme o fluxograma do padrão. Neste arquivo, o quadro da página 36 está vazio. A sequência desta tela segue o texto das páginas 29, 30, 35 e 37.",
    page: "034 p. 29–30, 35–37",
    target: "alerta",
  },
  {
    id: "relatorio",
    title: "Relatório e acompanhamento",
    summary: "Cada alerta gera relatório específico.",
    detail: "A Central acompanha prontidão, telemetria e Sala de Ativação. Os alertas se separam em descumprimento de segurança e fadiga.",
    page: "034 p. 8–9 e 47",
    target: "dados",
  },
] as const;

export const fatigueEligibleNote =
  "Implantação prevista até out/2026, com 1 de 4 etapas concluída e demais implementadas trimestralmente até a finalização.";

export const fatigueEligibleStages = [
  {
    id: "etapa-1",
    title: "1ª etapa",
    items: [
      "Operadores Caminhão Extra Pesado – Operação de Mina (Caminhão A30 e Caterpillar).",
      "Operadores de Caminhão Pesados e equipamentos móveis – Operação Beneficiamento (Caminhão rodoviário basculante, Caminhão rodoviário basculante, Carregadeira, Rompedora, Munck e BROOK).",
    ],
  },
  {
    id: "etapa-2",
    title: "2ª etapa",
    items: [
      "Motorista de Ônibus e Micro-ônibus acesso interno – Viação Itapetinga/Expresso Planalto.",
      "Operadores de Caminhão Comboio – PH Transporte.",
      "Operação de Carregamento de Frente – ORICA.",
      "Operadores de Equipamentos Móveis – Operação de Beneficiamento (Motoniveladora, Caminhão PIPA, BROOK, etc.).",
      "Central de Monitoramento.",
      "Bombeiro Civil.",
    ],
  },
  {
    id: "etapa-3",
    title: "3ª etapa",
    items: [
      "Operadores de Equipamentos Móveis – Operação de Mina (Scaler, Jumbo, Frandril, Retroescavadeira, Cabolt, Boltec, Simba e Spraymec).",
      "Operadores de Caminhão Fornecimento de Concreto – Cristal MIX.",
      "Operadores – (Sonda Superfície e Subsolo).",
      "EB: Atividade Elétrica + VL.",
      "Topografia VL.",
      "Equipe de SSO: VL.",
      "Vazantes Mineiras: Equipamentos Móveis.",
      "Geomecânica.",
      "Manutenção: Mina, EB, Industrial, Automotiva, Usina: Equipamentos.",
    ],
  },
  {
    id: "etapa-4",
    title: "4ª etapa",
    items: [
      "Manutenção: Mina, Industrial, Automotiva, Usina: NR-10.",
      "Manutenção: Mina, Industrial, Automotiva, Usina: NR-35.",
      "Operação de Mina Equipagem DUX, JCB, Kabe Calango, TUMIL.",
    ],
  },
] as const;

export const fatigueCameraStates = [
  {
    id: "pre",
    title: "Pré-Fadiga",
    tone: "atenção",
    signal: "Baixa atenção, mão no rosto, distração, bocejo.",
    page: "034 p. 29",
  },
  {
    id: "reduzido",
    title: "Alerta Reduzido",
    tone: "reduzido",
    signal: "Fechamento dos olhos por 1,5 segundo.",
    page: "034 p. 29–30",
  },
  {
    id: "comprometido",
    title: "Alerta Comprometido",
    tone: "comprometido",
    signal: "Fechamento dos olhos por 2 segundos.",
    page: "034 p. 30",
  },
] as const;

export const fatigueCameraExtras = [
  "Uso do cinto de segurança",
  "Uso de celular",
  "Velocidade",
  "Condutor ocultando, obstruindo ou alterando de propósito a posição da câmera",
] as const;

export const fatigueAlertPaths = [
  {
    id: "pre-reduzido",
    title: "Pré-Fadiga e Alerta Reduzido",
    tone: "atenção",
    steps: [
      "A Central aciona imediatamente o líder.",
      "O líder orienta o colaborador a ir à Sala de Ativação mais próxima com o próprio equipamento.",
      "O colaborador faz o circuito. A Central analisa o teste complementar do Sistema de Prontidão e os sinais vitais.",
      "A Central comunica o líder sobre aptidão ou inaptidão.",
      "Depois do teste PRONTOS intrajornada, se estiver bloqueado, a liberação é apenas para atividade não crítica.",
    ],
    note: "Pré-Fadiga e Reduzido seguem o mesmo acionamento do líder nas páginas 29–30 e 35.",
    page: "034 p. 29–30 e 35",
  },
  {
    id: "comprometido",
    title: "Alerta Comprometido",
    tone: "comprometido",
    steps: [
      "A Central fala imediatamente com o colaborador pelo rádio.",
      "Pede para parar o equipamento em local seguro.",
      "Na página 30, o colaborador se desloca imediatamente com o gestor imediato para a Sala de Ativação mais próxima.",
      "Na página 35, o colaborador aguarda o líder imediato chegar e ser conduzido à Sala de Ativação.",
      "Depois do circuito, a Central analisa o teste complementar e os sinais vitais e comunica aptidão ou inaptidão.",
    ],
    note: "A abordagem do controlador da Central é imediata tão logo o Alerta Comprometido seja identificado.",
    page: "034 p. 30 e 35",
  },
  {
    id: "seguranca",
    title: "Cinto, celular, velocidade e câmera",
    tone: "seguranca",
    steps: [
      "Esses eventos são monitorados além da fadiga.",
      "Alertas de descumprimento de temas de segurança seguem encaminhamento imediato às lideranças e áreas responsáveis.",
      "Comportamentos inseguros identificados no Prontos abrem ação no sistema. O gestor imediato trata e a Central acompanha.",
    ],
    note: "Fadiga e descumprimento de segurança seguem classes diferentes de alerta.",
    page: "034 p. 13, 30 e 47",
  },
] as const;

export const fatigueRoles = [
  {
    id: "colaborador",
    title: "Colaborador",
    items: [
      "Faz o Prontos no início da jornada, se estiver no público elegível.",
      "Identifica-se pelo crachá ao assumir a condução.",
      "Com o veículo parado, gera o alerta técnico de teste da câmera.",
      "Comunica fadiga ou mudança do estado funcional.",
      "No Alerta Comprometido, para em local seguro e segue a orientação da Central e do líder.",
    ],
    page: "034 p. 7–8, 13, 30–31",
  },
  {
    id: "lider",
    title: "Líder e gestor",
    items: [
      "Garante a execução diária do teste de prontidão.",
      "No Pré-Fadiga e no Reduzido, orienta o colaborador à Sala de Ativação.",
      "No Comprometido, conduz o colaborador à sala, conforme a página 35.",
      "Trata a ação aberta no Prontos e recebe da Central a aptidão ou a inaptidão.",
    ],
    page: "034 p. 7, 13–14 e 35",
  },
  {
    id: "central",
    title: "Central de Monitoramento",
    items: [
      "Confere o teste no início de cada turno e bloqueia na telemetria quem não fez ou não completou o Prontos.",
      "Acompanha a telemetria em tempo real e aciona o líder ou o colaborador conforme o alerta.",
      "Acompanha a Sala de Ativação por CFTV e comunica liberação ou inaptidão.",
      "Convoca a parada preventiva do turno noturno de 12 horas.",
      "Cadastra o colaborador novo antes da atividade operacional.",
    ],
    page: "034 p. 8–9, 13, 32 e 50",
  },
  {
    id: "sala",
    title: "Sala de Ativação",
    items: [
      "Recebe o colaborador para o circuito de ativação, associado a um posto do Sistema de Prontidão.",
      "Nas paradas obrigatórias dos intervalos de jornada, os empregados comparecem para os exercícios propostos.",
      "O circuito dura cerca de 15 minutos: ativação luminosa, ginástica laboral e aeróbico leve.",
      "Locais: Beneficiamento; Rampa 1 Extremo Norte; Rampa 07 mina Vazante; Rampa 10 mina Vazante.",
      "Apto: registro no book da sala. Inapto ao término do circuito: Termo de Inaptidão Funcional.",
    ],
    page: "034 p. 37–40 e 43",
  },
  {
    id: "ambulatorio",
    title: "Ambulatório",
    items: [
      "Recebe a sinalização da Central sobre colaborador alterado.",
      "Recebe, com o gestor, o colaborador inapto para atividade crítica.",
      "Aplica questionário e etilômetro e encaminha avaliação médica conforme o nível do Prontos.",
      "O Médico do Trabalho, com a equipe de saúde, avalia aptidão ou inaptidão após inaptidão no Sistema de Prontidão.",
    ],
    page: "034 p. 8–9 e 15–17",
  },
] as const;

export const fatigueTracking = [
  {
    title: "Tempo real",
    detail: "A Central acompanha em tempo real o estado de prontidão, as ocorrências da telemetria e, por CFTV, as etapas da Sala de Ativação.",
    page: "034 p. 8–9 e 46",
  },
  {
    title: "Relatório por alerta",
    detail: "Para cada alerta de prontidão, telemetria e Sala de Ativação, há relatório específico, encaminhado aos responsáveis conforme fluxo e matriz já definidos.",
    page: "034 p. 47",
  },
  {
    title: "Duas classes de alerta",
    detail: "Descumprimento de segurança segue às lideranças e áreas responsáveis. Fadiga segue as condutas do programa, com comunicação ao gestor e, quando aplicável, Sala de Ativação.",
    page: "034 p. 47",
  },
  {
    title: "Confidencialidade",
    detail: "Imagens e registros são confidenciais, só para segurança, saúde e gestão operacional. O tratamento observa a LGPD.",
    page: "034 p. 48",
  },
] as const;

export const fatigueProntosLevels = [
  "Alterado, 1 ocorrência em 9 dias: o gestor faz diálogo de segurança antes da jornada, baixa a ação e libera.",
  "Alterado, 4 ocorrências em 9 dias: o gestor suspende atividade crítica e encaminha ao ambulatório para avaliação e etilômetro. Inapto: agenda avaliação médica e permanece suspenso de atividade crítica.",
  "Comportamento Inseguro: o texto da página 15 repete “1 ocorrência no período de 1 dia” em duas condutas diferentes. O fluxograma da página 20 mostra 1 ocorrência em 1 dia e 2 ocorrências em 1 dia. Esta tela não escolhe um número que o texto não fecha.",
  "Comportamento Inseguro, 2 ocorrências em 2 dias: suspende atividade crítica, ambulatório, questionário pela saúde e agenda o médico do trabalho. Liberado para atividade não crítica.",
  "Limítrofe, 1 ocorrência em 1 dia: diálogo quando possível. Com 3 ocorrências em 9 dias: diálogo antes da jornada, baixa da ação e liberação.",
  "Significativamente Alterado (Fadiga), 1 ocorrência em 9 dias: a Central comunica o gestor; entrevista direcionada; ambulatório; questionário de saúde; etilômetro; restrito para atividade crítica.",
  "Significativamente Alterado, 2 ocorrências em 8 dias: restrito de atividade crítica; ambulatório; questionário; etilômetro; avaliação médica se necessário.",
  "Consumo de bebida alcoólica nas últimas 12 horas no questionário: comparecimento ao ambulatório, triagem e etilômetro.",
] as const;

export const fatigueDaySequence = [
  "Antes da primeira atividade: cadastro feito pela Central.",
  "Início da jornada: Prontos, se a pessoa está no público elegível da etapa vigente.",
  "A Central confere quem fez o teste. Sem teste ou incompleto: bloqueio na telemetria até regularizar.",
  "Nível alterado: conduta das páginas 15–17; ambulatório quando a conduta pedir.",
  "Veículo parado: alerta comprometido técnico para validar a câmera.",
  "Operação: telemetria ligada.",
  "Intervalo obrigatório: comparecer à Sala de Ativação para os exercícios.",
  "Turno noturno de 12 horas: parada preventiva convocada pela Central.",
  "Cada alerta gera relatório.",
] as const;

export const fatigueDocuments = [
  { href: "/documentos/src-pgu-vz-hsm-sst-034", label: "Programa Gestão de Fadiga", kind: "Fluxo de Vazante", code: "PGU-VZ-HSM-SST-034-PT" },
  { href: "/documentos/src-pgu-vz-hsm-sst-002", label: "Plano de Circulação", kind: "Complemento de circulação", code: "PGU-VZ-HSM-SST-002-PT" },
  { href: "/documentos/src-pg-sus-sso-128", label: "Gestão de Fadiga e Sonolência", kind: "Diretriz corporativa", code: "PG-SUS-SSO-128-PT" },
  { href: "/documentos/src-anexo-iii-prontidao", label: "Termo de Aptidão Funcional", kind: "Formulário", code: "ANEXO-III" },
  { href: "/documentos/src-anexo-iv-prontos", label: "Questionário de triagem Prontos", kind: "Formulário", code: "ANEXO-IV" },
] as const;
