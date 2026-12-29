import { CheckCircle2, MessageCircle } from "lucide-react";

type AnswerCardProps = {
  answer: string;
  feedback: string | null;
  onFeedback: (value: string) => void;
};

export default function AnswerCard({ answer, feedback, onFeedback }: AnswerCardProps) {
  return (
    <section className="answer-card">
      <p className="answer-text">{answer}</p>
      <div className="feedback">
        <span>Essa resposta resolveu sua dúvida?</span>
        <button className={feedback === "sim" ? "feedback-active" : ""} onClick={() => onFeedback("sim")}><CheckCircle2 size={16} /> Sim</button>
        <button className={feedback === "nao" ? "feedback-active" : ""} onClick={() => onFeedback("nao")}><MessageCircle size={16} /> Ainda não</button>
      </div>
    </section>
  );
}
