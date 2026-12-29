import { FileText } from "lucide-react";
import { Link } from "wouter";
import AppShell from "@/components/AppShell";
import { officialDocuments } from "@/lib/pilot-data";

export default function Documents() {
  return (
    <AppShell eyebrow="ACERVO RECEBIDO" title="Vazante · Documentos" active="Documentos">
      <section className="prazos-hero">
        <span className="eyebrow">DOCUMENTOS · FONTES RECEBIDAS</span>
        <h1>Abra a versão oficial antes de usar</h1>
        <p>Cada cartão mostra código, revisão e status. Nenhum documento abaixo está publicado como regra vigente.</p>
      </section>
      <div className="document-grid">
        {officialDocuments.map((document) => (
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
      </div>
    </AppShell>
  );
}
