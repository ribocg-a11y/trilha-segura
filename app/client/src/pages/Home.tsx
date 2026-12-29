import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CalendarClock,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  CircleHelp,
  Cloud,
  CloudOff,
  Copy,
  ExternalLink,
  FileCheck2,
  FileText,
  Home as HomeIcon,
  LayoutGrid,
  LifeBuoy,
  Menu,
  MessageCircle,
  Mic,
  PhoneCall,
  Search,
  Send,
  Settings2,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  UsersRound,
  Wifi,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { useLocation } from "wouter";
import { listenOnce } from "@/lib/voice";
import { recordUsage } from "@/lib/local-store";
import { applyChoice, applyExplanation, startDialogue, type BuiltAnswer, type DialogueState, type DialogueStep } from "@/lib/clarify";
import ClarifyCard from "@/components/ClarifyCard";
import { assetUrl } from "@/lib/asset-url";

type SourceStatus = "recebida" | "piloto" | "pendente";
type Panel = "deadlines" | "documents" | "glossary" | null;
type Source = {
  title: string;
  page: string;
  revision: string;
  validity: string;
  owner: string;
  status: SourceStatus;
  path?: string;
};
type Answer = {
  key: string;
  label: string;
  answer: string;
  source: Source;
  type: string;
  action: string;
  aliases: string[];
  relatedPanel: Panel;
};
type Shortcut = {
  label: string;
  detail: string;
  icon: typeof Search;
  tone: "orange" | "blue" | "yellow" | "neutral" | "emergency";
};
type GlossaryEntry = {
  acronym: string;
  term: string;
  area: string;
  definition: string;
  context: string;
  source: Source;
};
type EmergencyChannel = {
  label: string;
  detail: string;
  number?: string;
  internal: boolean;
  status: "validar" | "publico";
};

const guideSource: Source = {
  title: "Trilha Segura da Contratada — Guia de Bolso SSMA",
  page: "p. 4",
  revision: "PDF recebido · revisão a confirmar",
  validity: "Vigência a confirmar com Vazante",
  owner: "SSMA / governança local",
  status: "recebida",
  path: "/sources/guia-de-bolso-ssma.pdf",
};
const performanceSource: Source = {
  title: "PG-SUS-SUS-006-PT — Avaliação de desempenho",
  page: "PDF recebido · página a confirmar",
  revision: "Documento recebido · revisão a confirmar",
  validity: "Vigência a confirmar com Vazante",
  owner: "SSMA / governança local",
  status: "recebida",
  path: "/sources/pg-sus-sus-006-pt.pdf",
};
const pilotSource: Source = {
  title: "Cartão Direito de Recusa — Trilha Segura",
  page: "Cartão do protótipo",
  revision: "Revisão piloto",
  validity: "Não publicar como regra sem aprovação",
  owner: "Editorial do piloto",
  status: "piloto",
};

const searchAnswers: Answer[] = [
  {
    key: "relatorio",
    label: "Qual o prazo do relatório mensal?",
    answer:
      "No material recebido, o relatório mensal de SSMA e suas evidências aparecem como entrega mensal até o 5º dia útil. O cartão está marcado para validação local antes de virar orientação vigente.",
    source: guideSource,
    type: "Prazo",
    action: "Confira a fonte, confirme o calendário da unidade e prepare as evidências.",
    aliases: ["prazo", "relatório", "relatorio", "ssma", "evidências", "evidencias", "mensal", "5º dia", "quinto dia"],
    relatedPanel: "deadlines",
  },
  {
    key: "risco",
    label: "O que faço se encontrar um risco?",
    answer:
      "Interrompa a atividade quando houver risco grave e iminente, comunique pelo canal oficial e registre o desvio. Não prossiga aguardando uma resposta automática.",
    source: pilotSource,
    type: "Orientação",
    action: "Pare, comunique o responsável e registre o desvio.",
    aliases: ["risco", "perigo", "desvio", "direito de recusa", "atividade insegura"],
    relatedPanel: null,
  },
  {
    key: "aso",
    label: "ASO vencido pode trabalhar?",
    answer:
      "Não avance com o acesso ou a atividade até confirmar a situação e a autorização aplicável com o responsável definido para o contrato.",
    source: {
      ...pilotSource,
      title: "Cartão ASO e mobilização — Trilha Segura",
      owner: "Mobilização / governança local",
    },
    type: "Documento",
    action: "Confirme a validade e procure o responsável da contratada.",
    aliases: ["aso", "atestado", "exame ocupacional", "vencido", "mobilização"],
    relatedPanel: "documents",
  },
];

