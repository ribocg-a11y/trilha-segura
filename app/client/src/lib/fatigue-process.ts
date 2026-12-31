export const fatiguePulse = [
  { id: "prontos", moment: "comeco", label: "Prontos", hint: "Antes de operar" },
  { id: "camera", moment: "operacao", label: "Câmera", hint: "No trabalho" },
  { id: "alerta", moment: "alerta", label: "Alerta", hint: "Tratar na hora" },
  { id: "volta", moment: "alerta", label: "Volta", hint: "Apto ou restrito" },
] as const;

export const fatigueEligibleStages = [
  { title: "1ª etapa", text: "Caminhões extra pesados da mina e caminhões e equipamentos do beneficiamento." },
  { title: "2ª etapa", text: "Ônibus interno, comboio, carregamento, outros equipamentos do beneficiamento, Central e bombeiro civil." },
  { title: "3ª etapa", text: "Equipamentos da mina, concreto, sondas, elétrica, topografia, SSO, geomecânica, manutenção e usina." },
  { title: "4ª etapa", text: "Manutenção em NR-10 e NR-35, e equipagem da operação de mina." },
] as const;

export const fatigueCameraStates = [
  { id: "pre", title: "Pré-Fadiga", tone: "atencao", signal: "Baixa atenção, mão no rosto, distração ou bocejo." },
  { id: "reduzido", title: "Alerta Reduzido", tone: "reduzido", signal: "Olhos fechados por 1,5 segundo." },
  { id: "comprometido", title: "Alerta Comprometido", tone: "comprometido", signal: "Olhos fechados por 2 segundos." },
] as const;

export const fatigueCameraSafety = {
  title: "A câmera também vê",
  lead: "Além da fadiga, o sistema monitora:",
  items: ["Cinto de segurança", "Celular", "Velocidade", "Câmera tampada ou obstruída"],
  after: "Esses eventos são descumprimento de segurança. Seguem na hora para a liderança, diferente do alerta de fadiga.",
} as const;

export const fatigueAlertPaths = [
  {
    id: "leve",
    title: "Pré-Fadiga ou Reduzido",
    tone: "atencao",
    who: "A Central chama o líder",
    steps: [
      { who: "Central", does: "Confirma o alerta e aciona o líder na hora." },
      { who: "Líder", does: "Manda você à Sala de Ativação mais próxima, com o próprio equipamento." },
      { who: "Você", does: "Faz o circuito da sala e o Prontos de novo." },
      { who: "Central", does: "Diz ao líder se você está apto. Se ficar bloqueado, só volta para atividade não crítica." },
    ],
  },
  {
    id: "grave",
    title: "Alerta Comprometido",
    tone: "comprometido",
    who: "A Central chama você no rádio",
    steps: [
      { who: "Central", does: "Fala com você no rádio assim que o alerta aparece." },
      { who: "Você", does: "Para o equipamento em local seguro." },
      { who: "Líder", does: "Conduz você à Sala de Ativação mais próxima." },
      { who: "Central", does: "Depois do circuito e do novo Prontos, informa se você está apto." },
    ],
  },
  {
    id: "seguranca",
    title: "Cinto, celular, velocidade ou câmera",
    tone: "seguranca",
    who: "Vai para a liderança",
    steps: [
      { who: "Câmera", does: "Registra o descumprimento, além da fadiga." },
      { who: "Central", does: "Separa esse alerta da fadiga." },
      { who: "Liderança", does: "Recebe o caso na hora e trata." },
    ],
  },
] as const;

export const fatigueActors = [
  { id: "voce", title: "Você", does: "Faz o Prontos, testa a câmera, avisa se o sono chegar e para se o rádio pedir." },
  { id: "lider", title: "Líder", does: "Garante o teste do dia e leva você à Sala de Ativação quando houver alerta." },
  { id: "central", title: "Central", does: "Confere o Prontos, bloqueia quem faltou, vê a câmera e diz quem pode voltar." },
  { id: "sala", title: "Sala", does: "Reativa você no circuito. Sem aptidão no fim, a atividade crítica para." },
  { id: "saude", title: "Saúde", does: "Entra quando o Prontos altera ou a sala não libera. O médico decide a aptidão." },
] as const;
