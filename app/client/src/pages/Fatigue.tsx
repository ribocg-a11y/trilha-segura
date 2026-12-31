import { useLayoutEffect, useRef, useState } from "react";
import { Link } from "wouter";
import AppShell from "@/components/AppShell";
import GuideSourceBar from "@/components/GuideSourceBar";
import { fatigueGuide, fatigueSources } from "@/lib/field-guides";
import {
  fatigueActors,
  fatigueAlertPaths,
  fatigueCameraSafety,
  fatigueCameraStates,
  fatigueEligibleStages,
  fatiguePulse,
} from "@/lib/fatigue-process";

const programSource = fatigueSources.filter((source) => source.id === "src-pgu-vz-hsm-sst-034");

function pageOffsetTop(element: HTMLElement) {
  let top = 0;
  let node: HTMLElement | null = element;
  while (node) {
    top += node.offsetTop;
    node = node.offsetParent as HTMLElement | null;
  }
  return top;
}

function scrollToFatigueScene() {
  const scene = document.querySelector<HTMLElement>(".fatigue-scene");
  if (!scene) return;
  const banner = document.querySelector<HTMLElement>(".location-banner");
  const pulse = document.querySelector<HTMLElement>(".fatigue-pulse");
  const offset = Math.max(banner?.offsetHeight ?? 0, pulse?.offsetHeight ?? 0, 0) + 8;
  const top = Math.max(0, pageOffsetTop(scene) - offset);
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top, behavior: reduceMotion ? "auto" : "smooth" });
}