const shortcuts: Shortcut[] = [
  { label: "Prazos importantes", detail: "Vencimentos e entregas", icon: CalendarClock, tone: "orange" },
  { label: "Documentos e formulários", detail: "PDFs, modelos e evidências", icon: FileText, tone: "blue" },
  { label: "Sistemas e acessos", detail: "Onde entrar e pedir suporte", icon: Settings2, tone: "yellow" },
  { label: "Ajuda e contatos", detail: "Fale com a pessoa certa", icon: LifeBuoy, tone: "neutral" },
  { label: "Emergência Vazante", detail: "Canais oficiais de acionamento", icon: ShieldAlert, tone: "emergency" },
  { label: "Dicionário de siglas", detail: "Significados e contexto", icon: BookOpen, tone: "neutral" },
];

const glossaryEntries: GlossaryEntry[] = [
  { acronym: "SSMA", term: "Segurança, Saúde e Meio Ambiente", area: "SSMA", definition: "Área e conjunto de práticas que cuidam das condições de segurança, saúde ocupacional e meio ambiente.", context: "Aparece em relatórios, evidências, indicadores e rotinas das empresas contratadas.", source: guideSource },
  { acronym: "PGR", term: "Programa de Gerenciamento de Riscos", area: "Saúde e segurança", definition: "Programa que organiza a identificação, avaliação e controle dos riscos ocupacionais.", context: "Consulte o PGR aplicável antes de iniciar ou alterar uma atividade.", source: guideSource },
  { acronym: "PCMSO", term: "Programa de Controle Médico de Saúde Ocupacional", area: "Saúde ocupacional", definition: "Programa que orienta o acompanhamento médico ocupacional dos trabalhadores.", context: "Relaciona-se a exames ocupacionais, ASO e aptidão para atividades.", source: guideSource },
  { acronym: "LTCAT", term: "Laudo Técnico das Condições Ambientais do Trabalho", area: "Saúde ocupacional", definition: "Laudo técnico que registra condições ambientais e exposição a agentes no trabalho.", context: "Pode ser exigido conforme o contrato, atividade e documentação aplicável.", source: guideSource },
  { acronym: "PAE", term: "Plano de Atendimento a Emergências", area: "Emergência", definition: "Plano que orienta o acionamento, a resposta e a evacuação em situações de emergência.", context: "Use junto dos canais oficiais da Unidade Vazante e dos procedimentos locais.", source: guideSource },
  { acronym: "ASO", term: "Atestado de Saúde Ocupacional", area: "Mobilização", definition: "Documento que registra a conclusão do exame ocupacional e a aptidão correspondente.", context: "Antes de avançar, confirme validade, escopo e autorização com o responsável.", source: guideSource },
];

const emergencyChannels: EmergencyChannel[] = [
  { label: "Emergência da Unidade Vazante", detail: "Contato oficial da unidade", internal: true, status: "validar" },
  { label: "Brigada / ambulância interna", detail: "Atendimento no site", internal: true, status: "validar" },
  { label: "Responsável da contratada", detail: "Líder ou gestor de plantão", internal: true, status: "validar" },
  { label: "SAMU", detail: "Urgência médica", number: "192", internal: false, status: "publico" },
  { label: "Corpo de Bombeiros", detail: "Incêndio e resgate", number: "193", internal: false, status: "publico" },
  { label: "Polícia Militar", detail: "Emergência policial", number: "190", internal: false, status: "publico" },
];

function storageRead<T>(key: string, fallback: T): T {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "null") ?? fallback;
  } catch {
    return fallback;
  }
}

function currentDateLabel() {
  return new Intl.DateTimeFormat("pt-BR", { weekday: "long", day: "2-digit", month: "long" })
    .format(new Date())
    .replace(/^./, (letter) => letter.toUpperCase());
}

