import { FileText } from "lucide-react";
import { Link } from "wouter";
import type { GuideSource } from "@/lib/field-guides";

export default function GuideSourceBar({ sources, showTitles = false }: { sources: GuideSource[]; showTitles?: boolean }) {
  return (
    <section className="guide-source-bar">
      <div>
        <span className="eyebrow">FONTE OFICIAL</span>
        <strong>O conteúdo desta tela vem do padrão Nexa.</strong>
      </div>
      <div className="guide-source-links">
        {sources.map((source) => (
          <Link key={source.id} href={`/documentos/${source.id}`} className="guide-source-link">
            <FileText size={15} />
            <span>{showTitles ? source.title : `${source.code} · rev. ${source.revision} · ${source.page}`}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
