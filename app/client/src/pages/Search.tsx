import { useState } from "react";
import AppShell from "@/components/AppShell";
import AnswerCard from "@/components/AnswerCard";
import ClarifyCard from "@/components/ClarifyCard";
import { confirmUseful, retryAfterRejection } from "@/lib/ai-runtime";
import { applyChoice, applyExplanation, startDialogue, type BuiltAnswer, type DialogueState, type DialogueStep } from "@/lib/clarify";
import { recordUsage } from "@/lib/local-store";
import { searchTrilha } from "@/lib/trilha-search";

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [dialogue, setDialogue] = useState<DialogueState | null>(null);
  const [step, setStep] = useState<DialogueStep | null>(null);
  const [answer, setAnswer] = useState<BuiltAnswer | null>(null);
  const [searching, setSearching] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [episodeId, setEpisodeId] = useState<string | null>(null);

  async function begin(text: string) {
    setQuery(text);
    setSearching(true);
    setDialogue(null);
    setStep(null);
    setAnswer(null);
    setFeedback(null);
    setEpisodeId(null);
    recordUsage("busca", text);
    const found = await searchTrilha(text);
    setSearching(false);
    if (found.answer) {
      setAnswer(found.answer);
      setEpisodeId(found.episodeId);
      return;
    }
    const started = startDialogue(text);
    setDialogue(started.state);
    setStep(started.step);
    setAnswer(started.step.kind === "ready" ? started.step.answer : null);
  }

  function choose(slot: string, value: string) {
    if (!dialogue) return;
    const next = applyChoice(dialogue, slot, value);
    setDialogue(next.state);
    setStep(next.step);
    setAnswer(next.step.kind === "ready" ? next.step.answer : null);
  }

  async function explain(text: string) {
    setSearching(true);
    const found = await searchTrilha(`${query} ${text}`.trim());
    setSearching(false);
    if (found.answer) {
      setDialogue(null);
      setStep(null);
      setAnswer(found.answer);
      setEpisodeId(found.episodeId);
      return;
    }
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
    setSearching(false);
    setFeedback(null);
    setEpisodeId(null);
  }

  async function giveFeedback(value: string) {
    setFeedback(value);
    if (value === "sim") {
      confirmUseful(episodeId);
      return;
    }
    if (!answer) return;
    const retry = await retryAfterRejection(query, episodeId, answer.answer);
    if (retry) {
      setAnswer(retry.answer);
      setEpisodeId(retry.episodeId);
      setFeedback(null);
    }
  }

  return (
    <AppShell eyebrow="BUSCA DA TRILHA" title="Vazante · Buscar" active="Buscar">
      <section className="prazos-hero">
        <span className="eyebrow">PERGUNTE DO SEU JEITO</span>
        <h1>O que você precisa resolver?</h1>
        <p>A busca consulta o acervo, usa o que o uso já validou e só pergunta de novo quando não encontra nada. Sim e Ainda não ensinam a próxima resposta, sem publicar regra nova.</p>
      </section>
      <div className="field-ask">
        <input value={query} onChange={(event) => { setQuery(event.target.value); reset(); }} onKeyDown={(event) => { if (event.key === "Enter" && query.trim()) void begin(query); }} placeholder="Ex.: solda, oxicorte, prazo do relatório" aria-label="Buscar uma dúvida" />
        <button className="primary-button" onClick={() => query.trim() && void begin(query)}>Perguntar</button>
      </div>
      {searching && <p className="search-status">Buscando no acervo…</p>}
      {step && step.kind !== "ready" && <ClarifyCard step={step} onChoose={choose} onExplain={explain} onReset={reset} />}
      {step?.kind === "ready" && <div className="understood-strip">{step.understood.map((item) => <span key={item}>{item}</span>)}</div>}
      {answer && <AnswerCard answer={answer.answer} feedback={feedback} onFeedback={(value) => void giveFeedback(value)} />}
    </AppShell>
  );
}
