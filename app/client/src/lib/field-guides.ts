export type GuideSource = {
  id: string;
  code: string;
  title: string;
  revision: string;
  page: string;
};

export type GoldenRule = {
  number: number;
  title: string;
  rule: string;
  definition: string;
  checks: string[];
  page: string;
};

export const goldenRulesSource: GuideSource = {
  id: "src-pg-sus-sso-053",
  code: "PG-SUS-SSO-053-PT",
  title: "Regras de Ouro",
  revision: "2.0",
  page: "p. 1–17",
};

export const refusalSource: GuideSource = {
  id: "src-pg-sus-sso-114",
  code: "PG-SUS-SSO-114-PT",
  title: "Fale Fácil e Direito de Recusa",
  revision: "2.0",
  page: "p. 1–5",
};

export const fatigueSources: GuideSource[] = [
  { id: "src-pgu-vz-hsm-sst-034", code: "PGU-VZ-HSM-SST-034-PT", title: "Programa Gestão de Fadiga", revision: "2.0", page: "p. 8–9, 13, 15–17, 24, 29–37, 43, 47–48 e 50" },
  { id: "src-pgu-vz-hsm-sst-002", code: "PGU-VZ-HSM-SST-002-PT", title: "Plano de Circulação", revision: "23.0", page: "p. 47–50" },
  { id: "src-pg-sus-sso-128", code: "PG-SUS-SSO-128-PT", title: "Gestão de Fadiga e Sonolência", revision: "3.0", page: "p. 1–9" },
  { id: "src-anexo-iii-prontidao", code: "ANEXO-III-PRONTIDAO", title: "Termo de Aptidão Funcional", revision: "Padrão Nexa", page: "p. 1" },
  { id: "src-anexo-iv-prontos", code: "ANEXO-IV-PRONTOS", title: "Questionário de Avaliação — Triagem — Prontos", revision: "Padrão Nexa", page: "p. 1–2" },
];

export const goldenRulesIntro = {
  objective: "Este padrão estabelece as diretrizes e critérios a serem adotados para a aplicação das Regras de Ouro.",
  application: "Aplica-se a todos empregados no exercício das atividades laborais e contratados em todas as unidades de negócio da Nexa Resources.",
  definition: "São regras que têm por objetivo a prevenção de acidentes graves. Definem práticas que devem ser rigorosamente seguidas. São regras pela vida.",
  adoption: "A Nexa Resources em todas as suas operações adotou 12 regras de ouro que têm por objetivo garantir a segurança de todos os empregados e terceiros.",
  commitment: "É importante que os empregados tenham conhecimento das Regras de Ouro e assinem o termo de compromisso disponível no ANEXO 1.",
};