function sourceStatusLabel(status: SourceStatus) {
  if (status === "piloto") return "PILOTO · não publicado como regra";
  if (status === "pendente") return "PENDENTE · validar antes de publicar";
  return "FONTE RECEBIDA · validação local pendente";
}

export default function Home() {
  const [, navigate] = useLocation();
  const [active, setActive] = useState("Início");
  const [query, setQuery] = useState("");
  const [selectedAnswer, setSelectedAnswer] = useState<Answer | null>(null);
  const [dialogue, setDialogue] = useState<DialogueState | null>(null);
  const [dialogueStep, setDialogueStep] = useState<DialogueStep | null>(null);
  const [clarifiedAnswer, setClarifiedAnswer] = useState<BuiltAnswer | null>(null);
  const [showEmergency, setShowEmergency] = useState(false);
  const [panel, setPanel] = useState<Panel>(null);
  const [glossaryQuery, setGlossaryQuery] = useState("");
  const [selectedGlossary, setSelectedGlossary] = useState<GlossaryEntry | null>(null);
  const [feedback, setFeedback] = useState<string | null>(() => storageRead("trilha-feedback", null));
  const [offline, setOffline] = useState(false);
  const [synced, setSynced] = useState(true);
  const [showMenu, setShowMenu] = useState(false);
  const [reminderSaved, setReminderSaved] = useState(() => storageRead("trilha-reminder-report", false));

  useEffect(() => {
    if (feedback) localStorage.setItem("trilha-feedback", JSON.stringify(feedback));
  }, [feedback]);

  const filtered = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) return [];
    const terms = normalizedQuery.split(/\s+/).filter(Boolean);
    return searchAnswers
      .map((item) => {
        const haystack = [item.key, item.label, item.answer, ...item.aliases].join(" ").toLowerCase();
        const score = terms.reduce((total, term) => total + (haystack.includes(term) ? 1 : 0), 0);
        return { item, score };
      })
      .filter(({ score }) => score > 0)
      .sort((a, b) => b.score - a.score)
      .map(({ item }) => item);
  }, [query]);

  const filteredGlossary = useMemo(() => {
    const normalizedQuery = glossaryQuery.trim().toLowerCase();
    if (!normalizedQuery) return glossaryEntries;
    return glossaryEntries.filter((entry) => `${entry.acronym} ${entry.term} ${entry.area} ${entry.definition}`.toLowerCase().includes(normalizedQuery));
  }, [glossaryQuery]);

  function beginDialogue(text: string) {
    const started = startDialogue(text);
    setQuery(text);
    setDialogue(started.state);
    setDialogueStep(started.step);
    setSelectedAnswer(null);
    setClarifiedAnswer(started.step.kind === "ready" ? started.step.answer : null);
    setActive("Buscar");
    setPanel(null);
    recordUsage("busca", text);
  }

  function chooseSearch(item: Answer) {
    beginDialogue(item.label);
  }

  function chooseClarify(slot: string, value: string) {
    if (!dialogue) return;
    const next = applyChoice(dialogue, slot, value);
    setDialogue(next.state);
    setDialogueStep(next.step);
    setClarifiedAnswer(next.step.kind === "ready" ? next.step.answer : null);
  }

  function explainClarify(text: string) {
    if (!dialogue) return;
    const next = applyExplanation(dialogue, text);
    setDialogue(next.state);
    setDialogueStep(next.step);
    setClarifiedAnswer(next.step.kind === "ready" ? next.step.answer : null);
  }

  function resetDialogue() {
    setDialogue(null);
    setDialogueStep(null);
    setClarifiedAnswer(null);
    setSelectedAnswer(null);
  }

  function giveFeedback(value: string) {
    setFeedback(value);
    setSynced(false);
    toast.success(value === "sim" ? "Obrigado. A resposta foi marcada como útil." : "Registrado. A pergunta entra na fila de melhoria.");
  }

  function openSection(label: string) {
    setActive(label);
    if (label === "Calendário Vazante") {
      navigate("/calendario");
      return;
    }
    if (label === "Prazos e rotinas") {
      navigate("/prazos");
      return;
    }
    if (label === "Documentos") {
      navigate("/documentos");
      return;
    }
    if (label === "Buscar") {
      navigate("/buscar");
      return;
    }
    if (label === "Sistemas e acessos") {
      navigate("/sistemas");
      return;
    }
    if (label === "Checklists") {
      navigate("/checklists");
      return;
    }
    if (label === "Ajuda e contatos") {
      navigate("/ajuda");
      return;
    }
    if (label === "Mais opções") {
      navigate("/biblioteca");
      return;
    }
    if (label === "Biblioteca") {
      navigate("/biblioteca");
      return;
    }
    if (label === "Avisos da unidade") {
      navigate("/calendario");
      return;
    }
    toast(label, { description: "Esta área ainda depende de validação local." });
  }

  function openShortcut(label: string) {
    if (label === "Emergência Vazante") {
      setShowEmergency(true);
      setPanel(null);
      return;
    }
    if (label === "Prazos importantes") {
      navigate("/prazos");
      return;
    }
    if (label === "Documentos e formulários") {
      navigate("/documentos");
      return;
    }
    if (label === "Sistemas e acessos") {
      navigate("/sistemas");
      return;
    }
    if (label === "Ajuda e contatos") {
      navigate("/ajuda");
      return;
    }
    if (label === "Dicionário de siglas") {
      navigate("/siglas");
      return;
    }
    openSection(label);
  }

  function simulateSync() {
    setOffline(false);
    setSynced(true);
    toast.success("Sincronização concluída", { description: "A ação local foi marcada como enviada." });
  }

  function saveReminder() {
    setReminderSaved(true);
    setSynced(false);
    localStorage.setItem("trilha-reminder-report", JSON.stringify(true));
    toast.success("Lembrete salvo neste dispositivo", { description: "O alerta é voluntário e poderá sincronizar quando houver conexão." });
  }

  async function copyText(value: string, label: string) {
    try {
      await navigator.clipboard.writeText(value);
      toast.success(`${label} copiado`, { description: "Você pode colar o contato no telefone ou no canal autorizado." });
    } catch {
      toast(label, { description: value });
    }
  }

  const menuItems = [
    { label: "Início", icon: HomeIcon },
    { label: "Buscar", icon: Search },
    { label: "Calendário Vazante", icon: CalendarDays },
    { label: "Prazos e rotinas", icon: CalendarClock },
    { label: "Documentos", icon: FileText },
    { label: "Sistemas e acessos", icon: Settings2 },
    { label: "Checklists", icon: LayoutGrid },
    { label: "Ajuda e contatos", icon: LifeBuoy },
  ];
  const context = { unit: "Unidade Vazante", contractor: "Contratada piloto" };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <div className="brand-mark"><img src={assetUrl("/trilha-segura-mark.svg")} alt="" /></div>
          <div><strong>Trilha Segura</strong><span>CONTRATADAS NEXA</span></div>
        </div>
        <div className="location"><span className="eyebrow">PORTA DE ENTRADA · CONTRATADAS</span><strong>{context.unit} <ChevronRight size={15} /> {context.contractor}</strong></div>
        <div className="top-actions">
          <button className={`status-pill ${offline ? "offline" : "online"}`} onClick={() => setOffline(!offline)}>{offline ? <CloudOff size={16} /> : <Cloud size={16} />} {offline ? "Offline de teste" : "Online"}</button>
          <button className="avatar" aria-label="Perfil da contratada">JN</button>
          <button className="mobile-menu" onClick={() => setShowMenu(!showMenu)} aria-label="Abrir menu"><Menu size={20} /></button>
        </div>
      </header>

      <div className="layout">
        <aside className="sidebar">
          <div className="side-intro"><span className="eyebrow">TRILHA SEGURA</span><h2>O caminho para resolver.</h2><div className="trail-line"><span /><span /><span /><span /><span /></div></div>
          <nav>{menuItems.map((item) => <button key={item.label} className={active === item.label ? "nav-item active" : "nav-item"} onClick={() => item.label === "Início" ? setActive("Início") : item.label === "Buscar" ? navigate("/buscar") : openSection(item.label)}><item.icon size={18} /><span>{item.label}</span></button>)}</nav>
          <button className="nav-item more-item" onClick={() => openSection("Mais opções")}><LayoutGrid size={18} /><span>Mais opções</span></button>
          <div className="help-card"><div className="help-icon"><UsersRound size={19} /></div><strong>Não achou?</strong><p>Encaminhe sua dúvida para a pessoa responsável pelo assunto.</p><button onClick={() => openSection("Ajuda e contatos")}>Pedir ajuda <ArrowRight size={14} /></button></div>
          <div className="side-footer"><ShieldCheck size={15} /> Fontes com revisão e vigência</div>
        </aside>

        <main className="content">
          <section className="home-intro"><div><span className="eyebrow">{currentDateLabel()} · VAZANTE</span><h1>O que você precisa resolver?</h1><p>Encontre uma regra, prazo, documento, sistema ou orientação para o seu dia.</p></div><div className="nexa-badge"><span>CONEXÃO</span><strong>Nexa + contratadas</strong><small>contexto de validação · fonte visível</small></div></section>

          <section className="search-panel"><div className="search-label"><Sparkles size={16} /> <span>BUSQUE DO SEU JEITO</span></div><div className="search-box"><Search size={21} /><input value={query} onChange={(event) => { setQuery(event.target.value); resetDialogue(); }} onKeyDown={(event) => { if (event.key === "Enter" && query.trim()) beginDialogue(query); }} placeholder="Ex.: posso começar o oxicorte? solda? prazo do relatório?" aria-label="Buscar uma dúvida" /><button className="voice-button" onClick={() => listenOnce((text) => beginDialogue(text), (message) => toast(message))} aria-label="Perguntar por voz"><Mic size={18} /></button><button className="ask-button" onClick={() => query.trim() && beginDialogue(query)}>Perguntar</button></div>{query && !dialogue && filtered.length > 0 && <div className="search-results">{filtered.map((item) => <button key={item.key} onClick={() => chooseSearch(item)}><span><CircleHelp size={17} /><span><strong>{item.label}</strong><small>{item.type} · {sourceStatusLabel(item.source.status).toLowerCase()}</small></span></span><ChevronRight size={17} /></button>)}</div>}<div className="suggestions"><span>Tente perguntar:</span><button onClick={() => beginDialogue("Qual o prazo do relatório mensal?")}>prazo do relatório</button><button onClick={() => beginDialogue("solda")}>solda</button><button onClick={() => beginDialogue("Posso começar o oxicorte agora?")}>oxicorte</button><button onClick={() => beginDialogue("oxicorti")}>palavra duvidosa</button></div></section>

          {dialogueStep && dialogueStep.kind !== "ready" && <ClarifyCard step={dialogueStep} onChoose={chooseClarify} onExplain={explainClarify} onReset={resetDialogue} />}
          {dialogueStep?.kind === "ready" && <div className="understood-strip">{dialogueStep.understood.map((item) => <span key={item}>{item}</span>)}</div>}

          <section className="section-head"><div><span className="eyebrow">ACESSOS RÁPIDOS</span><h2>Comece por aqui</h2></div><span className="section-note">Você escolhe o que precisa agora.</span></section>
          <div className="shortcut-grid">{shortcuts.map((item) => <button className={`shortcut-card ${item.tone}`} key={item.label} onClick={() => openShortcut(item.label)}><div className="shortcut-icon"><item.icon size={21} /></div><div><h3>{item.label}</h3><p>{item.detail}</p></div><ArrowRight size={17} className="shortcut-arrow" /></button>)}</div>

          {showEmergency && <section className="emergency-panel"><div className="emergency-panel-head"><div><span className="eyebrow">EMERGÊNCIA VAZANTE</span><h2>Canais oficiais de acionamento</h2><p>Use o canal adequado à situação. Em caso de dúvida, acione o canal oficial da unidade.</p></div><button className="icon-button" onClick={() => setShowEmergency(false)} aria-label="Fechar canais de emergência"><X size={17} /></button></div><div className="emergency-panel-grid">{emergencyChannels.map((channel) => <button className="emergency-panel-channel" key={channel.label} onClick={() => channel.internal ? toast("Contato interno pendente", { description: "O número precisa ser validado pela Nexa, pela Unidade Vazante e pela contratada." }) : copyText(channel.number ?? "", channel.label)}><span className="channel-icon">{channel.internal ? <PhoneCall size={16} /> : <ShieldAlert size={16} />}</span><span className="channel-copy"><strong>{channel.label}</strong><small>{channel.detail}</small></span><b>{channel.internal ? "Validar contato" : `${channel.number} · copiar`}</b></button>)}</div><div className="emergency-foot"><AlertTriangle size={14} /><span>Os canais internos só podem ser publicados depois da validação formal. Os números públicos ficam disponíveis para cópia.</span></div><button className="text-button" onClick={() => navigate("/emergencia")}>Abrir página de emergência <ArrowRight size={15} /></button></section>}

          {panel === "deadlines" && <section className="work-panel"><div className="work-panel-head"><div><span className="eyebrow">PRAZOS E ROTINAS · PILOTO</span><h2>O que precisa acontecer e quando</h2><p>Começamos por um prazo encontrado no material recebido. A confirmação local aparece antes de qualquer uso como regra vigente.</p></div><button className="icon-button" onClick={() => setPanel(null)} aria-label="Fechar prazos"><X size={17} /></button></div><div className="deadline-card"><div className="deadline-icon"><CalendarClock size={21} /></div><div className="deadline-copy"><span className="status-tag warning">VALIDAR COM VAZANTE</span><h3>Relatório mensal de SSMA e evidências</h3><p>Entrega mensal · referência do material: <strong>até o 5º dia útil</strong>.</p><small>Responsável a confirmar · documento e canal de envio ainda não vinculados ao ambiente corporativo.</small></div><div className="deadline-actions"><button className="primary-button" onClick={saveReminder}>{reminderSaved ? <><CheckCircle2 size={15} /> Lembrete salvo</> : <>Adicionar alerta <ArrowRight size={15} /></>}</button><a className="text-button source-link" href={assetUrl(guideSource.path)} target="_blank" rel="noreferrer"><ExternalLink size={15} /> Abrir fonte · p. 4</a></div></div><div className="source-proof"><FileCheck2 size={18} /><div><strong>{guideSource.title}</strong><span>{sourceStatusLabel(guideSource.status)} · {guideSource.revision} · {guideSource.validity}</span></div></div></section>}

          {panel === "documents" && <section className="work-panel"><div className="work-panel-head"><div><span className="eyebrow">DOCUMENTOS E FORMULÁRIOS · FONTES RECEBIDAS</span><h2>Abra a referência antes de executar</h2><p>Os PDFs abaixo estão no protótipo para teste. A publicação depende de revisão, vigência, escopo e dono definidos pela Nexa.</p></div><button className="icon-button" onClick={() => setPanel(null)} aria-label="Fechar documentos"><X size={17} /></button></div><div className="document-grid"><div className="document-card"><div className="document-card-icon"><BookOpen size={20} /></div><div><span className="status-tag received">PDF RECEBIDO</span><h3>Guia de Bolso SSMA</h3><p>Resumo de rotinas, prazos, sistemas e canais para contratadas.</p><small>{guideSource.page} · {guideSource.revision}</small></div><a className="document-open" href={assetUrl(guideSource.path)} target="_blank" rel="noreferrer" aria-label="Abrir Guia de Bolso SSMA"><ExternalLink size={17} /></a></div><div className="document-card"><div className="document-card-icon"><FileText size={20} /></div><div><span className="status-tag received">PDF RECEBIDO</span><h3>Avaliação de desempenho</h3><p>Documento de referência para indicadores e desempenho de SSMA.</p><small>{performanceSource.page} · {performanceSource.revision}</small></div><a className="document-open" href={assetUrl(performanceSource.path)} target="_blank" rel="noreferrer" aria-label="Abrir avaliação de desempenho"><ExternalLink size={17} /></a></div></div><div className="source-proof"><ShieldCheck size={18} /><div><strong>O cartão só deve virar orientação vigente após validação.</strong><span>Fonte, versão, vigência, responsável e escopo são obrigatórios.</span></div></div></section>}

          {panel === "glossary" && <section className="work-panel glossary-panel"><div className="work-panel-head"><div><span className="eyebrow">DICIONÁRIO DE SIGLAS · PESQUISA RÁPIDA</span><h2>Entenda a sigla no contexto do trabalho</h2><p>Busque pela sigla, pelo termo completo ou pela área. O significado vem acompanhado de fonte e exemplo de uso.</p></div><button className="icon-button" onClick={() => setPanel(null)} aria-label="Fechar dicionário"><X size={17} /></button></div><div className="glossary-search"><Search size={18} /><input value={glossaryQuery} onChange={(event) => setGlossaryQuery(event.target.value)} placeholder="Ex.: PGR, saúde ocupacional, emergência" aria-label="Buscar uma sigla" /></div><div className="glossary-layout"><div className="glossary-list">{filteredGlossary.map((entry) => <button key={entry.acronym} className={selectedGlossary?.acronym === entry.acronym ? "glossary-item selected" : "glossary-item"} onClick={() => setSelectedGlossary(entry)}><strong>{entry.acronym}</strong><span>{entry.term}</span><small>{entry.area}</small></button>)}{filteredGlossary.length === 0 && <p className="panel-empty">Nenhuma sigla encontrada. Encaminhe o termo para a equipe editorial.</p>}</div>{selectedGlossary ? <div className="glossary-detail"><span className="status-tag received">{selectedGlossary.area}</span><h3>{selectedGlossary.acronym} · {selectedGlossary.term}</h3><p>{selectedGlossary.definition}</p><div className="glossary-context"><strong>Onde aparece</strong><span>{selectedGlossary.context}</span></div><a className="text-button source-link" href={assetUrl(selectedGlossary.source.path)} target="_blank" rel="noreferrer"><ExternalLink size={15} /> Ver fonte recebida</a></div> : <div className="glossary-placeholder"><BookOpen size={27} /><strong>Escolha uma sigla</strong><span>O contexto aparece aqui sem exigir leitura de um manual inteiro.</span></div>}</div></section>}

          <section className="utility-strip"><div className="utility-icon"><BookOpen size={19} /></div><div><span className="eyebrow">PARA CONSULTAR SEM PRESSA</span><strong>Explore por tema na Biblioteca</strong><p>Segurança, pessoas, meio ambiente, qualidade, mobilização e operação.</p></div><button onClick={() => openSection("Biblioteca")}>Ver temas <ArrowRight size={15} /></button></section>

          {clarifiedAnswer && <section className="answer-card"><div className="answer-top"><div><span className="eyebrow orange">RESPOSTA DA TRILHA · {clarifiedAnswer.type.toUpperCase()}</span><h2>{clarifiedAnswer.answer}</h2></div><button className="icon-button" onClick={resetDialogue} aria-label="Fechar resposta"><X size={17} /></button></div><div className="answer-action"><strong>Próximo passo</strong><span>{clarifiedAnswer.action}</span></div><ul className="answer-checks">{clarifiedAnswer.checks.map((item) => <li key={item}>{item}</li>)}</ul><div className="answer-meta"><div><small>FONTE</small><strong>{clarifiedAnswer.source.title}</strong><span>{clarifiedAnswer.source.page}</span></div><div><small>STATUS</small><strong>{sourceStatusLabel(clarifiedAnswer.source.status)}</strong><span>{clarifiedAnswer.source.validity}</span></div><div><small>RESPONSÁVEL</small><strong>{clarifiedAnswer.source.owner}</strong><span>{clarifiedAnswer.source.revision}</span></div></div><div className="feedback"><span>Essa resposta resolveu sua dúvida?</span><button className={feedback === "sim" ? "feedback-active" : ""} onClick={() => giveFeedback("sim")}><CheckCircle2 size={16} /> Sim</button><button className={feedback === "nao" ? "feedback-active" : ""} onClick={() => giveFeedback("nao")}><MessageCircle size={16} /> Ainda não</button></div></section>}

          {selectedAnswer && <section className="answer-card"><div className="answer-top"><div><span className="eyebrow orange">RESPOSTA DA TRILHA · {selectedAnswer.type.toUpperCase()}</span><h2>{selectedAnswer.answer}</h2></div><button className="icon-button" onClick={() => setSelectedAnswer(null)} aria-label="Fechar resposta"><X size={17} /></button></div><div className="answer-action"><strong>Próximo passo</strong><span>{selectedAnswer.action}</span></div><div className="answer-meta"><div><small>FONTE</small><strong>{selectedAnswer.source.title}</strong><span>{selectedAnswer.source.page}</span></div><div><small>STATUS</small><strong>{sourceStatusLabel(selectedAnswer.source.status)}</strong><span>{selectedAnswer.source.validity}</span></div><div><small>RESPONSÁVEL</small><strong>{selectedAnswer.source.owner}</strong><span>{selectedAnswer.source.revision}</span></div></div><div className="answer-actions">{selectedAnswer.relatedPanel && <button className="primary-button" onClick={() => { navigate(selectedAnswer.relatedPanel === "deadlines" ? "/prazos" : "/documentos"); }}>{selectedAnswer.relatedPanel === "deadlines" ? "Abrir prazo relacionado" : "Abrir documentos relacionados"} <ArrowRight size={16} /></button>}{selectedAnswer.source.path ? <a className="text-button source-link" href={assetUrl(selectedAnswer.source.path)} target="_blank" rel="noreferrer"><FileText size={16} /> Ver fonte completa</a> : <button className="text-button" onClick={() => toast("Fonte do cartão piloto", { description: "Este cartão precisa de aprovação técnica antes de receber uma fonte normativa." })}><FileText size={16} /> Ver fonte do cartão</button>}</div><div className="feedback"><span>Essa resposta resolveu sua dúvida?</span><button className={feedback === "sim" ? "feedback-active" : ""} onClick={() => giveFeedback("sim")}><CheckCircle2 size={16} /> Sim</button><button className={feedback === "nao" ? "feedback-active" : ""} onClick={() => giveFeedback("nao")}><MessageCircle size={16} /> Ainda não</button></div></section>}

          <section className="section-head secondary-head"><div><span className="eyebrow">INFORMAÇÃO VIVA</span><h2>O que merece atenção</h2></div><button className="link-button" onClick={() => openSection("Avisos da unidade")}>Ver todos <ArrowRight size={15} /></button></section><div className="notice-grid"><button className="notice-card orange" onClick={() => navigate("/prazos")}><CalendarClock size={20} /><div><strong>Relatório mensal de SSMA</strong><p>Prazo e evidências para a próxima entrega.</p></div><ChevronRight size={17} /></button><button className="notice-card blue" onClick={() => navigate("/documentos")}><AlertTriangle size={20} /><div><strong>Confira documentos vigentes</strong><p>Evite iniciar uma atividade com documentação vencida.</p></div><ChevronRight size={17} /></button></div><div className="offline-footer">{offline ? <><CloudOff size={15} /> Você está no modo offline de teste. Conteúdo previamente carregado continua visível.</> : synced ? <><Wifi size={15} /> Conteúdo principal disponível e sincronizado.</> : <><Cloud size={15} /> Há uma ação aguardando sincronização.</>}{!synced && <button onClick={simulateSync}>Sincronizar agora</button>}</div>
        </main>
      </div>

      {showMenu && <div className="mobile-drawer"><div className="drawer-head"><strong>Menu Trilha Segura</strong><button onClick={() => setShowMenu(false)}><X size={19} /></button></div>{menuItems.map((item) => <button key={item.label} onClick={() => { setShowMenu(false); item.label === "Início" ? setActive("Início") : openSection(item.label); }}><item.icon size={18} />{item.label}</button>)}</div>}
      <footer className="mobile-nav">{[{ label: "Início", icon: HomeIcon }, { label: "Buscar", icon: Search }, { label: "Calendário", icon: CalendarDays }, { label: "Prazos", icon: CalendarClock }, { label: "Mais", icon: Menu }].map((item) => <button key={item.label} className={active === item.label ? "active" : ""} onClick={() => item.label === "Início" ? setActive("Início") : item.label === "Buscar" ? navigate("/buscar") : item.label === "Calendário" ? openSection("Calendário Vazante") : item.label === "Prazos" ? openSection("Prazos e rotinas") : navigate("/biblioteca")}><item.icon size={19} /><span>{item.label}</span></button>)}</footer>
    </div>
  );
}
