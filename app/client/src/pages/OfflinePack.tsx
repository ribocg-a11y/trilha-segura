import { CloudOff, ExternalLink, PhoneCall, Radio } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "wouter";
import { toast } from "sonner";
import AppShell from "@/components/AppShell";
import { assetUrl } from "@/lib/asset-url";
import { recordUsage } from "@/lib/local-store";
import { loadOfflinePack, saveOfflinePack, type OfflinePack } from "@/lib/offline-pack";
import { loadAcervoCatalog, type CatalogItem } from "@/lib/acervo-catalog";
import { resolveAllContentSlots } from "@/lib/content-slots";

export default function OfflinePackPage() {
  const [pack, setPack] = useState<OfflinePack | null>(null);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [catalogItems, setCatalogItems] = useState<CatalogItem[]>([]);

  useEffect(() => {
    void loadOfflinePack()
      .then((result) => {
        setPack(result.pack);
        setSaved(result.saved);
      })
      .catch(() => setError("Não foi possível abrir o pacote neste aparelho. Conecte-se uma vez e salve a consulta offline."));
    void loadAcervoCatalog().then((catalog) => setCatalogItems(catalog.itens)).catch(() => setCatalogItems([]));
  }, []);

  const slots = resolveAllContentSlots(catalogItems);

  async function handleSave() {
    setSaving(true);
    try {
      const next = await saveOfflinePack();
      setPack(next);
      setSaved(true);
      recordUsage("offline", "pacote salvo");
      toast.success("Consulta offline salva neste aparelho", { description: "Emergência, controles e documentos do pacote ficam abríveis sem conexão." });
    } catch {
      toast("Não foi possível salvar agora", { description: "Conecte-se e tente de novo. Se o pacote já estiver salvo, ele continua abrível." });
    } finally {
      setSaving(false);
    }
  }

  return (
    <AppShell eyebrow="CAMPO · SEM CONEXÃO" title="Vazante · Consulta offline">
      <section className="prazos-hero">
        <span className="eyebrow">PACOTE OFFLINE DE CAMPO</span>
        <h1>Consulte o essencial sem conexão</h1>
        <p>Emergência da unidade, controles críticos e documentos obrigatórios ficam visíveis neste aparelho depois de salvar.</p>
      </section>

      <section className="offline-status-card">
        <CloudOff size={18} />
        <div>
          <strong>{saved ? "Pacote salvo neste aparelho" : "Pacote ainda não salvo neste aparelho"}</strong>
          <span>{saved ? "Esta consulta abre mesmo sem rede." : "Salve agora, com conexão, para abrir depois no campo."}</span>
        </div>
        <button className="primary-button" onClick={() => void handleSave()} disabled={saving}>
          {saving ? "Salvando…" : saved ? "Atualizar pacote" : "Salvar pacote"}
        </button>
      </section>

      {error && <p className="panel-empty">{error}</p>}

      {pack && (
        <>
          <section className="offline-section">
            <span className="eyebrow">EMERGÊNCIA VAZANTE</span>
            <h2>Canais oficiais de acionamento</h2>
            <div className="offline-channel-grid">
              {pack.emergency.channels.map((channel) => (
                <article key={channel.label} className="offline-channel-card">
                  <span>{channel.label === "Rádio Canal 02" ? <Radio size={16} /> : <PhoneCall size={16} />}</span>
                  <div>
                    <strong>{channel.label}</strong>
                    {channel.detail && <small>{channel.detail}</small>}
                    <b>{channel.number}</b>
                  </div>
                  {channel.href ? <a className="primary-button" href={channel.href}>Ligar</a> : <em>Repita 3 vezes: EMERGÊNCIA!</em>}
                </article>
              ))}
            </div>
            {pack.emergency.report && (
              <div className="offline-note-block">
                <strong>O que informar</strong>
                <ol>{pack.emergency.report.map((item) => <li key={item}>{item}</li>)}</ol>
              </div>
            )}
            <div className="offline-siren-grid">
              {pack.emergency.siren.map((item) => (
                <article key={item.tones}>
                  <strong>{item.tones}</strong>
                  <span>{item.meaning}</span>
                </article>
              ))}
            </div>
            <p className="offline-source">{pack.emergency.source}</p>
            <Link href="/emergencia" className="text-button">Abrir a página completa de emergência</Link>
          </section>

          <section className="offline-section">
            <span className="eyebrow">CONTROLES CRÍTICOS</span>
            <h2>O que o pacote já consegue mostrar</h2>
            {slots.map((slot) => (
              <article key={slot.activityId} className="offline-control-card">
                <div className="offline-control-head">
                  <strong>{slot.activityName}</strong>
                  {slot.stateLabels.map((label) => (
                    <span key={label} className={slot.state === "padrao_nexa" ? "status-tag received" : "status-tag warning"}>{label}</span>
                  ))}
                </div>
                <p>{slot.notice}</p>
                {slot.controls.length > 0 ? (
                  <ul>{slot.controls.map((item) => <li key={item.id}>{item.title}</li>)}</ul>
                ) : (
                  <p>Leia os controles em {slot.nexaDocumentCode}. A norma geral de teste não entra como Padrão Nexa.</p>
                )}
              </article>
            ))}
          </section>

          <section className="offline-section">
            <span className="eyebrow">DOCUMENTOS OBRIGATÓRIOS</span>
            <h2>Abra a referência do pacote</h2>
            <div className="offline-doc-list">
              {pack.requiredDocuments.map((document) => (
                <article key={document.id} className="offline-doc-card">
                  <div>
                    <span className="status-tag received">PADRÃO NEXA</span>
                    <h3>{document.title}</h3>
                    <p>{document.code} · revisão {document.revision}</p>
                  </div>
                  <div className="offline-doc-actions">
                    <Link href={`/documentos/${document.id}`} className="primary-button">Abrir no App</Link>
                    {document.path && (
                      <a className="text-button source-link" href={assetUrl(document.path)} target="_blank" rel="noreferrer">
                        <ExternalLink size={15} /> Abrir arquivo
                      </a>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </section>

          <p className="limit-note">{pack.note}</p>
        </>
      )}
    </AppShell>
  );
}