export const goldenRules: GoldenRule[] = [
  {
    number: 1,
    title: "Trabalho em altura",
    rule: "Trabalhos realizados em altura superior a um metro e oitenta requerem o uso de sistema de prevenção de quedas e ponto de ancoragem aprovado para uso.",
    definition: "Trabalho em altura consiste em qualquer trabalho executado com diferença de nível superior a 1,80 m da superfície de referência e que ofereça risco de queda.",
    checks: [
      "Uso de sistema de prevenção de quedas e ponto de ancoragem.",
      "Checar os equipamentos antes do uso, incluindo escadas, plataformas e andaimes.",
      "Portar crachá de autorização para atividades de trabalho em altura.",
      "Aptidão de saúde para trabalho em altura documentada no ASO.",
    ],
    page: "p. 2–3",
  },
  {
    number: 2,
    title: "Bloqueio e isolamento de energias",
    rule: "As atividades de construção, limpeza, manutenção, comissionamento, operação ou emergência em que o trabalhador tenha de expor seu corpo, ou parte dele, a riscos onde a liberação de energias lhe possa causar danos devem ser realizadas somente na condição de energia zero.",
    definition: "Todas as fontes de energia devem ser bloqueadas de acordo com a matriz de bloqueio, com uso de cadeado, cartão de bloqueio e teste de estado de energia zero.",
    checks: [
      "Bloquear sempre os pontos listados na matriz de bloqueio.",
      "Cada um deve instalar o seu cadeado individual antes de iniciar as tarefas.",
      "O teste de energia zero deve ser realizado antes do início da atividade.",
      "Em caso de dúvida, não executar a atividade.",
    ],
    page: "p. 3–5",
  },
  {
    number: 3,
    title: "Espaço confinado",
    rule: "Trabalhos em espaços confinados somente deverão ser realizados por profissionais capacitados e autorizados. Também são obrigatórios a emissão da permissão de entrada e o acompanhamento do vigia durante toda a atividade.",
    definition: "Área ou ambiente não projetado para ocupação humana contínua, com meios limitados de entrada e saída, que possua ou possa vir a possuir ventilação insuficiente, deficiência ou enriquecimento de oxigênio, ou material com potencial para engolfar ou afogar.",
    checks: [
      "Entrada somente com prévia autorização.",
      "Avaliações atmosféricas antes da entrada e monitoramento contínuo durante a atividade.",
      "Vigia durante a entrada, a permanência e a saída.",
      "Capacitação de supervisores de entrada, vigias, trabalhadores autorizados e equipes de resgate.",
    ],
    page: "p. 5–6",
  },
  {
    number: 4,
    title: "Veículos leves e equipamentos móveis",
    rule: "A operação de veículos leves ou de equipamentos móveis exige o uso do cinto de segurança para o motorista e passageiros. Durante a condução ou operação, é proibido utilizar o celular. Os limites de velocidade devem ser respeitados.",
    definition: "Veículos leves e equipamentos móveis nunca devem ser conduzidos sem o devido treinamento, autorização e dispositivos de segurança. Respeite o Plano de Trânsito.",
    checks: [
      "Inspeção e checklist no início de cada jornada ou na troca de condutor.",
      "Identificação pelo crachá ao assumir a condução.",
      "Nunca conduzir sob influência de álcool, drogas ou substâncias que diminuam a aptidão.",
      "Nunca utilizar telefone celular ou equipamento que desvie a atenção durante a condução.",
    ],
    page: "p. 6–7",
  },
  {
    number: 5,
    title: "Álcool e drogas",
    rule: "Nas instalações ou a serviço, todos devem exercer suas atividades sem a influência destas substâncias.",
    definition: "Todos devem exercer suas atividades sem a influência de álcool e/ou drogas.",
    checks: [
      "Exercer as atividades sem a influência de álcool e/ou drogas.",
      "Os testes toxicológicos devem ocorrer em ambiente discreto, sem exposição do colaborador.",
    ],
    page: "p. 7–8",
  },
  {
    number: 6,
    title: "Queda de choco",
    rule: "A entrada em frentes de lavra e desenvolvimento somente é permitida após a realização de inspeção formal que comprove a ausência de choco.",
    definition: "Choco designa toda rocha abalada no teto e nas laterais em aberturas subterrâneas, com risco de queda.",
    checks: [
      "Inspeção prévia da frente de serviço: piso, laterais e teto.",
      "Se houver choco ou bloco instável, isolar a área de influência até o tratamento ou abatimento.",
      "Todos que trabalham em minas subterrâneas devem estar atentos constantemente ao local de trabalho.",
    ],
    page: "p. 2 e 8–9",
  },
  {
    number: 7,
    title: "Cargas suspensas",
    rule: "Os equipamentos utilizados para içamento devem ser próprios para a atividade, devem ser inspecionados antes do uso com checklist e todos os itens devem estar em conformidade. As cargas críticas devem ser liberadas através da PPT e plano de rigging. A área de operação deve estar isolada e sinalizada.",
    definition: "É o processo de deslocar objetos, produtos ou materiais de um local para outro, podendo envolver carregamento, descarregamento e equipamentos de içamento.",
    checks: [
      "Inspeção do equipamento antes do uso, com checklist específico.",
      "Área isolada e sinalizada. É proibida a fita zebrada para isolamento.",
      "É proibido o posicionamento de pessoas sob carga suspensa.",
      "É proibida a interação (toque) de pessoas com a carga suspensa.",
    ],
    page: "p. 9–11",
  },
  {
    number: 8,
    title: "Proteção de máquinas",
    rule: "As proteções podem ser removidas somente com as máquinas e equipamentos bloqueados e em estado de energia zero. Ao final das atividades, as proteções devem ser recolocadas e fixadas adequadamente.",
    definition: "Nunca abrir ou desabilitar dispositivos de segurança. A proteção é uma barreira que previne exposição a algum perigo.",
    checks: [
      "Remover proteção somente com máquina bloqueada e em energia zero.",
      "Recolocar e fixar as proteções ao final da atividade.",
      "Nunca abrir ou desabilitar dispositivos de segurança.",
      "Quem opera, mantém ou inspeciona máquinas deve ter capacitação compatível com a função.",
    ],
    page: "p. 11–13",
  },
  {
    number: 9,
    title: "Substâncias químicas perigosas",
    rule: "Substâncias químicas perigosas devem ser manuseadas somente quando o empregado estiver utilizando os EPIs aprovados pelo SSMA. Todas devem estar na lista mestra de produtos autorizados. Os sistemas de segurança e proteção de tanques, cilindros e tubulações não podem ser alterados ou desabilitados.",
    definition: "Produtos perigosos são produtos que, devido às suas características, podem representar risco à saúde humana, ao meio ambiente e/ou às propriedades públicas ou privadas.",
    checks: [
      "Usar os EPIs aprovados pelo SSMA.",
      "Ler o rótulo e ter a FISPQ acessível antes de usar o material.",
      "É proibido comer ou beber enquanto manuseia produtos perigosos.",
      "Não alterar nem desabilitar sistemas de segurança de tanques, cilindros e tubulações.",
    ],
    page: "p. 13–14",
  },
  {
    number: 10,
    title: "Comunicação de acidentes",
    rule: "Todo acidente, independentemente de sua gravidade, deve ser comunicado.",
    definition: "Comunicar a ocorrência de forma assertiva, inicialmente verbal, com uso de telefone ou rádio, passando as informações necessárias.",
    checks: [
      "Comunicar em primeiro lugar ao departamento SSMA.",
      "Informar nome e cargo do informante e a forma de contato.",
      "Informar local, número de vítimas, gravidade e breve descrição do fato.",
    ],
    page: "p. 14–15",
  },
  {
    number: 11,
    title: "Autorização de trabalho",
    rule: "Para as atividades que envolvem riscos críticos de segurança, é obrigatório que todos os trabalhadores envolvidos tenham autorização formal.",
    definition: "Essas atividades são: bloqueio e isolamento de energias; cargas suspensas; escavação a céu aberto e subterrânea; espaço confinado; ferramentas manuais para motosserra e ignição a pólvora; trabalho a quente; substâncias químicas perigosas; metal líquido; trabalho em altura; sistemas pressurizados; veículos leves e equipamentos móveis e instalações elétricas.",
    checks: [
      "Realizar os treinamentos específicos e as reciclagens.",
      "Realizar os exames médicos indicados para cada atividade crítica.",
      "Executar atividade com risco crítico apenas com autorização para trabalho válida.",
    ],
    page: "p. 15–16",
  },
  {
    number: 12,
    title: "Avaliação de riscos",
    rule: "Antes de qualquer atividade, deve ser feita uma avaliação prévia e formal dos riscos.",
    definition: "Avaliação de riscos consiste na identificação de causas, consequências e medidas de controle associadas à situação dos riscos de um processo ou tarefa.",
    checks: [
      "APR para todas as atividades, com exceção das administrativas, as de supervisão, inspeções de área e visitas às unidades, quando não envolverem atividades críticas em que não haja interação com equipamentos, máquinas e/ou estruturas.",
      "Procedimentos para atividades rotineiras.",
      "PPT para atividades não rotineiras e de alto risco.",
      "Se as medidas de controle não estiverem disponíveis, formalizar junto ao líder imediato.",
    ],
    page: "p. 16–17",
  },
];

