import { useState } from "react";
import { toast } from "sonner";
import AppShell from "@/components/AppShell";
import { saveEscalation } from "@/lib/local-store";

export default function Help() {
  const [question, setQuestion] = useState("");

  function send() {
    if (!question.trim()) return;
    const escalation = saveEscalation(question.trim());
    toast.success("Encaminhamento registrado", { description: `${escalation.owner}. ${escalation.returnDeadline}.` });
    setQuestion("");
  }

  return (
    <AppShell eyebrow="PESSOA CERTA" title="Vazante · Ajuda" active="Ajuda e contatos">
      <section className="prazos-hero">
        <span className="eyebrow">AJUDA E CONTATOS</span>
        <h1>Encaminhe a dúvida sem inventar o responsável</h1>
        <p>O dono do tema e o prazo de retorno ainda precisam ser validados pela unidade. O App registra a pergunta e declara essa lacuna.</p>
      </section>
      <div className="prazo-item">
        <div>
          <span className="status-tag warning">RESPONSÁVEL A VALIDAR</span>
          <h3>Fila de encaminhamento</h3>
          <p>Descreva a dúvida. O retorno oficial ainda não tem canal nem prazo publicados.</p>
          <div className="field-ask">
            <input value={question} onChange={(event) => setQuestion(event.target.value)} placeholder="Ex.: quem confirma a documentação da equipe?" />
            <button className="primary-button" onClick={send}>Encaminhar</button>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
