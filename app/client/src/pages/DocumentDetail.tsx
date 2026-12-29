import { AlertTriangle, ExternalLink } from "lucide-react";
import { Link, useRoute } from "wouter";
import AppShell from "@/components/AppShell";
import OfficialQr from "@/components/OfficialQr";
import { officialDocuments } from "@/lib/pilot-data";
import { assetUrl, routerBase } from "@/lib/asset-url";

export default function DocumentDetail() {
  const [, params] = useRoute("/documentos/:documentId");
  const document = officialDocuments.find((item) => item.id === params?.documentId);

  if (!document) {
    return (
      <AppShell eyebrow="ACERVO RECEBIDO" title="Documento não encontrado" active="Documentos">
        <p>Este código ainda não está no acervo recebido.</p>
        <Link href="/documentos">Voltar aos documentos</Link>
      </AppShell>
    );
  }

  return (
    <AppShell eyebrow="VERSÃO OFICIAL NO APP" title={document.code} active="Documentos">
      <section className="prazos-hero">
        <span className="eyebrow">LEITOR DOCUMENTAL · PILOTO</span>
        <h1>{document.title}</h1>
        <p>{document.purpose}</p>
      </section>
      <div className="prazos-warning"><AlertTriangle size={16} /><span>Revisão {document.revision}. A publicação vigente depende de validação da unidade.</span></div>
      {document.changed && <div className="changed-box"><strong>O que mudou</strong><span>{document.changed}</span></div>}
      <div className="document-reading">
        <p><strong>Como usar.</strong> {document.howToUse}</p>
        {document.path && <a className="text-button source-link" href={assetUrl(document.path)} target="_blank" rel="noreferrer"><ExternalLink size={15} /> Abrir arquivo recebido</a>}
        <OfficialQr value={`${window.location.origin}${routerBase()}/documentos/${document.id}`} label={`${document.code} · revisão ${document.revision}`} />
      </div>
    </AppShell>
  );
}