export const refusalGuide = {
  definition: "Direito de Recusa é um ato preventivo que assegura aos trabalhadores da Nexa, próprios e terceiros, o direito de não iniciar ou de interromper qualquer atividade de trabalho por considerar que ela envolva grave e iminente risco para a sua segurança e saúde ou de outras pessoas.",
  faleFacil: "O Fale Fácil registra e trata condições perigosas, comportamentos de risco, quase acidentes e direitos de recusa percebidos ou constatados pelos trabalhadores.",
  siclope: "A plataforma padrão da Nexa para registrar e gerenciar o Fale Fácil é o SICLOPE.",
  siclopeUrl: "https://nexa.siclope.com.br/",
  steps: [
    { title: "Pare ou não inicie", detail: "Não inicie ou interrompa a atividade quando considerar que ela envolve grave e iminente risco para a sua segurança e saúde ou de outras pessoas." },
    { title: "Comunique", detail: "A comunicação à supervisão ou coordenação deve ser imediata se o potencial de gravidade for igual ou superior a 5. Em caso de dúvida no preenchimento, peça ajuda ao líder imediato." },
    { title: "Registre", detail: "Reporte toda a informação por meio dos canais habilitados dentro da plataforma SICLOPE, no aplicativo móvel ou no computador." },
  ],
  workerDuties: [
    "Analisar continuamente as condições de trabalho do dia a dia.",
    "Reportar condição perigosa ou comportamento de risco pelo Fale Fácil e realizar as ações de bloqueio necessárias.",
    "Exercer o direito de recusa ao risco quando necessário.",
    "Reportar pelos canais habilitados do SICLOPE.",
  ],
  channels: [
    { title: "Computador", detail: "Registro direto no SICLOPE, com login e senha do usuário." },
    { title: "App Deviations", detail: "Registro pelo celular, também para usuários com login e senha." },
    { title: "QR Code da unidade", detail: "Pré-registro pelo celular, sem usuário e senha. A identificação do cadastrante é opcional." },
  ],
  leadership: "Supervisores devem apoiar a equipe e proporcionar os controles necessários em caso de direito de recusa. A liderança deve garantir o cumprimento deste procedimento.",
};

