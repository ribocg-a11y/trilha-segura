export type ClarifyOption = { id: string; label: string };

export type DialogueSlots = {
  intent?: string;
  process?: string;
  place?: string;
  confined?: string;
  height?: string;
};

export type DialogueLayer = {
  id: string;
  label: string;
  done: boolean;
};

export type DialogueState = {
  original: string;
  text: string;
  slots: DialogueSlots;
  asked: string[];
  notes: string[];
};

export type BuiltAnswer = {
  key: string;
  label: string;
  answer: string;
  action: string;
  type: string;
  checks: string[];
  source: {
    title: string;
    page: string;
    revision: string;
    validity: string;
    owner: string;
    status: "recebida" | "piloto" | "pendente";
    path?: string;
  };
};

type StepMeta = {
  layers: DialogueLayer[];
  understood: string[];
};

export type DialogueStep =
  | ({ kind: "confirm-term"; prompt: string; reason: string; typed: string; suggestion: string; options: ClarifyOption[] } & StepMeta)
  | ({ kind: "ask"; prompt: string; reason: string; slot: keyof DialogueSlots; options: ClarifyOption[] } & StepMeta)
  | ({ kind: "ready"; understood: string[]; answer: BuiltAnswer; layers: DialogueLayer[] })
  | ({ kind: "gap"; prompt: string; reason: string } & StepMeta);

const VOCABULARY = [
  "oxicorte",
  "oxiacetileno",
  "solda",
  "eletrica",
  "esmerilhamento",
  "esmerilhadeira",
  "lixadeira",
  "aquecimento",
  "macarico",
  "altura",
  "confinado",
  "relatorio",
  "evidencias",
  "mensal",
  "atestado",
  "vencido",
];

const HOT_WORK_SOURCE = {
  title: "PGU-VZ-HSM-SST-015-PT — Trabalhos a Quente",
  page: "p. 2–6",
  revision: "2.2 · cópia não controlada recebida",
  validity: "Ainda fora do acervo publicado do App",
  owner: "SST Vazante · publicação pendente",
  status: "pendente" as const,
};

