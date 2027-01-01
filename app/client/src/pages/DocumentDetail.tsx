import { AlertTriangle, ExternalLink } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useRoute } from "wouter";
import AppShell from "@/components/AppShell";
import OfficialQr from "@/components/OfficialQr";
import { catalogToDocument, loadAcervoCatalog, publishedDocumentPath } from "@/lib/acervo-catalog";
import { officialDocuments, type OfficialDocument } from "@/lib/pilot-data";
import { assetUrl, routerBase } from "@/lib/asset-url";

export default function DocumentDetail() {
  const [, params] = useRoute("/documentos/:documentId");
  const [document, setDocument] = useState<OfficialDocument | null>(
    officialDocuments.find((item) => item.id === params?.documentId) ?? null,
  );
  const [ready, setReady] = useState(Boolean(document));

  useEffect(() => {
    const current = officialDocuments.find((item) => item.id === params?.documentId) ?? null;
    if (current) {
      setDocument(current);
      setReady(true);
      return;
    }
    void loadAcervoCatalog()
      .then((catalog) => {
        const item = catalog.itens.find((entry) => entry.id === params?.documentId || entry.codigo === params?.documentId);
        const featured = officialDocuments.find((entry) => entry.id === params?.documentId || entry.code === item?.codigo);
        const catalogDocument = item ? catalogToDocument(item) : null;
        setDocument(featured ? { ...featured, path: featured.path || catalogDocument?.path } : catalogDocument);
      })
      .catch(() => setDocument(null))
      .finally(() => setReady(true));
  }, [params?.documentId]);

  if (!ready) {
    return (
      <AppShell eyebrow="ACERVO OFICIAL" title="Abrindo documento" active="Documentos">
        <p>Carregando a referência oficial…</p>
      </AppShell>
    );
  }

  if (!document) {
    return (
      <AppShell eyebrow="ACERVO OFICIAL" title="Documento não encontrado" active="Documentos">
        <p>Este código ainda não está no acervo oficial da Nexa.</p>
        <Link href="/documentos">Voltar aos documentos</Link>
      </AppShell>
    );
  }

  return (
    <AppShell eyebrow="VERSÃO OFICIAL NO APP" title={document.code} active="Documentos">
      <section className="prazos-hero">
        <span className="eyebrow">LEITOR DOCUMENTAL</span>
        <h1>{document.title}</h1>
        <p>{document.purpose}</p>
      </section>
      <div className="prazos-warning"><AlertTriangle size={16} /><span>Padrão oficial da Nexa · revisão {document.revision}.</span></div>
      {document.changed && <div className="changed-box"><strong>O que mudou</strong><span>{document.changed}</span></div>}
      <Link href="/documentos" className="page-back-link">Voltar aos documentos</Link>
      <div className="document-reading">
        <p><strong>Como usar.</strong> {document.howToUse}</p>
        {(document.path || publishedDocumentPath(document.code)) && <a className="text-button source-link" href={assetUrl(document.path || publishedDocumentPath(document.code))} target="_blank" rel="noreferrer"><ExternalLink size={15} /> Abrir arquivo oficial</a>}
        {!(document.path || publishedDocumentPath(document.code)) && <p>O arquivo original permanece no acervo da unidade. Use a busca do App pelo código {document.code} para ler o trecho oficial.</p>}
        <OfficialQr value={`${window.location.origin}${routerBase()}/documentos/${document.id}`} label={`${document.code} · revisão ${document.revision}`} />
      </div>
    </AppShell>
  );
}
