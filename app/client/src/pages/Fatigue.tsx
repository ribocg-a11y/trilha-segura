import { ArrowRight, UsersRound } from "lucide-react";
import { Link } from "wouter";
import AppShell from "@/components/AppShell";
import GuideSourceBar from "@/components/GuideSourceBar";
import { fatigueGuide, fatigueSources } from "@/lib/field-guides";

export default function Fatigue() {
  return (
    <AppShell eyebrow="CAMPO · PRONTIDÃO DO TURNO" title="Vazante · Fadiga" active="Início">
      <section className="guide-hero">
        <div>
          <span className="eyebrow">PGU-VZ-HSM-SST-034-PT · REV. 2.0</span>
          <h1>Se o sono chegou, o turno precisa saber</h1>
          <p>{fatigueGuide.definition}</p>
        </div>
        <div className="guide-hero-count blue">
          <UsersRound size={22} />
          <strong>PRONTOS</strong>
          <span>teste no início da jornada</span>
        </div>
      </section>

      <section className="guide-now">
        <span className="eyebrow">SE ISSO ESTÁ ACONTECENDO AGORA</span>
        <h2>Três ações que o padrão já define</h2>
        <div className="guide-now-grid">
          {fatigueGuide.now.map((item) => (
            <article key={item.title}>
              <strong>{item.title}</strong>
              <p>{item.detail}</p>
            </article>
          ))}
        </div>
        <p className="guide-note">{fatigueGuide.culture}</p>
      </section>

      <section className="guide-split">
        <article className="guide-panel-card">
          <span className="eyebrow">SISTEMA PRONTOS</span>
          <h2>Aptidão e triagem do turno</h2>
          <ul>
            {fatigueGuide.prontos.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </article>
        <article className="guide-panel-card">
          <span className="eyebrow">JORNADA E PAUSAS</span>
          <h2>O que o programa de Vazante registra</h2>
          <ul>
            {fatigueGuide.journey.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </article>
      </section>

      <section className="guide-panel-card">
        <span className="eyebrow">QUEM CONDUZ OU OPERA</span>
        <h2>Deveres do empregado próprio e da contratada</h2>
        <p>{fatigueGuide.corporate}</p>
        <ul className="guide-duty-grid">
          {fatigueGuide.workerDuties.map((item) => <li key={item}>{item}</li>)}
        </ul>
      </section>

      <section className="guide-next">
        <div>
          <span className="eyebrow">DOCUMENTOS DO TEMA</span>
          <h2>Abra o termo, a triagem e os procedimentos</h2>
          <p>Os formulários e os padrões de fadiga estão no acervo oficial da Nexa.</p>
        </div>
        <Link href="/documentos" className="primary-button">Abrir documentos <ArrowRight size={15} /></Link>
      </section>

      <GuideSourceBar sources={fatigueSources} />
    </AppShell>
  );
}
