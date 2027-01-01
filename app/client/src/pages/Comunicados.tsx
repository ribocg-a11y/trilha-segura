import { useEffect, useMemo, useState } from "react";
import { Expand, X } from "lucide-react";
import AppShell from "@/components/AppShell";
import { assetUrl } from "@/lib/asset-url";
import {
  comunicadosOnDate,
  formatComunicadoDate,
  latestComunicados,
  markComunicadosRead,
  type Comunicado,
} from "@/lib/comunicados";
import { useComunicados } from "@/hooks/useComunicados";

export default function Comunicados() {
  const { items, ready } = useComunicados();
  const [date, setDate] = useState("");
  const [open, setOpen] = useState<Comunicado | null>(null);
  const latest = useMemo(() => latestComunicados(items, 4), [items]);
  const filtered = useMemo(() => (date ? comunicadosOnDate(items, date) : []), [items, date]);
  const dates = useMemo(() => [...new Set(items.map((item) => item.date))], [items]);
  const visible = date ? filtered : latest;

  useEffect(() => {
    if (items.length > 0) markComunicadosRead(items);
  }, [items]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(null);
    };
    window.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [open]);

  return (
    <AppShell eyebrow="AVISOS DA UNIDADE" title="Vazante · Comunicado" active="Comunicado">
      <section className="comunicado-hero">
        <div>
          <span className="eyebrow">COMUNICADO</span>
          <h1>O aviso da unidade, no cartaz e no texto</h1>
          <p>{latest.length === 1 ? "O comunicado mais recente fica nesta página." : `Os ${latest.length} comunicados mais recentes ficam nesta página.`} Toque no cartaz para ampliar. O histórico continua disponível pela data.</p>
        </div>
        <div className="comunicado-count">
          <strong>{items.length}</strong>
          <span>{items.length === 1 ? "comunicado guardado" : "comunicados guardados"}</span>
        </div>
      </section>

      <section className="comunicado-filter">
        <label>
          Buscar por data
          <input type="date" lang="pt-BR" value={date} onChange={(event) => setDate(event.target.value)} aria-label="Escolher data dos comunicados, dia, mês e ano" />
          <small>Use dia, mês e ano. No celular, o seletor segue o idioma do aparelho.</small>
        </label>
        {dates.length > 0 && (
          <div className="comunicado-dates" aria-label="Datas com comunicado">
            {dates.map((item) => (
              <button key={item} type="button" className={date === item ? "active" : ""} onClick={() => setDate(item)}>
                {formatChipDate(item)}
              </button>
            ))}
          </div>
        )}
        {date && <button type="button" className="text-button" onClick={() => setDate("")}>Ver os mais recentes</button>}
      </section>

      {!ready && <p className="panel-empty">Carregando os comunicados da unidade.</p>}
      {ready && items.length === 0 && <p className="panel-empty">Ainda não há comunicados publicados.</p>}
      {ready && date && filtered.length === 0 && <p className="panel-empty">Não há comunicado nesta data. Escolha outro dia ou volte aos mais recentes.</p>}

      {ready && visible.length > 0 && (
        <section className="comunicado-list">
          {visible.map((item) => <ComunicadoCard key={item.id} item={item} onOpen={() => setOpen(item)} />)}
        </section>
      )}

      {open?.imagePath && (
        <div className="comunicado-lightbox" role="dialog" aria-modal="true" aria-label={open.title || "Cartaz do comunicado"} onClick={() => setOpen(null)}>
          <button type="button" className="comunicado-lightbox-close" onClick={() => setOpen(null)} aria-label="Fechar cartaz"><X size={18} /></button>
          <img src={assetUrl(open.imagePath)} alt={open.imageAlt || open.title || "Comunicado da unidade"} onClick={(event) => event.stopPropagation()} />
        </div>
      )}
    </AppShell>
  );
}

function ComunicadoCard({ item, onOpen }: { item: Comunicado; onOpen: () => void }) {
  return (
    <article className="comunicado-card">
      <div className="comunicado-card-head">
        <span className="eyebrow">{formatComunicadoDate(item.publishedAt)}</span>
        {item.kind === "imagem" && <span className="comunicado-kind">Cartaz</span>}
      </div>
      {item.title && <h2>{item.title}</h2>}
      {item.text && <p>{item.text}</p>}
      {item.kind === "imagem" && item.imagePath && (
        <button type="button" className="comunicado-poster" onClick={onOpen}>
          <img src={assetUrl(item.imagePath)} alt={item.imageAlt || item.title || "Comunicado da unidade"} />
          <span><Expand size={15} /> Ampliar cartaz</span>
        </button>
      )}
    </article>
  );
}

function formatChipDate(value: string) {
  const [year, month, day] = value.split("-");
  if (!year || !month || !day) return value;
  return `${day}/${month}`;
}
