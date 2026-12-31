import { ArrowRight, ShieldAlert } from "lucide-react";
import { Link } from "wouter";
import AppShell from "@/components/AppShell";
import GuideSourceBar from "@/components/GuideSourceBar";
import { refusalGuide, refusalSource } from "@/lib/field-guides";

export default function RightOfRefusal() {
  return (
    <AppShell eyebrow="CAMPO · PARE E REGISTRE" title="Vazante · Direito de recusa" active="Início">
      <section className="guide-hero">
        <div>
          <span className="eyebrow">PG-SUS-SSO-114-PT · REV. 2.0</span>
          <h1>Quando o risco é grave, a atividade para</h1>
          <p>{refusalGuide.definition}</p>
        </div>
        <div className="guide-hero-count yellow">
          <ShieldAlert size={22} />
          <strong>Pare</strong>
          <span>e registre a recusa</span>
        </div>
      </section>

      <section className="guide-steps">
        {refusalGuide.steps.map((step, index) => (
          <article key={step.title}>
            <b>{index + 1}</b>
            <h2>{step.title}</h2>
            <p>{step.detail}</p>
          </article>
        ))}
      </section>

      <section className="guide-split">
        <article className="guide-panel-card">
          <span className="eyebrow">O QUE O TRABALHADOR FAZ</span>
          <h2>Deveres no dia a dia</h2>
          <ul>
            {refusalGuide.workerDuties.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </article>
        <article className="guide-panel-card">
          <span className="eyebrow">FALE FÁCIL</span>
          <h2>Onde registrar</h2>
          <p>{refusalGuide.faleFacil}</p>
          <p>{refusalGuide.siclope}</p>
          <div className="guide-channel-list">
            {refusalGuide.channels.map((channel) => (
              <div key={channel.title}>
                <strong>{channel.title}</strong>
                <span>{channel.detail}</span>
              </div>
            ))}
          </div>
          <a className="text-button" href={refusalGuide.siclopeUrl} target="_blank" rel="noreferrer">Abrir SICLOPE publicado no padrão <ArrowRight size={14} /></a>
        </article>
      </section>

      <section className="guide-next">
        <div>
          <span className="eyebrow">LIDERANÇA</span>
          <h2>A equipe precisa de apoio e controle</h2>
          <p>{refusalGuide.leadership}</p>
        </div>
        <Link href="/regras-de-ouro" className="primary-button">Ver as 12 Regras de Ouro <ArrowRight size={15} /></Link>
      </section>

      <GuideSourceBar sources={[refusalSource]} />
    </AppShell>
  );
}
