export type GeneralStandardControl = {
  id: string;
  title: string;
  criterion: string;
};

export type GeneralStandard = {
  activityId: string;
  nr: string;
  nrTitle: string;
  severeEvent: string;
  controls: GeneralStandardControl[];
};

export const GENERAL_STANDARD_NOTICE =
  "Norma geral de teste. Este texto não é regra da Nexa. A fonte Nexa desta atividade ainda não entrou no acervo.";

export const generalStandards: Record<string, GeneralStandard> = {
  altura: {
    activityId: "altura",
    nr: "NR 35",
    nrTitle: "Trabalho em altura",
    severeEvent: "Queda de pessoa ou de objeto de nível diferente, com potencial de morte ou lesão grave.",
    controls: [
      {
        id: "altura-analise",
        title: "Análise de risco da atividade em altura",
        criterion: "A análise de risco da tarefa está no local, cobre o trabalho em altura e foi lida pela equipe antes de subir.",
      },
      {
        id: "altura-sistema",
        title: "Sistema de proteção contra quedas em uso",
        criterion: "Quem está acima de 2,00 m usa proteção coletiva ou cinturão ligado a um sistema contra quedas compatível.",
      },
      {
        id: "altura-ancoragem",
        title: "Ponto de ancoragem identificado",
        criterion: "O ponto de ancoragem está identificado, íntegro e é o ponto previsto para aquele sistema.",
      },
      {
        id: "altura-objetos",
        title: "Área abaixo isolada contra queda de objetos",
        criterion: "A área de projeção está isolada e ferramentas ou materiais em altura estão contidos.",
      },
      {
        id: "altura-resgate",
        title: "Meio de resgate definido",
        criterion: "Há meio de resgate definido para aquela frente e a equipe sabe como acioná-lo.",
      },
    ],
  },
  confinado: {
    activityId: "confinado",
    nr: "NR 33",
    nrTitle: "Espaços confinados",
    severeEvent: "Atmosfera perigosa, deficiência de oxigênio, engolfamento ou aprisionamento em espaço confinado, com potencial de morte.",
    controls: [
      {
        id: "confinado-pet",
        title: "Permissão de entrada emitida",
        criterion: "A permissão de entrada e trabalho está emitida, vigente e no local da entrada.",
      },
      {
        id: "confinado-atmosfera",
        title: "Atmosfera avaliada e monitorada",
        criterion: "A atmosfera foi medida antes da entrada e o monitoramento continua enquanto houver pessoa dentro.",
      },
      {
        id: "confinado-vigia",
        title: "Vigia presente na entrada",
        criterion: "Há vigia na entrada durante a entrada, a permanência e a saída, sem abandonar o posto.",
      },
      {
        id: "confinado-isolamento",
        title: "Energias e produtos isolados",
        criterion: "Fontes de energia, produto e movimento que possam atingir o espaço estão isoladas e bloqueadas.",
      },
      {
        id: "confinado-resgate",
        title: "Resgate preparado sem entrada improvisada",
        criterion: "O meio de resgate está definido e ninguém entra para resgatar sem o procedimento previsto.",
      },
    ],
  },
  cargas: {
    activityId: "cargas",
    nr: "NR 11",
    nrTitle: "Transporte, movimentação, armazenagem e manuseio de materiais",
    severeEvent: "Queda, tombamento ou esmagamento por carga suspensa, com potencial de morte.",
    controls: [
      {
        id: "cargas-equipamento",
        title: "Equipamento e acessórios inspecionados",
        criterion: "Guindaste, talha, cintas e ganchos foram inspecionados antes do içamento e estão sem dano aparente.",
      },
      {
        id: "cargas-plano",
        title: "Içamento planejado para aquela carga",
        criterion: "Peso, ponto de pega e trajetória da carga estão definidos antes de suspender.",
      },
      {
        id: "cargas-isolamento",
        title: "Área de içamento isolada",
        criterion: "A área sob e ao redor da carga está isolada e sinalizada.",
      },
      {
        id: "cargas-pessoas",
        title: "Ninguém sob a carga suspensa",
        criterion: "Não há pessoa sob a carga nem toque na carga enquanto ela estiver suspensa.",
      },
      {
        id: "cargas-sinal",
        title: "Sinaleiro identificado",
        criterion: "Há um sinaleiro identificado e a comunicação com o operador está combinada.",
      },
    ],
  },
  energias: {
    activityId: "energias",
    nr: "NR 10",
    nrTitle: "Segurança em instalações e serviços em eletricidade, com bloqueio de energias perigosas",
    severeEvent: "Liberação inesperada de energia elétrica, mecânica, hidráulica, pneumática ou residual, com potencial de morte.",
    controls: [
      {
        id: "energias-fontes",
        title: "Fontes de energia identificadas",
        criterion: "Todas as fontes de energia da intervenção estão identificadas antes do bloqueio.",
      },
      {
        id: "energias-bloqueio",
        title: "Bloqueio individual aplicado",
        criterion: "Cada executante aplicou o próprio cadeado e a identificação no ponto de bloqueio.",
      },
      {
        id: "energias-zero",
        title: "Estado de energia zero testado",
        criterion: "O teste de energia zero foi feito e o resultado impede o início se ainda houver energia.",
      },
      {
        id: "energias-residual",
        title: "Energia residual dissipada",
        criterion: "Pressão, gravidade, mola ou carga residual foram dissipadas ou contidas antes da intervenção.",
      },
    ],
  },
  moveis: {
    activityId: "moveis",
    nr: "NR 11",
    nrTitle: "Transporte, movimentação, armazenagem e manuseio de materiais",
    severeEvent: "Atropelamento, colisão ou tombamento envolvendo equipamento móvel e pessoas, com potencial de morte.",
    controls: [
      {
        id: "moveis-autorizacao",
        title: "Operador autorizado para aquele equipamento",
        criterion: "O operador tem autorização e habilitação compatíveis com o equipamento em uso.",
      },
      {
        id: "moveis-inspecao",
        title: "Inspeção antes do uso",
        criterion: "A inspeção do equipamento foi feita no início do uso e item de segurança falho impede a operação.",
      },
      {
        id: "moveis-segregacao",
        title: "Pessoas fora da zona de operação",
        criterion: "Pedestres estão fora da trajetória e da zona de giro ou de ré do equipamento.",
      },
      {
        id: "moveis-cinto",
        title: "Cinto e dispositivos de alerta em uso",
        criterion: "O cinto está afivelado e alarme de ré, luzes e buzina funcionam quando o equipamento se move.",
      },
    ],
  },
  veiculos: {
    activityId: "veiculos",
    nr: "NR 11",
    nrTitle: "Circulação de veículos em área operacional",
    severeEvent: "Colisão, atropelamento ou saída de pista de veículo automotor, com potencial de morte.",
    controls: [
      {
        id: "veiculos-habilitacao",
        title: "Condutor habilitado e autorizado",
        criterion: "O condutor tem habilitação válida e autorização para circular naquela área.",
      },
      {
        id: "veiculos-cinto",
        title: "Cinto de segurança em todos os ocupantes",
        criterion: "Condutor e passageiros estão com cinto afivelado durante o deslocamento.",
      },
      {
        id: "veiculos-velocidade",
        title: "Velocidade e preferência da via respeitadas",
        criterion: "O veículo circula na velocidade da via e respeita a preferência de pessoas e equipamentos.",
      },
      {
        id: "veiculos-celular",
        title: "Atenção exclusiva à condução",
        criterion: "O condutor não usa celular nem outro aparelho que desvie a atenção durante a condução.",
      },
    ],
  },
  explosivos: {
    activityId: "explosivos",
    nr: "NR 19",
    nrTitle: "Explosivos",
    severeEvent: "Detonação não controlada, projeção de fragmentos ou falha de isolamento da área de fogo, com potencial de morte.",
    controls: [
      {
        id: "explosivos-blaster",
        title: "Manuseio por pessoa habilitada",
        criterion: "Quem manuseia ou detona explosivo está habilitado e a operação tem responsável identificado.",
      },
      {
        id: "explosivos-paiol",
        title: "Explosivo sob controle até o uso",
        criterion: "O material permanece controlado, identificado e só sai para o uso previsto daquela frente.",
      },
      {
        id: "explosivos-isolamento",
        title: "Área de fogo isolada e evacuada",
        criterion: "A área de influência está isolada e as pessoas foram retiradas antes da detonação.",
      },
      {
        id: "explosivos-retorno",
        title: "Retorno só após liberação",
        criterion: "Ninguém retorna à frente antes da liberação após a detonação e a verificação de falha.",
      },
    ],
  },
  eletricidade: {
    activityId: "eletricidade",
    nr: "NR 10",
    nrTitle: "Segurança em instalações e serviços em eletricidade",
    severeEvent: "Choque elétrico, arco elétrico ou queimadura por contato com instalação energizada, com potencial de morte.",
    controls: [
      {
        id: "eletricidade-desenergizar",
        title: "Instalação desenergizada quando a tarefa exige",
        criterion: "A intervenção em parte elétrica ocorre com a instalação desenergizada, salvo trabalho autorizado em tensão.",
      },
      {
        id: "eletricidade-bloqueio",
        title: "Bloqueio e teste de ausência de tensão",
        criterion: "O circuito está bloqueado e a ausência de tensão foi testada antes do contato.",
      },
      {
        id: "eletricidade-autorizacao",
        title: "Pessoa autorizada para o serviço elétrico",
        criterion: "Quem executa o serviço elétrico está autorizado e a autorização cobre aquela instalação.",
      },
      {
        id: "eletricidade-isolamento",
        title: "Área isolada e partes vivas protegidas",
        criterion: "A área está isolada e partes vivas próximas estão protegidas contra contato acidental.",
      },
    ],
  },
  quimicos: {
    activityId: "quimicos",
    nr: "NR 26",
    nrTitle: "Sinalização de segurança e produtos químicos",
    severeEvent: "Exposição, vazamento, reação incompatível ou queimadura por produto químico perigoso, com potencial de morte ou lesão grave.",
    controls: [
      {
        id: "quimicos-identificacao",
        title: "Produto identificado no recipiente",
        criterion: "O recipiente tem identificação legível do produto antes do manuseio.",
      },
      {
        id: "quimicos-ficha",
        title: "Ficha de informação acessível",
        criterion: "A ficha de informação do produto está acessível no local de uso.",
      },
      {
        id: "quimicos-compatibilidade",
        title: "Incompatíveis separados",
        criterion: "Produtos incompatíveis não estão armazenados nem manuseados juntos.",
      },
      {
        id: "quimicos-contencao",
        title: "Contenção e proteção no manuseio",
        criterion: "Há contenção para vazamento e a proteção exigida pela ficha está em uso.",
      },
    ],
  },
  pressurizados: {
    activityId: "pressurizados",
    nr: "NR 13",
    nrTitle: "Caldeiras, vasos de pressão, tubulações e tanques metálicos de armazenamento",
    severeEvent: "Ruptura, vazamento ou jato de fluido sob pressão, com potencial de morte.",
    controls: [
      {
        id: "pressurizados-despressurizar",
        title: "Sistema despressurizado antes da intervenção",
        criterion: "A pressão foi aliviada e conferida antes de abrir linha, vaso ou conexão.",
      },
      {
        id: "pressurizados-bloqueio",
        title: "Bloqueio das fontes de pressão",
        criterion: "Válvulas e fontes que possam repressurizar o trecho estão bloqueadas e identificadas.",
      },
      {
        id: "pressurizados-alivio",
        title: "Dispositivo de alívio presente e livre",
        criterion: "O dispositivo de alívio está instalado, sem bloqueio indevido e sem dano aparente.",
      },
      {
        id: "pressurizados-isolamento",
        title: "Área isolada na despressurização",
        criterion: "Pessoas estão fora da linha de jato e da área de risco enquanto o sistema é aliviado ou testado.",
      },
    ],
  },
  macico: {
    activityId: "macico",
    nr: "NR 22",
    nrTitle: "Segurança e saúde ocupacional na mineração",
    severeEvent: "Queda de bloco, choco ou ruptura do maciço, com potencial de soterramento e morte.",
    controls: [
      {
        id: "macico-inspecao",
        title: "Frente inspecionada antes da entrada",
        criterion: "Teto, laterais e piso da frente foram inspecionados e a entrada só ocorre sem bloco solto aparente.",
      },
      {
        id: "macico-isolamento",
        title: "Área instável isolada",
        criterion: "Trecho com choco ou instabilidade está isolado até o tratamento.",
      },
      {
        id: "macico-saneamento",
        title: "Saneamento ou suporte conforme a condição",
        criterion: "Bloco solto foi abatido ou o suporte previsto está instalado antes do trabalho na frente.",
      },
      {
        id: "macico-acesso",
        title: "Acesso só após liberação da frente",
        criterion: "Ninguém permanece sob teto não inspecionado ou não tratado.",
      },
    ],
  },
  avalanche: {
    activityId: "avalanche",
    nr: "NR 22",
    nrTitle: "Segurança e saúde ocupacional na mineração",
    severeEvent: "Avalanche de material ou inundação súbita em frente subterrânea, com potencial de soterramento, afogamento e morte.",
    controls: [
      {
        id: "avalanche-agua",
        title: "Sinais de água ou lama verificados",
        criterion: "A frente foi observada quanto a surgência de água, lama ou material antes do avanço.",
      },
      {
        id: "avalanche-isolamento",
        title: "Frente suspeita isolada",
        criterion: "Área com sinal de avalanche ou inundação está isolada e sem avanço.",
      },
      {
        id: "avalanche-fuga",
        title: "Rota de fuga conhecida",
        criterion: "A equipe da frente sabe a rota de fuga e o ponto de encontro daquela área.",
      },
      {
        id: "avalanche-comunicacao",
        title: "Comunicação da condição anormal",
        criterion: "Qualquer surgência anormal é comunicada e o trabalho na frente para até a avaliação.",
      },
    ],
  },
  "explosao-sub": {
    activityId: "explosao-sub",
    nr: "NR 22",
    nrTitle: "Segurança e saúde ocupacional na mineração",
    severeEvent: "Explosão ou incêndio em área subterrânea, com fumaça, perda de visibilidade e potencial de morte.",
    controls: [
      {
        id: "explosao-fontes",
        title: "Fontes de ignição controladas",
        criterion: "Trabalho a quente, combustível e equipamento com risco de fogo na frente seguem o controle definido para o local.",
      },
      {
        id: "explosao-combate",
        title: "Meio de combate disponível na frente",
        criterion: "Há meio de combate a princípio de incêndio acessível e em condição de uso na área.",
      },
      {
        id: "explosao-fuga",
        title: "Rota de fuga desobstruída",
        criterion: "A rota de fuga da frente está livre e conhecida pela equipe.",
      },
      {
        id: "explosao-alarme",
        title: "Alarme e abandono combinados",
        criterion: "A equipe sabe como alarmar e abandonar a área se houver fumaça ou fogo.",
      },
    ],
  },
  gaseificacao: {
    activityId: "gaseificacao",
    nr: "NR 22",
    nrTitle: "Segurança e saúde ocupacional na mineração",
    severeEvent: "Acúmulo de gás tóxico, inflamável ou deficiência de oxigênio em frente subterrânea, com potencial de morte.",
    controls: [
      {
        id: "gaseificacao-medicao",
        title: "Gases medidos antes e durante o trabalho",
        criterion: "A atmosfera da frente foi medida antes da entrada e o monitoramento segue durante a atividade.",
      },
      {
        id: "gaseificacao-ventilacao",
        title: "Ventilação da frente em funcionamento",
        criterion: "O fluxo de ar da frente está presente e a ventilação prevista está operando.",
      },
      {
        id: "gaseificacao-impedimento",
        title: "Condição impeditiva respeitada",
        criterion: "Se a medição sair da faixa aceitável, ninguém permanece na frente.",
      },
      {
        id: "gaseificacao-fuga",
        title: "Máscara de fuga portada",
        criterion: "Quem entra na mina subterrânea porta a máscara de fuga junto ao corpo.",
      },
    ],
  },
};

export function getGeneralStandard(activityId: string) {
  return generalStandards[activityId] ?? null;
}
