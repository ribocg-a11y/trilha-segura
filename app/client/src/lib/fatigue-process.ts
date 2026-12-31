export const fatigueProcessSteps = [
  {
    id: "cadastro",
    title: "Cadastro na Central",
    summary: "Antes da primeira atividade operacional.",
    detail: "A empresa avisa a Central de Monitoramento por e-mail, desde a admissão. Quem vai dirigir informa também o número do crachá. A Central cadastra o colaborador e depois informa a matrícula e os acessos.",
    target: "comeco",
  },
  {
    id: "prontos",
    title: "Prontos no início da jornada",
    summary: "Teste obrigatório do público elegível, antes de operar.",
    detail: "O teste do Sistema de Prontidão é obrigatório no início da jornada. A Central confere se todos fizeram o teste no começo de cada turno.",
    target: "comeco",
  },
  {
    id: "camera",
    title: "Teste da câmera",
    summary: "Veículo parado, antes de qualquer deslocamento.",
    detail: "Com o veículo parado, é obrigatório gerar um alerta comprometido de teste, fechando os olhos por dois segundos, para a Central validar o equipamento. Esse alerta é técnico e não entra nos indicadores de fadiga.",
    target: "comeco",
  },
  {
    id: "operacao",
    title: "Operação com telemetria",
    summary: "A câmera inicia sozinha ao ligar o veículo.",
    detail: "A inteligência artificial identifica o condutor e acompanha o comportamento. A cada evento, o sistema gera um vídeo de 4 a 5 segundos.",
    target: "operacao",
  },
  {
    id: "alerta",
    title: "Alerta e tratativa",
    summary: "Pré-Fadiga, Reduzido ou Comprometido.",
    detail: "Todo alerta de fadiga precisa ser tratado. A Central confirma o tipo de alerta e o turno segue o caminho correspondente, até a Sala de Ativação quando o caso pedir.",
    target: "alerta",
  },
  {
    id: "relatorio",
    title: "Relatório e acompanhamento",
    summary: "Cada alerta gera relatório específico.",
    detail: "A Central acompanha a prontidão, a telemetria e a Sala de Ativação. Os alertas se separam em descumprimento de segurança e fadiga.",
    target: "dados",
  },
] as const;

export const fatigueEligibleNote =
  "A implantação está prevista até outubro de 2026. Uma das quatro etapas já foi concluída, e as demais entram a cada três meses até o fim.";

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
  },
  {
    id: "reduzido",
    title: "Alerta Reduzido",
    tone: "reduzido",
    signal: "Fechamento dos olhos por 1,5 segundo.",
  },
  {
    id: "comprometido",
    title: "Alerta Comprometido",
    tone: "comprometido",
    signal: "Fechamento dos olhos por 2 segundos.",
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
      "Depois do teste PRONTOS no meio da jornada, se a pessoa estiver bloqueada, a liberação vale só para atividade não crítica.",
    ],
    note: "Pré-Fadiga e Alerta Reduzido seguem o mesmo acionamento: a Central chama o líder.",
  },
  {
    id: "comprometido",
    title: "Alerta Comprometido",
    tone: "comprometido",
    steps: [
      "A Central fala imediatamente com o colaborador pelo rádio.",
      "Pede para parar o equipamento em local seguro.",
      "O colaborador se desloca imediatamente com o gestor imediato para a Sala de Ativação mais próxima.",
      "O programa também pede que o colaborador aguarde o líder imediato chegar e ser conduzido à Sala de Ativação.",
      "Depois do circuito, a Central analisa o teste complementar e os sinais vitais e comunica aptidão ou inaptidão.",
    ],
    note: "O controlador da Central aborda na hora, assim que o Alerta Comprometido for identificado.",
  },
  {
    id: "seguranca",
    title: "Cinto, celular, velocidade e câmera",
    tone: "seguranca",
    steps: [
      "Esses eventos são monitorados além da fadiga.",
      "Alertas de descumprimento de temas de segurança seguem na hora para as lideranças e as áreas responsáveis.",
      "Comportamentos inseguros identificados no Prontos abrem ação no sistema. O gestor imediato trata e a Central acompanha.",
    ],
    note: "Fadiga e descumprimento de segurança seguem classes diferentes de alerta.",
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
  },
  {
    id: "lider",
    title: "Líder e gestor",
    items: [
      "Garante que o teste de prontidão seja feito todos os dias.",
      "No Pré-Fadiga e no Alerta Reduzido, orienta o colaborador à Sala de Ativação.",
      "No Alerta Comprometido, conduz o colaborador à sala.",
      "Trata a ação aberta no Prontos e recebe da Central a aptidão ou a inaptidão.",
    ],
  },
  {
    id: "central",
    title: "Central de Monitoramento",
    items: [
      "Confere o teste no início de cada turno e bloqueia na telemetria quem não fez ou não completou o Prontos.",
      "Acompanha a telemetria em tempo real e aciona o líder ou o colaborador conforme o alerta.",
      "Acompanha a Sala de Ativação pelas câmeras e comunica liberação ou inaptidão.",
      "Convoca a parada preventiva do turno noturno de 12 horas.",
      "Cadastra o colaborador novo antes da atividade operacional.",
    ],
  },
  {
    id: "sala",
    title: "Sala de Ativação",
    items: [
      "Recebe o colaborador para o circuito de ativação, junto a um posto do Sistema de Prontidão.",
      "Nas paradas obrigatórias dos intervalos de jornada, os empregados comparecem para os exercícios propostos.",
      "O circuito dura cerca de 15 minutos: ativação luminosa, ginástica laboral e aeróbico leve.",
      "Locais: Beneficiamento; Rampa 1 Extremo Norte; Rampa 07 mina Vazante; Rampa 10 mina Vazante.",
      "Se estiver apto, o registro fica no book da sala. Se estiver inapto ao término do circuito, preenche o Termo de Inaptidão Funcional.",
    ],
  },
  {
    id: "ambulatorio",
    title: "Ambulatório",
    items: [
      "Recebe o aviso da Central sobre colaborador alterado.",
      "Recebe, com o gestor, o colaborador inapto para atividade crítica.",
      "Aplica questionário e etilômetro e encaminha avaliação médica conforme o nível do Prontos.",
      "O Médico do Trabalho, com a equipe de saúde, avalia aptidão ou inaptidão depois de inaptidão no Sistema de Prontidão.",
    ],
  },
] as const;

