import { useEffect, useMemo, useState } from "react";
import { BookOpen, Search } from "lucide-react";
import AppShell from "@/components/AppShell";
import { glossaryAreas, glossaryEntries, glossaryLetter, replacedAcronyms } from "@/lib/glossary-data";

export default function Glossary() {
  const [query, setQuery] = useState("");
  const [area, setArea] = useState("");
  const [letter, setLetter] = useState("");
  const [selected, setSelected] = useState(glossaryEntries[0]?.acronym ?? "");

  const letters = useMemo(() => [...new Set(glossaryEntries.map((entry) => glossaryLetter(entry.acronym)))], []);

  const filtered = useMemo(() => {
    const value = query.trim().toLowerCase();
    return glossaryEntries.filter((entry) => {
      const haystack = `${entry.acronym} ${entry.term} ${entry.area} ${entry.definition} ${entry.context} ${(entry.aliases ?? []).join(" ")}`.toLowerCase();
      const matchesQuery = !value || haystack.includes(value);
      const matchesArea = !area || entry.area === area;
      const matchesLetter = !letter || glossaryLetter(entry.acronym) === letter;
      return matchesQuery && matchesArea && matchesLetter;
    });
  }, [area, letter, query]);

  const current = filtered.find((entry) => entry.acronym === selected) ?? filtered[0];

  useEffect(() => {
    if (current && current.acronym !== selected) setSelected(current.acronym);
  }, [current, selected]);

  function choose(acronym: string) {
    setSelected(acronym);
    if (window.matchMedia("(max-width: 980px)").matches) {
      document.getElementById("sigla-detalhe")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  return (
    <AppShell eyebrow="LINGUAGEM DE TRABALHO" title="Vazante · Siglas" active="Início">
      <section className="siglas-hero">
        <div>
          <span className="eyebrow">DICIONÁRIO DE SIGLAS</span>
          <h1>Ache a sigla e leia o significado no mesmo lugar</h1>
          <p>Busque pela sigla, pelo nome completo ou pela área. Cada verbete traz a fonte do acervo oficial da Nexa.</p>
        </div>
        <div className="siglas-count">
          <strong>{glossaryEntries.length}</strong>
          <span>siglas no dicionário</span>
        </div>
      </section>

      <label className="siglas-search">
        <Search size={18} />
        <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Ex.: PPT, diálogo diário, emergência" aria-label="Buscar uma sigla" />
      </label>

      <div className="siglas-filters" role="tablist" aria-label="Filtrar por área">
        <button className={!area ? "active" : ""} onClick={() => setArea("")}>Todas as áreas</button>
        {glossaryAreas.map((item) => (
          <button key={item} className={area === item ? "active" : ""} onClick={() => setArea(item)}>{item}</button>
        ))}
      </div>

      <div className="siglas-letters" aria-label="Filtrar por letra">
        <button className={!letter ? "active" : ""} onClick={() => setLetter("")}>A–Z</button>
        {letters.map((item) => (
          <button key={item} className={letter === item ? "active" : ""} onClick={() => setLetter(item)}>{item}</button>
        ))}
      </div>

      <p className="siglas-result">{filtered.length} {filtered.length === 1 ? "sigla encontrada" : "siglas encontradas"}</p>

      <div className="siglas-layout">
        <div className="siglas-grid">
          {filtered.map((entry) => (
            <button key={entry.acronym} className={current?.acronym === entry.acronym ? "sigla-card selected" : "sigla-card"} onClick={() => choose(entry.acronym)}>
              <strong>{entry.acronym}</strong>
              <span>{entry.term}</span>
              <small>{entry.area}</small>
            </button>
          ))}
          {filtered.length === 0 && (
            <div className="siglas-empty">
              <BookOpen size={22} />
              <strong>Nenhuma sigla com esse filtro</strong>
              <span>Tente outra letra, outra área ou o nome completo.</span>
            </div>
          )}
        </div>

        {current && (
          <aside className="sigla-detail" id="sigla-detalhe">
            <span className="status-tag received">{current.area}</span>
            <p className="sigla-detail-acronym">{current.acronym}</p>
            <h2>{current.term}</h2>
            <p>{current.definition}</p>
            <div className="sigla-context">
              <strong>Onde aparece</strong>
              <span>{current.context}</span>
            </div>
            <small>{current.source.title} · {current.source.page} · {current.source.revision}</small>
          </aside>
        )}
      </div>

      <section className="siglas-replaced">
        <span className="eyebrow">NOMES ANTIGOS</span>
        <h2>Siglas que o padrão já substituiu</h2>
        <p>Se o texto da frente ainda usar o nome antigo, leia pelo termo atual.</p>
        <div className="siglas-replaced-grid">
          {replacedAcronyms.map((item) => (
            <article key={item.old}>
              <strong>{item.old}</strong>
              <span>agora é {item.current}</span>
              <small>{item.note}</small>
            </article>
          ))}
        </div>
      </section>
    </AppShell>
  );
}
