import { useMemo, useState } from "react";
import AppShell from "@/components/AppShell";
import { glossaryEntries } from "@/lib/support-data";

export default function Glossary() {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(glossaryEntries[0]?.acronym ?? "");
  const filtered = useMemo(() => {
    const value = query.trim().toLowerCase();
    if (!value) return glossaryEntries;
    return glossaryEntries.filter((entry) => `${entry.acronym} ${entry.term} ${entry.area} ${entry.definition}`.toLowerCase().includes(value));
  }, [query]);
  const current = filtered.find((entry) => entry.acronym === selected) ?? filtered[0];

  return (
    <AppShell eyebrow="LINGUAGEM DE TRABALHO" title="Vazante · Siglas" active="Buscar">
      <section className="prazos-hero">
        <span className="eyebrow">DICIONÁRIO DE SIGLAS</span>
        <h1>Entenda a sigla no contexto do trabalho</h1>
        <p>O significado aparece com fonte e exemplo de uso. Nada aqui substitui o procedimento oficial.</p>
      </section>
      <div className="field-ask">
        <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Ex.: PGR, ASO, PAE" aria-label="Buscar uma sigla" />
      </div>
      <div className="glossary-layout support-glossary">
        <div className="glossary-list">
          {filtered.map((entry) => (
            <button key={entry.acronym} className={current?.acronym === entry.acronym ? "glossary-item selected" : "glossary-item"} onClick={() => setSelected(entry.acronym)}>
              <strong>{entry.acronym}</strong>
              <span>{entry.term}</span>
              <small>{entry.area}</small>
            </button>
          ))}
        </div>
        {current && (
          <div className="glossary-detail">
            <span className="status-tag received">{current.area}</span>
            <h3>{current.acronym} · {current.term}</h3>
            <p>{current.definition}</p>
            <div className="glossary-context"><strong>Onde aparece</strong><span>{current.context}</span></div>
            <small>{current.source.title} · {current.source.revision}</small>
          </div>
        )}
      </div>
    </AppShell>
  );
}