export const fatigueTracking = [
  {
    title: "Tempo real",
    detail: "A Central acompanha em tempo real o estado de prontidão, as ocorrências da telemetria e, pelas câmeras, as etapas da Sala de Ativação.",
  },
  {
    title: "Relatório por alerta",
    detail: "Cada alerta de prontidão, telemetria e Sala de Ativação gera um relatório específico, enviado aos responsáveis conforme o fluxo e a matriz já definidos.",
  },
  {
    title: "Duas classes de alerta",
    detail: "Descumprimento de segurança segue às lideranças e áreas responsáveis. Fadiga segue as condutas do programa, com comunicação ao gestor e, quando for o caso, à Sala de Ativação.",
  },
  {
    title: "Confidencialidade",
    detail: "Imagens e registros são confidenciais e servem só para segurança, saúde e gestão operacional. O tratamento observa a LGPD.",
  },
] as const;

export const fatigueProntosLevels = [
  "Alterado, 1 ocorrência em 9 dias: o gestor faz diálogo de segurança antes da jornada, baixa a ação e libera.",
  "Alterado, 4 ocorrências em 9 dias: o gestor suspende a atividade crítica e encaminha ao ambulatório para avaliação e etilômetro. Se estiver inapto, agenda avaliação médica e permanece suspenso de atividade crítica.",
  "Comportamento Inseguro no mesmo dia: há diálogo de segurança com liberação, e também suspensão da atividade crítica, ida ao ambulatório, reciclagem pela Central e novo teste. O programa não usa a mesma contagem de ocorrências para essas duas condutas.",
  "Comportamento Inseguro, 2 ocorrências em 2 dias: suspende a atividade crítica, vai ao ambulatório, a saúde aplica o questionário e agenda o médico do trabalho. A pessoa fica liberada para atividade não crítica.",
  "Limítrofe, 1 ocorrência em 1 dia: diálogo quando possível. Com 3 ocorrências em 9 dias: diálogo antes da jornada, baixa da ação e liberação.",
  "Significativamente Alterado (Fadiga), 1 ocorrência em 9 dias: a Central comunica o gestor; há entrevista direcionada, ambulatório, questionário de saúde e etilômetro. A pessoa fica restrita para atividade crítica.",
  "Significativamente Alterado, 2 ocorrências em 8 dias: fica restrita de atividade crítica; vai ao ambulatório; faz questionário e etilômetro; avaliação médica se necessário.",
  "Se o questionário indicar consumo de bebida alcoólica nas últimas 12 horas: comparecer ao ambulatório, fazer triagem e etilômetro.",
] as const;

export const fatigueDaySequence = [
  "Antes da primeira atividade: cadastro feito pela Central.",
  "Início da jornada: Prontos, se a pessoa está no público elegível da etapa vigente.",
  "A Central confere quem fez o teste. Sem teste ou com teste incompleto: bloqueio na telemetria até regularizar.",
  "Nível alterado: segue a conduta do programa; ambulatório quando a conduta pedir.",
  "Veículo parado: alerta comprometido técnico para validar a câmera.",
  "Operação: telemetria ligada.",
  "Intervalo obrigatório: comparecer à Sala de Ativação para os exercícios.",
  "Turno noturno de 12 horas: parada preventiva convocada pela Central.",
  "Cada alerta gera relatório.",
] as const;

export const fatigueDocuments = [
  { href: "/documentos/src-pgu-vz-hsm-sst-034", label: "Programa Gestão de Fadiga", kind: "Fluxo de Vazante" },
  { href: "/documentos/src-pgu-vz-hsm-sst-002", label: "Plano de Circulação", kind: "Complemento de circulação" },
  { href: "/documentos/src-pg-sus-sso-128", label: "Gestão de Fadiga e Sonolência", kind: "Diretriz corporativa" },
  { href: "/documentos/src-anexo-iii-prontidao", label: "Termo de Aptidão Funcional", kind: "Formulário" },
  { href: "/documentos/src-anexo-iv-prontos", label: "Questionário de triagem Prontos", kind: "Formulário" },
] as const;
