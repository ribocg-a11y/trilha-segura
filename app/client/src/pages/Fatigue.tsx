import { useState } from "react";
import { ArrowRight, ChevronDown } from "lucide-react";
import { Link } from "wouter";
import AppShell from "@/components/AppShell";
import GuideSourceBar from "@/components/GuideSourceBar";
import { fatigueGuide, fatigueSources } from "@/lib/field-guides";
import {
  fatigueAlertPaths,
  fatigueCameraExtras,
  fatigueCameraStates,
  fatigueDaySequence,
  fatigueDocuments,
  fatigueEligibleNote,
  fatigueEligibleStages,
  fatigueProcessSteps,
  fatigueProntosLevels,
  fatigueRoles,
  fatigueTracking,
} from "@/lib/fatigue-process";

const jumps = [
  { href: "#comeco", label: "Vou começar o turno" },
  { href: "#operacao", label: "Estou operando" },
  { href: "#alerta", label: "Houve alerta" },
] as const;

function scrollToId(id: string) {
  const section = document.getElementById(id);
  if (!section) return;
  const top = section.getBoundingClientRect().top + window.scrollY - 84;
  window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
}

export default function Fatigue() {
  const [openStep, setOpenStep] = useState<string>(fatigueProcessSteps[0].id);
  const [openStage, setOpenStage] = useState<string>("etapa-1");

  return (
    <AppShell eyebrow="CAMPO · PRONTIDÃO DO TURNO" title="Vazante · Fadiga" active="Início">
      <section className="guide-hero fatigue-hero">
        <div>
          <span className="eyebrow">PGU-VZ-HSM-SST-034-PT · REV. 2.0</span>
          <h1>O turno começa no Prontos e segue na telemetria</h1>
          <p>{fatigueGuide.definition}</p>
        </div>
        <div className="guide-hero-count blue">
          <strong>6</strong>
          <span>passos do processo, do cadastro ao relatório</span>
        </div>
      </section>

      <nav className="fatigue-jumps" aria-label="Atalhos da página de fadiga">
        {jumps.map((jump) => (
          <button key={jump.href} type="button" onClick={() => scrollToId(jump.href.slice(1))}>{jump.label}</button>
        ))}
      </nav>

      <section className="fatigue-block" aria-labelledby="fatigue-process-title">
        <span className="eyebrow">PROCESSO DO TURNO</span>
        <h2 id="fatigue-process-title">Do cadastro ao acompanhamento</h2>
        <p className="fatigue-lead">Toque em um passo para ver o que o padrão pede. A página 36 manda tratar todos os alertas de fadiga pelo fluxograma; neste arquivo o quadro dessa página está vazio, então a sequência do alerta segue o texto das páginas 29, 30, 35 e 37.</p>
        <ol className="fatigue-flow">
          {fatigueProcessSteps.map((step, index) => {
            const open = openStep === step.id;
            return (
              <li key={step.id}>
                <button
                  type="button"
                  className={`fatigue-flow-step${open ? " open" : ""}`}
                  aria-expanded={open}
                  onClick={() => setOpenStep(step.id)}
                >
                  <b>{index + 1}</b>
                  <span>
                    <strong>{step.title}</strong>
                    <small>{step.summary}</small>
                  </span>
                  <ChevronDown size={18} />
                </button>
                {open && (
                  <div className="fatigue-flow-detail fatigue-flow-detail-mobile">
                    <p>{step.detail}</p>
                    <small>{step.page}</small>
                    <button type="button" className="fatigue-flow-go" onClick={() => scrollToId(step.target)}>Ir para esta parte</button>
                  </div>
                )}
              </li>
            );
          })}
        </ol>
        {fatigueProcessSteps.filter((step) => step.id === openStep).map((step) => (
          <div key={step.id} className="fatigue-flow-detail fatigue-flow-detail-desktop">
            <p>{step.detail}</p>
            <small>{step.page}</small>
            <button type="button" className="fatigue-flow-go" onClick={() => scrollToId(step.target)}>Ir para esta parte</button>
          </div>
        ))}
      </section>

      <div className="fatigue-split">
        <section className="fatigue-block" id="comeco">
          <span className="eyebrow">COMEÇO DO TURNO</span>
          <h2>O Prontos diário vale para mim?</h2>
          <p className="fatigue-moment">Momento: início da jornada, antes de operar. <small>034 p. 13</small></p>
          <p className="guide-note">O Plano de Circulação pede o teste de prontidão antes do início da condução ou operação, para o público elegível. 002 p. 49</p>
          <p className="fatigue-lead">{fatigueEligibleNote} <small>034 p. 24</small></p>
          <div className="fatigue-stages">
            {fatigueEligibleStages.map((stage) => {
              const open = openStage === stage.id;
              return (
                <article key={stage.id} className={open ? "open" : ""}>
                  <button type="button" aria-expanded={open} onClick={() => setOpenStage(open ? "" : stage.id)}>
                    <strong>{stage.title}</strong>
                    <span>{stage.items.length} grupos</span>
                    <ChevronDown size={18} />
                  </button>
                  {open && (
                    <ul>
                      {stage.items.map((item) => <li key={item}>{item}</li>)}
                    </ul>
                  )}
                </article>
              );
            })}
          </div>
          <p className="guide-note">Treinamento na CONEXA e na plataforma do Sistema de Prontidão é obrigatório para o público elegível. 034 p. 24</p>

          <article className="fatigue-alert-box">
            <span className="eyebrow">SE O TESTE FALTAR</span>
            <h3>A Central bloqueia na telemetria</h3>
            <p>Sem teste, ou com teste incompleto, o colaborador não está apto a operar veículos ou equipamentos. A Central bloqueia o colaborador no sistema de telemetria e impede a liberação até a regularização.</p>
            <small>034 p. 13</small>
          </article>

          <article className="fatigue-plain">
            <span className="eyebrow">ANTES DE DESLOCAR</span>
            <h3>Teste da câmera com o veículo parado</h3>
            <p>No início da jornada, antes de qualquer deslocamento, é obrigatório gerar um alerta comprometido de teste, com olhos fechados por dois segundos, para a Central validar o equipamento. Esse alerta é técnico e não entra nos indicadores de fadiga.</p>
            <small>034 p. 31</small>
          </article>
        </section>

        <section className="fatigue-block" id="operacao">
          <span className="eyebrow">DURANTE A OPERAÇÃO</span>
          <h2>A câmera vê fadiga e também segurança</h2>
          <p className="fatigue-lead">A câmera com inteligência artificial inicia sozinha ao ligar o veículo. A cada evento, gera vídeo de 4 a 5 segundos com data, hora, velocidade, placa, condutor e localização. Funciona dia e noite; óculos escuros limitam a detecção facial. <small>034 p. 29</small></p>
          <div className="fatigue-states">
            {fatigueCameraStates.map((state) => (
              <article key={state.id} className={`tone-${state.tone}`}>
                <strong>{state.title}</strong>
                <p>{state.signal}</p>
                <small>{state.page}</small>
              </article>
            ))}
          </div>
          <div className="fatigue-extras">
            <strong>Além da fadiga, o sistema monitora</strong>
            <ul>
              {fatigueCameraExtras.map((item) => <li key={item}>{item}</li>)}
            </ul>
            <small>034 p. 30</small>
          </div>
          <p className="guide-note">Se o equipamento falhar no início ou durante a jornada, o veículo fica impedido de operar até o reparo. A decisão é do operador, alinhada com o gestor imediato. 034 p. 30–31</p>
        </section>
      </div>

      <section className="fatigue-block" id="alerta">
        <span className="eyebrow">SE HOUVER ALERTA</span>
        <h2>Três caminhos, conforme o que a Central confirma</h2>
        <p className="fatigue-lead">O padrão manda tratar todos os alertas de fadiga pelo fluxograma da página 36. O desenho não está visível neste arquivo. Os cartões abaixo repetem só o que as páginas 29, 30, 35 e 47 escrevem.</p>
        <div className="fatigue-paths">
          {fatigueAlertPaths.map((path) => (
            <article key={path.id} className={`tone-${path.tone}`}>
              <strong>{path.title}</strong>
              <ol>
                {path.steps.map((step) => <li key={step}>{step}</li>)}
              </ol>
              <p>{path.note}</p>
              <small>{path.page}</small>
            </article>
          ))}
        </div>
        <p className="guide-note">No beneficiamento, jornada de 12 horas, Pré-Fadiga, Reduzido e Comprometido seguem à Sala de Ativação. Comprometido perto do fim do turno: paralisar as atividades críticas. A parada preventiva para a sala vale no turno noturno. 034 p. 32–33</p>
      </section>

      <section className="fatigue-block">
        <span className="eyebrow">QUEM FAZ O QUÊ</span>
        <h2>Cinco papéis no mesmo processo</h2>
        <div className="fatigue-roles">
          {fatigueRoles.map((role) => (
            <article key={role.id}>
              <strong>{role.title}</strong>
              <ul>
                {role.items.map((item) => <li key={item}>{item}</li>)}
              </ul>
              <small>{role.page}</small>
            </article>
          ))}
        </div>
      </section>

      <section className="fatigue-block" id="dados">
        <span className="eyebrow">COMO O DADO É ACOMPANHADO</span>
        <h2>Tempo real, relatório e duas classes de alerta</h2>
        <div className="fatigue-track">
          {fatigueTracking.map((item) => (
            <article key={item.title}>
              <strong>{item.title}</strong>
              <p>{item.detail}</p>
              <small>{item.page}</small>
            </article>
          ))}
        </div>
      </section>

      <section className="fatigue-more">
        <details>
          <summary>Sequência do dia</summary>
          <ol>
            {fatigueDaySequence.map((item) => <li key={item}>{item}</li>)}
          </ol>
        </details>
        <details>
          <summary>Jornada, pausas e deveres</summary>
          <ul>
            {fatigueGuide.journey.map((item) => <li key={item}>{item}</li>)}
            {fatigueGuide.workerDuties.map((item) => <li key={item}>{item}</li>)}
          </ul>
          <p>{fatigueGuide.culture}</p>
        </details>
        <details>
          <summary>Níveis do Prontos e ambulatório</summary>
          <ul>
            {fatigueProntosLevels.map((item) => <li key={item}>{item}</li>)}
          </ul>
          <small>034 p. 15–17 e 20</small>
        </details>
        <details>
          <summary>Se isso está acontecendo agora</summary>
          <ul>
            {fatigueGuide.now.map((item) => <li key={item.title}><strong>{item.title}.</strong> {item.detail}</li>)}
          </ul>
        </details>
      </section>

      <section className="guide-next">
        <div>
          <span className="eyebrow">DOCUMENTOS DO TEMA</span>
          <h2>Fluxo, complemento e formulários</h2>
          <p>O 034 é o fluxo de Vazante. O 002 complementa a circulação. O 128 é a diretriz corporativa. Termo e questionário são formulários, não o fluxo.</p>
        </div>
        <div className="fatigue-docs">
          {fatigueDocuments.map((doc) => (
            <Link key={doc.href} href={doc.href} className="fatigue-doc">
              <span>{doc.kind}</span>
              <strong>{doc.label}</strong>
              <small>{doc.code}</small>
              <ArrowRight size={15} />
            </Link>
          ))}
        </div>
      </section>

      <GuideSourceBar sources={fatigueSources} />
    </AppShell>
  );
}
