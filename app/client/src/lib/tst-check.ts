export const TST_CHECK_PURPOSE =
  "Esta tela ajuda o TST a conferir a tarefa agora. Observe o campo, lembre a norma e vá ver o que ainda precisa estar garantido.";

export const TST_DEVICE_NOTICE =
  "Nada saiu deste aparelho. A anotação ficou só aqui, para você conferir a tarefa agora.";

export const TST_GAP_NOTE =
  "Você marcou que esta barreira não pode ser mostrada agora. A anotação ficou só neste aparelho.";

export const TST_STOP_RULE =
  "Se uma barreira crítica não estiver presente, compatível, compreendida ou demonstrável, a atividade não deve ser tratada como controlada. Confira no campo o que ainda precisa estar garantido. A anotação desta verificação fica neste aparelho.";

export const TST_TRAVOU_HEADING = "Anotar neste aparelho";

export const TST_TRAVOU_INTRO =
  "Guarde o motivo neste aparelho. Depois volte ao campo e faça a conferência indicada acima.";

export const CONTROL_FIELD_CHECK: Record<string, string> = {
  "altura-analise": "No campo, confira se a análise de risco está no local e se a equipe leu antes de subir.",
  "altura-sistema": "No campo, confira se quem está acima de 2,00 m usa proteção coletiva ou cinturão ligado a um sistema compatível.",
  "altura-ancoragem": "No campo, confira se o ponto de ancoragem está identificado, íntegro e é o previsto para aquele sistema.",
  "altura-objetos": "No campo, confira se a área abaixo está isolada e se ferramentas ou materiais em altura estão contidos.",
  "altura-resgate": "No campo, confira se há meio de resgate definido para aquela frente e se a equipe sabe como acioná-lo.",
  "confinado-pet": "No campo, confira se a permissão de entrada está emitida, vigente e no local da entrada.",
  "confinado-atmosfera": "No campo, confira se a atmosfera foi medida antes da entrada e se o monitoramento continua enquanto houver pessoa dentro.",
  "confinado-vigia": "No campo, confira se há vigia na entrada durante a entrada, a permanência e a saída.",
  "confinado-isolamento": "No campo, confira se energia, produto e movimento que possam atingir o espaço estão isolados e bloqueados.",
  "confinado-resgate": "No campo, confira se o meio de resgate está definido e se ninguém entra para resgatar sem o procedimento previsto.",
  "cargas-equipamento": "No campo, confira se guindaste, talha, cintas e ganchos foram inspecionados e estão sem dano aparente.",
  "cargas-plano": "No campo, confira se peso, ponto de pega e trajetória da carga estão definidos antes de suspender.",
  "cargas-isolamento": "No campo, confira se a área sob e ao redor da carga está isolada e sinalizada.",
  "cargas-pessoas": "No campo, confira se não há pessoa sob a carga nem toque na carga enquanto ela estiver suspensa.",
  "cargas-sinal": "No campo, confira se há um sinaleiro identificado e se a comunicação com o operador está combinada.",
  "energias-fontes": "No campo, confira se todas as fontes de energia da intervenção estão identificadas antes do bloqueio.",
  "energias-bloqueio": "No campo, confira se cada executante aplicou o próprio cadeado e a identificação no ponto de bloqueio.",
  "energias-zero": "No campo, confira se o teste de energia zero foi feito e se ainda há energia que impeça o início.",
  "energias-residual": "No campo, confira se pressão, gravidade, mola ou carga residual foram dissipadas ou contidas.",
  "moveis-autorizacao": "No campo, confira se o operador tem autorização e habilitação compatíveis com o equipamento em uso.",
  "moveis-inspecao": "No campo, confira se a inspeção do equipamento foi feita no início do uso e se algum item de segurança falhou.",
  "moveis-segregacao": "No campo, confira se pedestres estão fora da trajetória e da zona de giro ou de ré do equipamento.",
  "moveis-cinto": "No campo, confira se o cinto está afivelado e se alarme de ré, luzes e buzina funcionam quando o equipamento se move.",
  "veiculos-habilitacao": "No campo, confira se o condutor tem habilitação válida e autorização para circular naquela área.",
  "veiculos-cinto": "No campo, confira se condutor e passageiros estão com cinto afivelado durante o deslocamento.",
  "veiculos-velocidade": "No campo, confira se o veículo circula na velocidade da via e respeita a preferência de pessoas e equipamentos.",
  "veiculos-celular": "No campo, confira se o condutor deixa o celular e qualquer outro aparelho de lado durante a condução.",
  "explosivos-blaster": "No campo, confira se quem manuseia ou detona explosivo está habilitado e se a operação tem responsável identificado.",
  "explosivos-paiol": "No campo, confira se o material permanece controlado, identificado e só sai para o uso previsto daquela frente.",
  "explosivos-isolamento": "No campo, confira se a área de influência está isolada e se as pessoas foram retiradas antes da detonação.",
  "explosivos-retorno": "No campo, confira se ninguém retorna à frente antes da liberação após a detonação e a verificação de falha.",
  "eletricidade-desenergizar": "No campo, confira se a intervenção ocorre com a instalação desenergizada, salvo trabalho autorizado em tensão.",
  "eletricidade-bloqueio": "No campo, confira se o circuito está bloqueado e se a ausência de tensão foi testada antes do contato.",
  "eletricidade-autorizacao": "No campo, confira se quem executa o serviço elétrico está autorizado e se a autorização cobre aquela instalação.",
  "eletricidade-isolamento": "No campo, confira se a área está isolada e se partes vivas próximas estão protegidas contra contato acidental.",
  "quimicos-identificacao": "No campo, confira se o recipiente tem identificação legível do produto antes do manuseio.",
  "quimicos-ficha": "No campo, confira se a ficha de informação do produto está acessível no local de uso.",
  "quimicos-compatibilidade": "No campo, confira se produtos incompatíveis estão separados no armazenamento e no manuseio.",
  "quimicos-contencao": "No campo, confira se há contenção para vazamento e se a proteção exigida pela ficha está em uso.",
  "pressurizados-despressurizar": "No campo, confira se a pressão foi aliviada e conferida antes de abrir linha, vaso ou conexão.",
  "pressurizados-bloqueio": "No campo, confira se válvulas e fontes que possam repressurizar o trecho estão bloqueadas e identificadas.",
  "pressurizados-alivio": "No campo, confira se o dispositivo de alívio está instalado, sem bloqueio indevido e sem dano aparente.",
  "pressurizados-isolamento": "No campo, confira se as pessoas estão fora da linha de jato e da área de risco enquanto o sistema é aliviado ou testado.",
  "macico-inspecao": "No campo, confira se teto, laterais e piso da frente foram inspecionados e se há bloco solto aparente.",
  "macico-isolamento": "No campo, confira se o trecho com choco ou instabilidade está isolado até o tratamento.",
  "macico-saneamento": "No campo, confira se o bloco solto foi abatido ou se o suporte previsto está instalado antes do trabalho na frente.",
  "macico-acesso": "No campo, confira se ninguém permanece sob teto não inspecionado ou não tratado.",
  "avalanche-agua": "No campo, confira se a frente foi observada quanto a surgência de água, lama ou material antes do avanço.",
  "avalanche-isolamento": "No campo, confira se a área com sinal de avalanche ou inundação está isolada e sem avanço.",
  "avalanche-fuga": "No campo, confira se a equipe da frente sabe a rota de fuga e o ponto de encontro daquela área.",
  "avalanche-comunicacao": "No campo, confira se qualquer surgência anormal foi comunicada e se o trabalho na frente parou até a avaliação.",
  "explosao-fontes": "No campo, confira se trabalho a quente, combustível e equipamento com risco de fogo seguem o controle definido para o local.",
  "explosao-combate": "No campo, confira se há meio de combate a princípio de incêndio acessível e em condição de uso na área.",
  "explosao-fuga": "No campo, confira se a rota de fuga da frente está livre e conhecida pela equipe.",
  "explosao-alarme": "No campo, confira se a equipe sabe como alarmar e abandonar a área se houver fumaça ou fogo.",
  "gaseificacao-medicao": "No campo, confira se a atmosfera da frente foi medida antes da entrada e se o monitoramento segue durante a atividade.",
  "gaseificacao-ventilacao": "No campo, confira se o fluxo de ar da frente está presente e se a ventilação prevista está operando.",
  "gaseificacao-impedimento": "No campo, confira se a medição está na faixa aceitável e se ninguém permanece na frente quando ela sai dessa faixa.",
  "gaseificacao-fuga": "No campo, confira se quem entra na mina subterrânea porta a máscara de fuga junto ao corpo.",
  "nexa-moveis-autorizacao": "No campo, confira se só pessoa formalmente autorizada opera o equipamento e se a identificação validada pela unidade está visível.",
  "nexa-moveis-inspecao": "No campo, confira se o equipamento teve inspeção diária antes do uso e se algum item de segurança falhou.",
  "nexa-moveis-cinto": "No campo, confira se o cinto de três pontos está em uso e se alarme de ré, buzina e iluminação funcionam no deslocamento.",
  "nexa-moveis-segregacao": "No campo, confira se a circulação segue o plano de tráfego e se as pessoas ficam fora da trajetória e da zona de operação.",
  "nexa-moveis-habilitacao": "No campo, confira se o operador tem licença válida e compatível com o equipamento.",
};

export function shortRuleSource(sourceLabel: string, sourceKind: "norma_geral" | "nexa") {
  if (sourceKind === "nexa") return sourceLabel;
  return sourceLabel.match(/NR\s*\d+/i)?.[0] ?? sourceLabel;
}

export function controlRuleReminder(
  sourceLabel: string,
  sourceKind: "norma_geral" | "nexa",
  criterion: string,
) {
  const source = shortRuleSource(sourceLabel, sourceKind);
  if (sourceKind === "nexa") {
    return `Lembre o padrão (${source}): ${criterion}`;
  }
  return `Lembre a regra da ${source}: ${criterion}`;
}

export function controlGoCheck(controlId: string) {
  return CONTROL_FIELD_CHECK[controlId] ?? "No campo, confira o que esta barreira exige agora.";
}

export function tstTravouCopyLooksLikeHandoff(text: string) {
  return /encaminh|fila|dono|prazo|responsável definido|ainda não chegou a uma pessoa|canal oficial|texto pronto para copiar/i.test(
    text,
  );
}
