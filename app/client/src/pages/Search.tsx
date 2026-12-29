import { useState } from "react";
import AppShell from "@/components/AppShell";
import ClarifyCard from "@/components/ClarifyCard";
import { applyChoice, applyExplanation, startDialogue, type BuiltAnswer, type DialogueState, type DialogueStep } from "@/lib/clarify";
import { recordUsage } from "@/lib/local-store";

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [dialogue, setDialogue] = useState<DialogueState | null>(null);
  const [step, setStep] = useState<DialogueStep | null>(null);
  const [answer, setAnswer] = useState<BuiltAnswer | null>(null);

  function begin(text: string) {
    const started = startDialogue(text);
    setQuery(text);
    setDialogue(started.state);
    setStep(started.step);
    setAnswer(started.step.kind === "ready" ? started.step.answer : null);
    recordUsage("busca", text);
  }

  function choose(slot: string, value: string) {
    if (!dialogue) return;
    const next = applyChoice(dialogue, slot, value);
    setDialogue(next.state);
    setStep(next.step);
    setAnswer(next.step.kind === "ready" ? next.step.answer : null);
  }

  function explain(text: string) {
    if (!dialogue) return;
    const next = applyExplanation(dialogue, text);
    setDialogue(next.state);
    setStep(next.step);
    setAnswer(next.step.kind === "ready" ? next.step.answer : null);
  }

  function reset() {
    setDialogue(null);
    setStep(null);
    setAnswer(null);
  }

  return (
    <AppShell eyebrow="BUSCA DA TRILHA" title="Vazante · Buscar" active="Buscar">
      <section className="prazos-hero">
        <span className="eyebrow">PERGUNTE DO SEU JEITO</span>
        <h1>O que você precisa resolver?</h1>
        <p>A busca só responde quando o pedido estiver claro. Se faltar processo, local ou termo, o App pergunta antes.</p>
      </section>
      <div className="field-ask">
        <input value={query} onChange={(event) => { setQuery(event.target.value); reset(); }} onKeyDown={(event) => { if (event.key === "Enter" && query.trim()) begin(query); }} placeholder="Ex.: solda, oxicorte, prazo do relatório" aria-label="Buscar uma dúvida" />
        <button className="primary-button" onClick={() => query.trim() && begin(query)}>Perguntar</button>
      </div>
      {step && step.kind !== "ready" && <ClarifyCard step={step} onChoose={choose} onExplain={explain} onReset={reset} />}
      {step?.kind === "ready" && <div className="understood-strip">{step.understood.map((item) => <span key={item}>{item}</span>)}</div>}
      {answer && (
        <section className="answer-card">
          <div className="answer-top"><div><span className="eyebrow orange">RESPOSTA DA TRILHA · {answer.type.toUpperCase()}</span><h2>{answer.answer}</h2></div></div>
          <div className="answer-action"><strong>Próximo passo</strong><span>{answer.action}</span></div>
          <ul className="answer-checks">{answer.checks.map((item) => <li key={item}>{item}</li>)}</ul>
          <div className="source-proof"><strong>{answer.source.title}</strong><span>{answer.source.revision} · {answer.source.validity}</span></div>
        </section>
      )}
    </AppShell>
  );
}
