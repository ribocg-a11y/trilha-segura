import { FileText, Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link } from "wouter";
import AppShell from "@/components/AppShell";
import { catalogGroup, loadAcervoCatalog, type CatalogItem } from "@/lib/acervo-catalog";
import { officialDocuments } from "@/lib/pilot-data";

const filters = [
  { id: "todos", label: "Todos" },
  { id: "campo", label: "Campo" },
  { id: "fadiga", label: "Fadiga" },
  { id: "circulacao", label: "Circulação" },
  { id: "formularios", label: "Formulários" },
  { id: "vazante", label: "Vazante" },
] as const;

export default function Documents() {
  const [items, setItems] = useState<CatalogItem[]>([]);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<(typeof filters)[number]["id"]>("todos");

  useEffect(() => {
    void loadAcervoCatalog().then((catalog) => setItems(catalog.itens)).catch(() => setItems([]));
  }, []);

  const visible = useMemo(() => {
    const fold = (value: string) => value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
    const normalized = fold(query.trim());
    const featured = new Set(officialDocuments.map((document) => document.code));
    return items.filter((item) => {
      if (featured.has(item.codigo) && item.tipo !== "formulario") return false;
      const group = catalogGroup(item);
      const haystack = fold(`${item.codigo} ${item.titulo} ${item.papel}`);
      const matchesFilter = filter === "todos"
        || (filter === "campo" && /regras de ouro|direito de recusa|fale facil|trabalhos a quente|analise preliminar|\bapr\b|petar|risco critico|avaliacao de risco/.test(haystack))
        || group === filter;
      return matchesFilter && (!normalized || haystack.includes(normalized));
    });
  }, [items, query, filter]);

  return (
    <AppShell eyebrow="ACERVO OFICIAL" title="Vazante · Documentos" active="Documentos">
      <section className="prazos-hero">
        <span className="eyebrow">DOCUMENTOS · PADRÃO NEXA</span>
        <h1>Abra a referência antes de executar</h1>
        <p>Busque pelo código, pelo nome ou pelo uso no turno. Todos os documentos do acervo são oficiais e são o padrão da Nexa.</p>
      </section>
      <div className="document-toolbar">
        <label className="document-search">
          <Search size={18} />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Ex.: regras de ouro, fadiga, PG-SUS-SSO-114" aria-label="Buscar documento do acervo" />
        </label>
        <div className="document-filters">
          {filters.map((item) => (
            <button key={item.id} className={filter === item.id ? "active" : ""} onClick={() => setFilter(item.id)}>{item.label}</button>
          ))}
        </div>
      </div>
      <div className="document-grid">
        {filter === "todos" && !query.trim() && officialDocuments.map((document) => (
          <Link key={document.id} href={`/documentos/${document.id}`} className="document-card">
            <div className="document-card-icon"><FileText size={20} /></div>
            <div>
              <span className="status-tag warning">{document.revision}</span>
              <h3>{document.title}</h3>
              <p>{document.purpose}</p>
              <small>{document.code}</small>
            </div>
          </Link>
        ))}
        {visible.map((item) => (
          <Link key={item.id} href={`/documentos/${item.id}`} className="document-card">
            <div className="document-card-icon"><FileText size={20} /></div>
            <div>
              <span className="status-tag warning">{item.revisao}</span>
              <h3>{item.titulo}</h3>
              <p>{item.papel}</p>
              <small>{item.codigo}</small>
            </div>
          </Link>
        ))}
      </div>
      {items.length === 0 && <p className="panel-empty">Carregando o acervo oficial…</p>}
      {visible.length === 0 && items.length > 0 && <p className="panel-empty">Nenhum documento do acervo corresponde a essa busca.</p>}
    </AppShell>
  );
}