function normalize(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function distance(a: string, b: string) {
  const rows = Array.from({ length: a.length + 1 }, (_, index) => [index]);
  for (let column = 1; column <= b.length; column += 1) rows[0][column] = column;
  for (let row = 1; row <= a.length; row += 1) {
    for (let column = 1; column <= b.length; column += 1) {
      rows[row][column] = Math.min(
        rows[row - 1][column] + 1,
        rows[row][column - 1] + 1,
        rows[row - 1][column - 1] + (a[row - 1] === b[column - 1] ? 0 : 1),
      );
    }
  }
  return rows[a.length][b.length];
}

function words(text: string) {
  return normalize(text).split(" ").filter((word) => word.length >= 4);
}

export function findUncertainTerm(text: string) {
  for (const word of words(text)) {
    if (VOCABULARY.includes(word)) continue;
    const suggestion = VOCABULARY.find((term) => {
      const limit = term.length >= 7 ? 2 : 1;
      return distance(word, term) > 0 && distance(word, term) <= limit;
    });
    if (suggestion) return { typed: word, suggestion };
  }
  return null;
}

function detectIntent(text: string) {
  const value = normalize(text);
  if (/(prazo|relatorio|evidencia|mensal)/.test(value)) return "prazo";
  if (/(aso|atestado|exame ocupacional)/.test(value)) return "aso";
  if (/(risco|desvio|direito de recusa)/.test(value)) return "risco";
  if (/(oxicorte|oxiacetileno|solda|esmerilh|lixadeira|aquecimento|macarico|trabalho a quente|quente)/.test(value)) return "quente";
  if (/(altura|andaime|pta|pemt)/.test(value)) return "altura";
  if (/(confinado)/.test(value)) return "confinado";
  return "indefinido";
}

function detectProcess(text: string) {
  const value = normalize(text);
  if (/(oxicorte|corte a gas)/.test(value) && !/solda eletr/.test(value) && !/oxiacetileno|solda a gas|solda com macarico/.test(value)) return "oxicorte";
  if (/solda eletr/.test(value) || /soldagem eletr/.test(value)) return "solda-eletrica";
  if (/oxiacetileno|solda a gas|solda com macarico/.test(value)) return "solda-oxi";
  if (/esmerilh|lixadeira/.test(value)) return "esmerilhamento";
  if (/aquecimento/.test(value)) return "aquecimento";
  if (/\bmacarico\b/.test(value) && !/solda/.test(value)) return "oxicorte";
  return undefined;
}

function detectPlace(text: string) {
  const value = normalize(text);
  const hits: string[] = [];
  if (/(area (ja )?destinad|area designada|oficina autorizada|local destinado)/.test(value) && !/fora/.test(value)) hits.push("designada");
  if (/(fora da area|fora da oficina|nao e area designada|fora do local destinado)/.test(value)) hits.push("fora");
  if (/(inflamavel|area classificada|classificada)/.test(value)) hits.push("inflamavel");
  if (/(ainda nao sei o local|nao sei o local|nao sei onde)/.test(value)) hits.push("nao-sei");
  return hits.length === 1 ? hits[0] : undefined;
}

function detectYesNo(text: string) {
  const value = normalize(text);
  if (/(nao sei|ainda nao sei)/.test(value)) return "nao-sei";
  const hasNo = /\bnao\b/.test(value);
  const hasYes = /\bsim\b/.test(value);
  if (hasNo && !hasYes) return "nao";
  if (hasYes && !hasNo) return "sim";
  return undefined;
}

function understoodLabels(state: DialogueState) {
  const labels: string[] = [`Pergunta original: ${state.original}`];
  if (state.slots.process === "oxicorte") labels.push("Processo: oxicorte");
  if (state.slots.process === "solda-eletrica") labels.push("Processo: solda elétrica");
  if (state.slots.process === "solda-oxi") labels.push("Processo: solda oxiacetileno");
  if (state.slots.process === "esmerilhamento") labels.push("Processo: esmerilhamento");
  if (state.slots.process === "aquecimento") labels.push("Processo: aquecimento");
  if (state.slots.place === "designada") labels.push("Local: área destinada a trabalho a quente");
  if (state.slots.place === "fora") labels.push("Local: fora da área designada");
  if (state.slots.place === "inflamavel") labels.push("Local: inflamável ou área classificada");
  if (state.slots.confined === "sim") labels.push("Espaço confinado: sim");
  if (state.slots.confined === "nao") labels.push("Espaço confinado: não");
  if (state.slots.height === "sim") labels.push("Acima da superfície: sim");
  if (state.slots.height === "nao") labels.push("Acima da superfície: não");
  if (state.notes.length > 0) labels.push(`Explicação: ${state.notes[state.notes.length - 1]}`);
  return labels;
}

function layersFor(state: DialogueState, current?: string): DialogueLayer[] {
  const intent = state.slots.intent ?? detectIntent(state.text);
  if (intent !== "quente" && intent !== "indefinido") {
    return [
      { id: "term", label: "Confirmar a palavra", done: !findUncertainTerm(state.text) || state.asked.includes("term") },
      { id: "intent", label: "Entender o pedido", done: true },
    ];
  }

  const process = state.slots.process ?? detectProcess(state.text);
  return [
    { id: "term", label: "Confirmar a palavra", done: current !== "term" && (!findUncertainTerm(state.text) || state.asked.includes("term")) },
    { id: "process", label: "Identificar o processo", done: Boolean(process) && process !== "nao-sei" },
    { id: "place", label: "Confirmar o local", done: Boolean(state.slots.place) && state.slots.place !== "nao-sei" },
    { id: "confined", label: "Espaço confinado", done: Boolean(state.slots.confined) && state.slots.confined !== "nao-sei" },
    { id: "height", label: "Trabalho acima da superfície", done: Boolean(state.slots.height) && state.slots.height !== "nao-sei" },
  ];
}

function withMeta<T extends { kind: DialogueStep["kind"] }>(state: DialogueState, step: T, current?: string): T & StepMeta {
  return { ...step, layers: layersFor(state, current), understood: understoodLabels(state) };
}

function hotWorkAnswer(state: DialogueState): BuiltAnswer {
  const process = state.slots.process;
  const checks = [
    "Confirmar se o executante está qualificado, autorizado pela Segurança do Trabalho e com crachá.",
    "Confirmar se o equipamento passou por comissionamento e está inspecionado.",
    "Confirmar se todos na área isolada usam os EPIs específicos de trabalho a quente.",
  ];

  if (process === "oxicorte" || process === "solda-oxi") {
    checks.push("Conferir válvula corta-chama e válvula corta-fluxo na saída do cilindro e na chegada do maçarico, nas linhas de oxigênio e de acetileno.");
    checks.push("Conferir se as mangueiras até 50 metros estão sem emenda.");
  }
  if (process === "solda-eletrica") {
    checks.push("Conferir se a máquina está aterrada e se o alicate de aterramento está na peça.");
    checks.push("Conferir se os cabos positivos estão sem emenda, salvo isolamento feito por eletricista autorizado.");
  }
  if (state.slots.place === "fora" || state.slots.place === "inflamavel" || (state.slots.place === "inflamavel" && state.slots.height === "sim")) {
    checks.push("Conferir se a autorização DD-VZ-HSM-SST-029-PT foi emitida.");
  }
  if (state.slots.place === "designada" && state.slots.height === "sim") {
    checks.push("Trabalho acima da superfície foi informado. Confirme com a Segurança do Trabalho se a autorização se aplica neste local.");
  }
  if (state.slots.confined === "sim") {
    checks.push("Aplicar as medidas adicionais de espaço confinado. O procedimento PG-SUS-SSO-013-PT ainda não está no acervo do App.");
  }

  const processLabel =
    process === "oxicorte" ? "oxicorte" :
    process === "solda-eletrica" ? "solda elétrica" :
    process === "solda-oxi" ? "solda oxiacetileno" :
    process === "esmerilhamento" ? "esmerilhamento" : "aquecimento";

  const stop =
    process === "oxicorte" || process === "solda-oxi"
      ? "Se faltar válvula corta-chama ou válvula corta-fluxo, o trabalho não deve ser iniciado."
      : process === "solda-eletrica"
        ? "Se a máquina não estiver aterrada na peça, o trabalho não deve ser iniciado."
        : "Se a barreira do processo não puder ser demonstrada, o trabalho não deve ser iniciado.";

  return {
    key: `quente-${process}`,
    label: state.original,
    type: "Orientação",
    answer: `Para ${processLabel}, a orientação só sai depois de confirmar o processo e o local. ${stop} O App não libera a atividade.`,
    action: "Confira os itens abaixo. Se algum não puder ser demonstrado, pare e procure a Segurança do Trabalho.",
    checks,
    source: HOT_WORK_SOURCE,
  };
}

function simpleAnswer(intent: string, original: string): BuiltAnswer | null {
  if (intent === "prazo") {
    return {
      key: "relatorio",
      label: original,
      type: "Prazo",
      answer: "No material recebido, o relatório mensal de SSMA e suas evidências aparecem como entrega mensal até o 5º dia útil. O cartão está marcado para validação local antes de virar orientação vigente.",
      action: "Confira a fonte, confirme o calendário da unidade e prepare as evidências.",
      checks: ["Confirmar o calendário oficial da unidade.", "Não tratar a referência do material como vencimento publicado."],
      source: {
        title: "Trilha Segura da Contratada — Guia de Bolso SSMA",
        page: "p. 4",
        revision: "PDF recebido · revisão a confirmar",
        validity: "Vigência a confirmar com Vazante",
        owner: "SSMA / governança local",
        status: "recebida",
        path: "/sources/guia-de-bolso-ssma.pdf",
      },
    };
  }
  if (intent === "aso") {
    return {
      key: "aso",
      label: original,
      type: "Documento",
      answer: "Não avance com o acesso ou a atividade até confirmar a situação e a autorização aplicável com o responsável definido para o contrato.",
      action: "Confirme a validade e procure o responsável da contratada.",
      checks: ["Confirmar validade do ASO.", "Confirmar autorização com o responsável do contrato."],
      source: {
        title: "Cartão ASO e mobilização — Trilha Segura",
        page: "Cartão do protótipo",
        revision: "Revisão piloto",
        validity: "Não publicar como regra sem aprovação",
        owner: "Mobilização / governança local",
        status: "piloto",
      },
    };
  }
  if (intent === "risco") {
    return {
      key: "risco",
      label: original,
      type: "Orientação",
      answer: "Interrompa a atividade quando houver risco grave e iminente, comunique pelo canal oficial e registre o desvio. Não prossiga aguardando uma resposta automática.",
      action: "Pare, comunique o responsável e registre o desvio.",
      checks: ["Parar a atividade se o risco for grave e iminente.", "Comunicar pelo canal oficial."],
      source: {
        title: "Cartão Direito de Recusa — Trilha Segura",
        page: "Cartão do protótipo",
        revision: "Revisão piloto",
        validity: "Não publicar como regra sem aprovação",
        owner: "Editorial do piloto",
        status: "piloto",
      },
    };
  }
  return null;
}

function fillFromText(state: DialogueState, text: string) {
  const next: DialogueState = { ...state, slots: { ...state.slots } };
  const process = detectProcess(text);
  if (process && !next.slots.process) next.slots.process = process;
  const place = detectPlace(text);
  if (place && !next.slots.place) next.slots.place = place;
  return next;
}

export function startDialogue(query: string): { state: DialogueState; step: DialogueStep } {
  const state: DialogueState = { original: query.trim(), text: query.trim(), slots: {}, asked: [], notes: [] };
  return { state, step: nextStep(state) };
}

export function applyChoice(state: DialogueState, slot: string, value: string): { state: DialogueState; step: DialogueStep } {
  const next: DialogueState = {
    ...state,
    slots: { ...state.slots },
    asked: [...state.asked, slot],
    notes: [...state.notes],
  };

  if (slot === "term") {
    if (value === "reject") {
      return {
        state: next,
        step: withMeta(next, {
          kind: "gap",
          prompt: "Escreva de novo a atividade, o documento ou a dúvida.",
          reason: "Sem o termo confirmado, a orientação pode sair para o processo errado.",
        }, "term"),
      };
    }
    const uncertain = findUncertainTerm(state.text);
    if (uncertain) next.text = normalize(state.text).replace(uncertain.typed, uncertain.suggestion);
  } else if (slot in next.slots || ["intent", "process", "place", "confined", "height"].includes(slot)) {
    next.slots[slot as keyof DialogueSlots] = value;
  }

  return { state: next, step: nextStep(next) };
}

export function applyExplanation(state: DialogueState, explanation: string): { state: DialogueState; step: DialogueStep } {
  const text = explanation.trim();
  if (!text) return { state, step: nextStep(state) };

  const current = nextStep(state);
  const next: DialogueState = {
    ...state,
    slots: { ...state.slots },
    asked: [...state.asked],
    notes: [...state.notes, text],
    text: `${state.text} ${text}`.trim(),
  };

  if (current.kind === "confirm-term") {
    const value = normalize(text);
    if (value === "sim" || value.includes(current.suggestion) || value.startsWith("quis dizer")) {
      return applyChoice(state, "term", "accept");
    }
    if (value === "nao" || value.includes("escrever de novo")) {
      return applyChoice(state, "term", "reject");
    }
    const rewritten: DialogueState = {
      ...state,
      text,
      notes: [...state.notes, text],
      asked: state.asked.filter((item) => item !== "term"),
    };
    return { state: rewritten, step: nextStep(rewritten) };
  }

  if (current.kind === "gap") {
    const recovered: DialogueState = {
      ...state,
      slots: { ...state.slots },
      asked: [...state.asked],
      notes: [...state.notes, text],
      text: `${state.text} ${text}`.trim(),
    };
    if (findUncertainTerm(state.original) && state.asked.includes("term")) {
      recovered.text = text;
      recovered.asked = recovered.asked.filter((item) => item !== "term");
    }
    if (recovered.slots.process === "nao-sei") delete recovered.slots.process;
    if (recovered.slots.place === "nao-sei") delete recovered.slots.place;
    if (recovered.slots.confined === "nao-sei") delete recovered.slots.confined;
    if (recovered.slots.height === "nao-sei") delete recovered.slots.height;
    const process = detectProcess(text);
    if (process) recovered.slots.process = process;
    const place = detectPlace(text);
    if (place) recovered.slots.place = place;
    if (!recovered.slots.confined && /confinado/.test(normalize(text))) {
      const answer = detectYesNo(text);
      if (answer) recovered.slots.confined = answer;
    }
    if (!recovered.slots.height && /(acima|altura|superficie)/.test(normalize(text))) {
      const answer = detectYesNo(text);
      if (answer) recovered.slots.height = answer;
    }
    const filled = fillFromText(recovered, text);
    const step = nextStep(filled);
    if (step.kind === "gap") {
      return {
        state: filled,
        step: withMeta(filled, {
          kind: "gap",
          prompt: step.prompt,
          reason: "Ainda faltou uma informação. Explique de outro jeito ou recomece a pergunta.",
        }),
      };
    }
    return { state: filled, step };
  }

  if (current.kind === "ask") {
    if (current.slot === "process") {
      if (/(nao sei|ainda nao sei)/.test(normalize(text))) {
        return applyChoice(next, "process", "nao-sei");
      }
      const process = detectProcess(text);
      if (!process) {
        return {
          state: next,
          step: withMeta(next, {
            ...current,
            reason: "Ainda preciso do processo. Diga se é solda elétrica, oxicorte, solda com maçarico, esmerilhamento ou aquecimento.",
          }, "process"),
        };
      }
      next.slots.process = process;
    }

    if (current.slot === "place") {
      const place = detectPlace(text);
      if (!place) {
        return {
          state: next,
          step: withMeta(next, {
            ...current,
            reason: "Ainda preciso do local. Diga se é área destinada, fora da área designada ou se há inflamável.",
          }, "place"),
        };
      }
      next.slots.place = place;
    }

    if (current.slot === "confined" || current.slot === "height") {
      const answer = detectYesNo(text);
      if (!answer) {
        return {
          state: next,
          step: withMeta(next, {
            ...current,
            reason: "Ainda preciso de sim, não ou não sei para seguir com segurança.",
          }, current.slot),
        };
      }
      next.slots[current.slot] = answer;
    }

    const filled = fillFromText(next, text);
    return { state: filled, step: nextStep(filled) };
  }

  return { state: next, step: nextStep(next) };
}

export function nextStep(state: DialogueState): DialogueStep {
  const uncertain = findUncertainTerm(state.text);
  if (uncertain && !state.asked.includes("term")) {
    return withMeta(state, {
      kind: "confirm-term",
      typed: uncertain.typed,
      suggestion: uncertain.suggestion,
      prompt: `Você escreveu “${uncertain.typed}”. Você quis dizer “${uncertain.suggestion}”?`,
      reason: "Uma letra trocada pode mudar o processo e a barreira. Por isso eu confirmo antes de responder.",
      options: [
        { id: "accept", label: `Sim, quis dizer ${uncertain.suggestion}` },
        { id: "reject", label: "Não, vou escrever de novo" },
      ],
    }, "term");
  }

  const intent = state.slots.intent ?? detectIntent(state.text);
  if (intent === "indefinido") {
    return withMeta(state, {
      kind: "gap",
      prompt: "Ainda não sei o que você precisa resolver. Diga se é prazo, documento, atividade ou risco.",
      reason: "Sem entender o pedido, qualquer resposta seria um palpite.",
    });
  }

  if (intent !== "quente") {
    const answer = simpleAnswer(intent, state.original);
    if (!answer) {
      return withMeta(state, { kind: "gap", prompt: "Entendi o tema, mas ainda não há cartão seguro para responder.", reason: "Prefiro declarar a lacuna a completar a resposta." });
    }
    return { kind: "ready", understood: [`Pergunta original: ${state.original}`], answer, layers: layersFor(state) };
  }

  const process = state.slots.process ?? detectProcess(state.text);
  if (!process) {
    return withMeta(state, {
      kind: "ask",
      slot: "process",
      prompt: "Qual processo vai ser executado?",
      reason: "Solda, corte e esmerilhamento não pedem a mesma barreira. Preciso do processo antes de orientar.",
      options: [
        { id: "solda-eletrica", label: "Solda elétrica" },
        { id: "oxicorte", label: "Oxicorte" },
        { id: "solda-oxi", label: "Solda com maçarico / oxiacetileno" },
        { id: "esmerilhamento", label: "Esmerilhamento ou lixadeira" },
        { id: "aquecimento", label: "Aquecimento" },
        { id: "nao-sei", label: "Ainda não sei o processo" },
      ],
    }, "process");
  }

  if (process === "nao-sei" || state.slots.process === "nao-sei") {
    return withMeta(state, {
      kind: "gap",
      prompt: "Sem o processo, não respondo se pode começar. Confirme se é solda elétrica, oxicorte ou outro trabalho a quente.",
      reason: "Cada processo pede uma barreira diferente.",
    }, "process");
  }

  if (!state.slots.place) {
    return withMeta(state, {
      kind: "ask",
      slot: "place",
      prompt: "Onde o trabalho a quente vai ser feito?",
      reason: "A autorização muda conforme o local. Sem isso, eu não consigo dizer o que conferir.",
      options: [
        { id: "designada", label: "Área já destinada a trabalho a quente" },
        { id: "fora", label: "Fora da área designada" },
        { id: "inflamavel", label: "Há inflamável ou área classificada" },
        { id: "nao-sei", label: "Ainda não sei o local" },
      ],
    }, "place");
  }

  if (state.slots.place === "nao-sei") {
    return withMeta(state, {
      kind: "gap",
      prompt: "Sem o local, não respondo se pode começar. Confirme a área com a liderança ou a Segurança do Trabalho.",
      reason: "O procedimento exige autorização em alguns locais. Sem o local, a resposta ficaria incompleta.",
    }, "place");
  }

  if (!state.slots.confined) {
    return withMeta(state, {
      kind: "ask",
      slot: "confined",
      prompt: "O trabalho será em espaço confinado?",
      reason: "Em espaço confinado o procedimento pede medidas adicionais.",
      options: [
        { id: "nao", label: "Não" },
        { id: "sim", label: "Sim" },
        { id: "nao-sei", label: "Não sei" },
      ],
    }, "confined");
  }

  if (state.slots.confined === "nao-sei") {
    return withMeta(state, {
      kind: "gap",
      prompt: "Sem saber se é espaço confinado, não fecho a orientação. Confirme a classificação do local.",
      reason: "Essa informação muda as medidas preventivas.",
    }, "confined");
  }

  if (!state.slots.height) {
    return withMeta(state, {
      kind: "ask",
      slot: "height",
      prompt: "O trabalho será acima da superfície onde a pessoa está?",
      reason: "Essa condição pode mudar a autorização e o que precisa ser conferido.",
      options: [
        { id: "nao", label: "Não" },
        { id: "sim", label: "Sim" },
        { id: "nao-sei", label: "Não sei" },
      ],
    }, "height");
  }

  if (state.slots.height === "nao-sei") {
    return withMeta(state, {
      kind: "gap",
      prompt: "Sem essa confirmação, não fecho a orientação. Verifique se o trabalho fica acima da superfície.",
      reason: "Essa condição pode tornar a autorização obrigatória.",
    }, "height");
  }

  const readyState = { ...state, slots: { ...state.slots, intent: "quente", process } };
  return { kind: "ready", understood: understoodLabels(readyState), answer: hotWorkAnswer(readyState), layers: layersFor(readyState) };
}
