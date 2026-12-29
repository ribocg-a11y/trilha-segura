import { useState } from "react";
import type { DialogueStep } from "@/lib/clarify";

export default function ClarifyCard({
  step,
  onChoose,
  onExplain,
  onReset,
}: {
  step: DialogueStep;
  onChoose: (slot: string, value: string) => void;
  onExplain: (text: string) => void;
  onReset: () => void;
}) {
  const [draft, setDraft] = useState("");
  if (step.kind === "ready") return null;

  function submitExplanation() {
    const text = draft.trim();
    if (!text) return;
    onExplain(text);
    setDraft("");
  }

  return (
    <section className="clarify-card">
      <span className="eyebrow">ANTES DE RESPONDER</span>
      <ol className="clarify-layers">
        {(step.layers ?? []).map((layer, index) => (
          <li key={layer.id} className={layer.done ? "done" : ""}>
            <b>{index + 1}</b>
            <span>{layer.label}</span>
          </li>
        ))}
      </ol>
      {(step.understood ?? []).length > 1 && (
        <div className="understood-strip">
          {(step.understood ?? []).map((item) => <span key={item}>{item}</span>)}
        </div>
      )}
      <h2>{step.prompt}</h2>
      <p>{step.reason}</p>
      {step.kind !== "gap" && (
        <div className="clarify-options">
          {step.options.map((option) => (
            <button key={option.id} onClick={() => onChoose(step.kind === "confirm-term" ? "term" : step.slot, option.id)}>
              {option.label}
            </button>
          ))}
        </div>
      )}
      <div className="clarify-explain">
        <label htmlFor="clarify-explain">Se preferir, explique com suas palavras</label>
        <div>
          <input
            id="clarify-explain"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => { if (event.key === "Enter") submitExplanation(); }}
            placeholder="Ex.: é solda elétrica na oficina"
          />
          <button className="ask-button" onClick={submitExplanation}>Continuar</button>
        </div>
      </div>
      <button className="text-button" onClick={onReset}>Recomeçar a pergunta</button>
    </section>
  );
}
