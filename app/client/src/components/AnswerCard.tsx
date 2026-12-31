import { CheckCircle2, MessageCircle } from "lucide-react";

type AnswerSource = {
  title: string;
  page?: string;
  revision?: string;
};

type AnswerCardProps = {
  answer: string;
  source?: AnswerSource | null;
  feedback: string | null;
  onFeedback: (value: string) => void;
};

export default function AnswerCard({ answer, source, feedback, onFeedback }: AnswerCardProps) {
  const sourceLine = source
    ? [source.title, source.page, source.revision].filter(Boolean).join(" · ")
    : "";

  return (
    <section className="answer-card">
      <p className="answer-text">{answer}</p>
      {sourceLine && (
        <p className="answer-source">
          <strong>Fonte.</strong> {sourceLine}
        </p>
      )}
      <div className="feedback">
        <span>Essa resposta resolveu sua dúvida?</span>
        <button className={feedback === "sim" ? "feedback-active" : ""} onClick={() => onFeedback("sim")}><CheckCircle2 size={16} /> Sim</button>
        <button className={feedback === "nao" ? "feedback-active" : ""} onClick={() => onFeedback("nao")}><MessageCircle size={16} /> Ainda não</button>
      </div>
    </section>
  );
}