export const fatigueGuide = {
  definition: "Fadiga é a condição física ou mental de comprometimento do desempenho operacional, resultante de esforço excessivo, descanso insuficiente ou inadequações ergonômicas. Caracteriza-se pela diminuição da capacidade de resposta, atenção, raciocínio e vigilância.",
  corporate: "A diretriz corporativa aplica-se a todas as operações da Nexa onde o estado de alerta seja um fator crítico de risco. É obrigatória para trabalhadores diretos, contratados e terceiros que desempenhem funções críticas ou com exposição significativa à fadiga.",
  now: [
    { title: "Comunique agora", detail: "Na execução das atividades, comunique à sua liderança e/ou à SSO qualquer condição de fadiga ou sonolência que possa comprometer a segurança da condução." },
    { title: "Avise se o estado mudar", detail: "Comunique imediatamente à supervisão caso o seu estado funcional se altere ao longo do turno." },
    { title: "Não continue a tarefa crítica", detail: "Nenhum nível da organização poderá instruir um trabalhador a continuar uma tarefa quando tenha sido identificada fadiga que comprometa a segurança." },
  ],
  workerDuties: [
    "Conhecer, entender e cumprir as diretrizes do programa de controle de fadiga e atenção.",
    "Utilizar os equipamentos de telemetria de antifadiga conforme as orientações.",
    "Identificar-se pelo crachá ao assumir a condução do veículo e/ou equipamento.",
    "Reportar imediatamente à supervisão qualquer travamento ou irregularidade no equipamento de telemetria.",
    "Nunca conduzir veículo ou equipamento sob influência de álcool, drogas ou substâncias que diminuam a aptidão.",
    "É proibido o uso de telefone celular ou equipamento que desvie a atenção durante a condução.",
  ],
  prontos: [
    "A realização do teste do Sistema de Prontidão é obrigatória no início da jornada.",
    "Em caso de não realização ou realização incompleta do teste, o colaborador não estará apto para operar veículos ou equipamentos.",
    "A Central de Monitoramento verifica se todos os colaboradores realizaram o teste de prontidão no início de cada turno.",
    "O Anexo III é o termo de aptidão funcional: o empregado declara estar alerta e ciente de que deve comunicar imediatamente à supervisão se o estado funcional se alterar.",
    "O Anexo IV é o questionário de triagem Prontos, com avaliação geral, perceptiva, mental e motora.",
  ],
  journey: [
    "Para jornadas superiores a 4 horas e até 6 horas, é obrigatório um intervalo mínimo de 15 minutos.",
    "Para jornadas superiores a 6 horas, é obrigatório um intervalo mínimo de 1 hora, podendo ser estendido conforme acordo ou convenção coletiva.",
    "Descanso mínimo de 11 horas entre jornadas.",
    "Parada imediata em caso de fadiga detectada e envio para sala de ativação.",
  ],
  culture: "O reporte oportuno de condições de fadiga é gerenciado como medida preventiva de segurança, sob enfoque de cultura justa, sem represálias por reportes realizados de boa-fé.",
};