export default function Fatigue() {
  const [beat, setBeat] = useState(0);
  const [alertId, setAlertId] = useState<(typeof fatigueAlertPaths)[number]["id"]>("leve");
  const [showWho, setShowWho] = useState(false);
  const [scrollTick, setScrollTick] = useState(0);
  const skipInitialScroll = useRef(true);
  const alert = fatigueAlertPaths.find((path) => path.id === alertId) ?? fatigueAlertPaths[0];
  const moment = fatiguePulse[beat].moment;

  useLayoutEffect(() => {
    if (skipInitialScroll.current) {
      skipInitialScroll.current = false;
      return;
    }
    scrollToFatigueScene();
  }, [scrollTick]);

  function revealStepContent() {
    setScrollTick((tick) => tick + 1);
  }

  return (
    <AppShell eyebrow="CAMPO · PRONTIDÃO DO TURNO" title="Vazante · Fadiga" active="Início">
      <section className="fatigue-hero">
        <span className="eyebrow">PROGRAMA GESTÃO DE FADIGA</span>
        <h1>O que muda no seu turno</h1>
        <p>Prontos antes de operar. Câmera no trabalho. Alerta tratado na hora.</p>
      </section>

      <nav className="fatigue-pulse" aria-label="Tempos do turno">
        {fatiguePulse.map((item, index) => (
          <button
            key={item.id}
            type="button"
            className={index === beat ? "on" : ""}
            aria-current={index === beat ? "step" : undefined}
            onClick={() => {
              setBeat(index);
              revealStepContent();
            }}
          >
            <b>{index + 1}</b>
            <strong>{item.label}</strong>
            <small>{item.hint}</small>
          </button>
        ))}
      </nav>

      {moment === "comeco" && (
        <section className="fatigue-scene" key="comeco" aria-labelledby="fatigue-comeco-title">
          <h2 id="fatigue-comeco-title">Antes de operar</h2>

          <article className="fatigue-card">
            <span className="eyebrow">QUEM FAZ O PRONTOS</span>
            <h3>No início da jornada, antes de operar</h3>
            <p>Vale para quem opera ou conduz veículo ou equipamento móvel em Vazante, próprio ou contratada, quando a função já está no programa.</p>
            <p>A Central confere no começo de cada turno. O líder garante que o teste aconteça todos os dias.</p>
            <button type="button" className="fatigue-text-btn" aria-expanded={showWho} onClick={() => setShowWho((open) => !open)}>
              {showWho ? "Ocultar funções" : "Ver se minha função entra"}
            </button>
            {showWho && (
              <ul className="fatigue-stages">
                {fatigueEligibleStages.map((stage) => (
                  <li key={stage.title}><strong>{stage.title}.</strong> {stage.text}</li>
                ))}
              </ul>
            )}
          </article>

          <article className="fatigue-card punch">
            <span className="eyebrow">SE O TESTE FALTAR</span>
            <h3>Sem Prontos, você não opera</h3>
            <p>Teste faltando ou incompleto: você não está apto. A Central bloqueia na telemetria até regularizar.</p>
          </article>

          <article className="fatigue-card">
            <span className="eyebrow">ANTES DE SAIR</span>
            <h3>Teste a câmera com o veículo parado</h3>
            <p>Feche os olhos por 2 segundos. A Central usa esse teste para validar o equipamento. Ele não conta como fadiga.</p>
          </article>

          <article className="fatigue-card quiet">
            <span className="eyebrow">PRIMEIRO DIA</span>
            <h3>Sem cadastro, você não entra</h3>
            <p>Antes da primeira atividade, a empresa pede o cadastro na Central. Quem vai dirigir informa o crachá.</p>
          </article>
        </section>
      )}

      {moment === "operacao" && (
        <section className="fatigue-scene" key="operacao" aria-labelledby="fatigue-operacao-title">
          <h2 id="fatigue-operacao-title">Durante o trabalho</h2>
          <p className="fatigue-lead">A câmera liga sozinha. Ela vê o rosto, o cinto e o jeito de conduzir, de dia e de noite. Óculos escuros atrapalham a leitura do rosto.</p>

          <div className="fatigue-meter" role="list">
            {fatigueCameraStates.map((state, index) => (
              <article key={state.id} className={`tone-${state.tone}`} role="listitem">
                <b>{index + 1}</b>
                <strong>{state.title}</strong>
                <p>{state.signal}</p>
              </article>
            ))}
          </div>

          <article className="fatigue-card fatigue-camera-safety">
            <span className="eyebrow">ALÉM DA FADIGA</span>
            <h3>{fatigueCameraSafety.title}</h3>
            <p>{fatigueCameraSafety.lead}</p>
            <ul>
              {fatigueCameraSafety.items.map((item) => <li key={item}>{item}</li>)}
            </ul>
            <p>{fatigueCameraSafety.after}</p>
            <button
              type="button"
              className="fatigue-text-btn"
              onClick={() => {
                setAlertId("seguranca");
                setBeat(2);
                revealStepContent();
              }}
            >
              Ver o tratamento desse alerta
            </button>
          </article>

          <article className="fatigue-card quiet">
            <h3>Se a câmera falhar</h3>
            <p>O veículo não opera até o reparo. Avise o gestor na hora.</p>
          </article>

          <article className="fatigue-card quiet">
            <h3>No intervalo e no noturno</h3>
            <p>No intervalo obrigatório, vá à Sala de Ativação para os exercícios. No turno noturno de 12 horas, a Central pode convocar uma parada preventiva na sala.</p>
          </article>
        </section>
      )}

      {moment === "alerta" && beat === 2 && (
        <section className="fatigue-scene" key="alerta" aria-labelledby="fatigue-alerta-title">
          <h2 id="fatigue-alerta-title">Se houver alerta</h2>
          <p className="fatigue-lead">Escolha o tipo. A tela mostra quem age e o que você faz.</p>

          <div className="fatigue-alert-picks" role="tablist" aria-label="Tipo de alerta">
            {fatigueAlertPaths.map((path) => (
              <button
                key={path.id}
                type="button"
                role="tab"
                aria-selected={alertId === path.id}
                className={`tone-${path.tone}${alertId === path.id ? " on" : ""}`}
                onClick={() => {
                  setAlertId(path.id);
                  revealStepContent();
                }}
              >
                <strong>{path.title}</strong>
                <small>{path.who}</small>
              </button>
            ))}
          </div>

          <ol className={`fatigue-alert-flow tone-${alert.tone}`}>
            {alert.steps.map((step, index) => (
              <li key={`${alert.id}-${step.who}-${index}`} style={{ animationDelay: `${index * 70}ms` }}>
                <b>{index + 1}</b>
                <div>
                  <strong>{step.who}</strong>
                  <p>{step.does}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      )}

      {moment === "alerta" && beat === 3 && (
        <section className="fatigue-scene" key="volta" aria-labelledby="fatigue-volta-title">
          <h2 id="fatigue-volta-title">Quem pode voltar</h2>
          <article className="fatigue-card punch">
            <h3>Depois da sala</h3>
            <p>Apto: a Central libera e o líder fica sabendo. Inapto: você sai da atividade crítica e segue com o gestor e o ambulatório.</p>
          </article>
          <article className="fatigue-card">
            <h3>Se o Prontos vier alterado</h3>
            <p>O gestor trata. Conforme o nível, pode haver conversa de segurança, pausa da atividade crítica ou ida ao ambulatório. Depois de inaptidão no teste, o Médico do Trabalho decide a aptidão, com a equipe de saúde.</p>
          </article>
        </section>
      )}

      <section className="fatigue-actors" aria-labelledby="fatigue-atores-title">
        <h2 id="fatigue-atores-title">Quem age</h2>
        <ul>
          {fatigueActors.map((actor) => (
            <li key={actor.id}>
              <strong>{actor.title}</strong>
              <p>{actor.does}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="fatigue-now">
        <h2>Se o sono chegar agora</h2>
        <p>{fatigueGuide.culture} Ninguém pode mandar continuar a tarefa crítica.</p>
      </section>

      <p className="fatigue-source-link">
        <Link href="/documentos/src-pgu-vz-hsm-sst-034">Abrir o Programa Gestão de Fadiga</Link>
      </p>

      <GuideSourceBar sources={programSource} showTitles />
    </AppShell>
  );
}
