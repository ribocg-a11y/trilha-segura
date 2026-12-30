import { useEffect, useMemo, useState } from "react";
import AppShell from "@/components/AppShell";
import { assetUrl } from "@/lib/asset-url";
import {
  comunicadosOnDate,
  formatComunicadoDate,
  latestComunicados,
  markComunicadosRead,
} from "@/lib/comunicados";
import { useComunicados } from "@/hooks/useComunicados";

export default function Comunicados() {
  const { items } = useComunicados();
  const [date, setDate] = useState("");
  const latest = useMemo(() => latestComunicados(items, 4), [items]);
  const filtered = useMemo(() => (date ? comunicadosOnDate(items, date) : []), [items, date]);

  useEffect(() => {
    if (items.length > 0) markComunicadosRead(items);
  }, [items]);

  return (
    <AppShell eyebrow="AVISOS DA UNIDADE" title="Vazante · Comunicado" active="Comunicado">
      <section className="prazos-hero">
        <span className="eyebrow">COMUNICADO</span>
        <h1>O que a unidade precisa avisar</h1>
        <p>Os quatro comunicados mais recentes ficam nesta página. O histórico completo permanece guardado e pode ser consultado pela data.</p>
      </section>

      <section className="comunicado-filter">
        <label>
          Buscar por data
          <input type="date" value={date} onChange={(event) => setDate(event.target.value)} aria-label="Escolher data dos comunicados" />
        </label>
        {date && <button type="button" className="text-button" onClick={() => setDate("")}>Limpar data</button>}
      </section>

      {date ? (
        <section className="comunicado-list">
          {filtered.map((item) => <ComunicadoCard key={item.id} item={item} />)}
        </section>
      ) : (
        <section className="comunicado-list">
          {latest.length === 0 && <p className="panel-empty">Ainda não há comunicados publicados.</p>}
          {latest.map((item) => <ComunicadoCard key={item.id} item={item} />)}
        </section>
      )}
    </AppShell>
  );
}

function ComunicadoCard({ item }: { item: { id: string; publishedAt: string; kind: "texto" | "imagem"; text?: string; imagePath?: string; imageAlt?: string } }) {
  return (
    <article className="comunicado-card">
      <span className="eyebrow">{formatComunicadoDate(item.publishedAt)}</span>
      {item.kind === "imagem" && item.imagePath && (
        <img src={assetUrl(item.imagePath)} alt={item.imageAlt || "Comunicado da unidade"} />
      )}
      {item.text && <p>{item.text}</p>}
    </article>
  );
}
