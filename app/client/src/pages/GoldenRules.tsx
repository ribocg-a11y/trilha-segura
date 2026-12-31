import { useMemo, useState } from "react";
import { ArrowRight, Search, ShieldCheck } from "lucide-react";
import { Link } from "wouter";
import AppShell from "@/components/AppShell";
import GuideSourceBar from "@/components/GuideSourceBar";
import { goldenRules, goldenRulesIntro, goldenRulesSource } from "@/lib/field-guides";

export default function GoldenRules() {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(1);

  const filtered = useMemo(() => {
    const value = query.trim().toLowerCase();
    if (!value) return goldenRules;
    return goldenRules.filter((rule) => `${rule.number} ${rule.title} ${rule.rule} ${rule.definition}`.toLowerCase().includes(value));
  }, [query]);

  const current = filtered.find((rule) => rule.number === selected) ?? filtered[0] ?? goldenRules[0];

  return (
    <AppShell eyebrow="CAMPO · REGRAS PELA VIDA" title="Vazante · Regras de Ouro" active="Início">
      <section className="guide-hero">
        <div>
          <span className="eyebrow">PG-SUS-SSO-053-PT · REV. 2.0</span>
          <h1>As 12 Regras de Ouro do turno</h1>
          <p>{goldenRulesIntro.definition}</p>
        </div>
        <div className="guide-hero-count">
          <ShieldCheck size={22} />
          <strong>12</strong>
          <span>regras obrigatórias</span>
        </div>
      </section>

      <section className="guide-callouts">
        <article>
          <span className="eyebrow">PARA QUEM VALE</span>
          <p>{goldenRulesIntro.application}</p>
        </article>
        <article>
          <span className="eyebrow">O QUE O PADRÃO PEDE</span>
          <p>{goldenRulesIntro.adoption}</p>
        </article>
        <article>
          <span className="eyebrow">COMPROMISSO</span>
          <p>{goldenRulesIntro.commitment}</p>
        </article>
      </section>

      <label className="guide-search">
        <Search size={18} />
        <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Busque por altura, energia, espaço confinado..." aria-label="Buscar uma regra de ouro" />
      </label>

      <div className="guide-rule-layout">
        <div className="guide-rule-list" role="list">
          {filtered.map((rule) => (
            <button
              key={rule.number}
              className={current.number === rule.number ? "guide-rule-item active" : "guide-rule-item"}
              onClick={() => {
                setSelected(rule.number);
                if (window.matchMedia("(max-width: 980px)").matches) {
                  document.getElementById("regra-detalhe")?.scrollIntoView({ behavior: "smooth", block: "start" });
                }
              }}
            >
              <b>{String(rule.number).padStart(2, "0")}</b>
              <span>
                <strong>{rule.title}</strong>
                <small>{rule.rule}</small>
              </span>
            </button>
          ))}
          {filtered.length === 0 && <p className="panel-empty">Nenhuma regra encontrada com esse termo.</p>}
        </div>

        {current && (
          <article id="regra-detalhe" className="guide-rule-detail">
            <span className="eyebrow">REGRA {String(current.number).padStart(2, "0")}</span>
            <h2>{current.title}</h2>
            <p className="guide-rule-lead">{current.rule}</p>
            <div className="guide-rule-block">
              <strong>O que isso significa</strong>
              <p>{current.definition}</p>
            </div>
            <div className="guide-rule-block">
              <strong>No turno, confira</strong>
              <ul>
                {current.checks.map((item) => <li key={item}>{item}</li>)}
              </ul>
            </div>
            <small>{goldenRulesSource.code} · {current.page}</small>
          </article>
        )}
      </div>

      <section className="guide-next">
        <div>
          <span className="eyebrow">SE A REGRA NÃO PUDER SER CUMPRIDA</span>
          <h2>Pare e use o direito de recusa</h2>
          <p>O direito de recusa assegura o direito de não iniciar ou de interromper atividade com grave e iminente risco.</p>
        </div>
        <Link href="/direito-de-recusa" className="primary-button">Abrir direito de recusa <ArrowRight size={15} /></Link>
      </section>

      <GuideSourceBar sources={[goldenRulesSource]} />
    </AppShell>
  );
}
