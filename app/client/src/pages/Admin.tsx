import { useEffect, useMemo, useState } from "react";
import AppShell from "@/components/AppShell";
import { loadAcervoCatalog, type CatalogItem } from "@/lib/acervo-catalog";
import {
  resolveAdminSlotReadiness,
  SHIFT_LABEL,
  SLOT_STATE_LABEL,
  summarizeAdminShiftReadiness,
  VERIFICATION_STATE_LABEL,
} from "@/lib/admin-readiness";
import {
  AI_DOES_NOT_CHOOSE_OWNER,
  AI_DOES_NOT_COMPLETE_CONTROLS,
  AI_DOES_NOT_RELEASE_MOBILIZATION,
  describeDocumentReading,
} from "@/lib/ai-help";
import { AI_DOES_NOT_PUBLISH, PHOTO_DOES_NOT_APPROVE } from "@/lib/content-slots";
import { learningSnapshot } from "@/lib/learning-store";
import { readAdminSnapshot, type AccessLocationRecord } from "@/lib/local-store";
import { officialDocuments } from "@/lib/pilot-data";
import { assetUrl } from "@/lib/asset-url";

function formatCoord(value?: number) {
  return typeof value === "number" ? value.toFixed(5) : "—";
}

export default function Admin() {
  const [snapshot] = useState(readAdminSnapshot);
  const [learning] = useState(learningSnapshot);
  const [locations, setLocations] = useState<AccessLocationRecord[]>(snapshot.locations);
  const [catalogItems, setCatalogItems] = useState<CatalogItem[]>([]);
  const [catalogReady, setCatalogReady] = useState(false);
  const frequent = useMemo(() => {
    const counts = new Map<string, number>();
    snapshot.usage.forEach((item) => counts.set(item.detail, (counts.get(item.detail) ?? 0) + 1));
    return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8);
  }, [snapshot.usage]);
  const poorPhotos = snapshot.readings.filter((item) => item.lowConfidence);
  const captured = locations.filter((item) => item.status === "capturada");
  const slotReadiness = useMemo(() => resolveAdminSlotReadiness(catalogItems), [catalogItems]);
  const shiftReadiness = summarizeAdminShiftReadiness({});

  useEffect(() => {
    fetch(assetUrl("/api/usage/locations"))
      .then((response) => response.json())
      .then((payload: { items?: AccessLocationRecord[] }) => {
        if (payload.items?.length) setLocations(payload.items);
      })
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    void loadAcervoCatalog()
      .then((catalog) => setCatalogItems(catalog.itens))
      .catch(() => setCatalogItems([]))
      .finally(() => setCatalogReady(true));
  }, []);

  return (
    <AppShell eyebrow="GOVERNANÇA LOCAL" title="Administração" active="Administração">
      <section className="prazos-hero">
        <span className="eyebrow">ACOMPANHAMENTO DA UNIDADE</span>
        <h1>Prontidão das atividades e o que o uso está mostrando</h1>
        <p>Esta área mostra atividades em norma geral de teste, atividades aguardando documento Nexa e atividades já no Padrão Nexa. A IA só aponta código, revisão e o que a foto não permite afirmar. Foto continua sem aprovar atividade. A IA continua sem publicar regra.</p>
      </section>
      <div className="admin-grid">
        <section className="admin-card admin-card-wide">
          <h2>Prontidão das atividades</h2>
          {!catalogReady && <p>Lendo o acervo para resolver as atividades…</p>}
          {catalogReady && (
            <>
              <div className="admin-ready-counts">
                <div><strong>{slotReadiness.normaGeral.length}</strong><span>{SLOT_STATE_LABEL.norma_geral}</span></div>
                <div><strong>{slotReadiness.aguardandoNexa.length}</strong><span>{SLOT_STATE_LABEL.aguardando_nexa}</span></div>
                <div><strong>{slotReadiness.padraoNexa.length}</strong><span>{SLOT_STATE_LABEL.padrao_nexa}</span></div>
              </div>
              <p>Sem o protocolo Nexa da atividade, ela permanece em norma geral de teste e aguardando documento. Norma geral não aparece como Padrão Nexa.</p>
            </>
          )}
        </section>
        <section className="admin-card">
          <h2>Atividades em norma geral</h2>
          {!catalogReady && <p>Lendo o acervo…</p>}
          {catalogReady && slotReadiness.normaGeral.length === 0 && <p>Nenhuma atividade permanece em norma geral de teste.</p>}
          {catalogReady && slotReadiness.normaGeral.map((slot) => (
            <div key={slot.activityId} className="admin-gap">
              <strong>{slot.activityName}</strong>
              <span>{slot.stateLabels.join(" · ")}</span>
              <span>{slot.sourceLabel}</span>
            </div>
          ))}
        </section>
        <section className="admin-card">
          <h2>Atividades aguardando documento Nexa</h2>
          {!catalogReady && <p>Lendo o acervo…</p>}
          {catalogReady && slotReadiness.aguardandoNexa.length === 0 && <p>Nenhuma atividade aguarda documento Nexa.</p>}
          {catalogReady && slotReadiness.aguardandoNexa.map((slot) => (
            <div key={slot.activityId} className="admin-gap">
              <strong>{slot.activityName}</strong>
              <span>{SLOT_STATE_LABEL.aguardando_nexa}: {slot.nexaDocumentCode}</span>
              <span>{slot.nexaDocumentTitle}</span>
            </div>
          ))}
        </section>
        <section className="admin-card">
          <h2>Atividades já no Padrão Nexa</h2>
          {!catalogReady && <p>Lendo o acervo…</p>}
          {catalogReady && slotReadiness.padraoNexa.length === 0 && <p>Nenhuma atividade está no Padrão Nexa ainda.</p>}
          {catalogReady && slotReadiness.padraoNexa.map((slot) => (
            <div key={slot.activityId} className="admin-gap">
              <strong>{slot.activityName}</strong>
              <span>{SLOT_STATE_LABEL.padrao_nexa}</span>
              <span>{slot.nexaDocumentCode} · {slot.nexaDocument?.revisao || slot.sourceLabel}</span>
            </div>
          ))}
        </section>
        <section className="admin-card">
          <h2>Verificações do turno</h2>
          <p>{shiftReadiness.verificationCount} {shiftReadiness.verificationCount === 1 ? "verificação" : "verificações"} no turno atual · {shiftReadiness.context.date} · {SHIFT_LABEL[shiftReadiness.context.shift]}.</p>
          {shiftReadiness.verifications.length === 0 && <p>Nenhuma verificação gravada neste turno.</p>}
          {shiftReadiness.verifications.map((record) => (
            <div key={`${record.activityId}-${record.date}-${record.shift}`} className="admin-gap">
              <strong>{record.activityName}</strong>
              <span>{VERIFICATION_STATE_LABEL[record.state]}</span>
              <span>{record.controls.filter((control) => control.state === "nao_consigo_mostrar").map((control) => control.title).join(" · ") || "Sem lacuna neste registro"}</span>
            </div>
          ))}
        </section>
        <section className="admin-card">
          <h2>Lacunas Travou ainda sem dono</h2>
          <p>{shiftReadiness.travouCount} registro{shiftReadiness.travouCount === 1 ? "" : "s"} Travou neste turno · {shiftReadiness.gapsWithoutOwner.length} ainda sem dono.</p>
          {shiftReadiness.gapsWithoutOwner.length === 0 && <p>Nenhuma lacuna Travou sem dono neste turno.</p>}
          {shiftReadiness.gapsWithoutOwner.map((item) => (
            <div key={item.id} className="admin-gap">
              <strong>{item.activityName}</strong>
              <span>{item.couldNotShow}</span>
              <span>{item.reason}</span>
              <span>Dono: {item.owner}</span>
              {item.draft && <span>{item.draft.text}</span>}
            </div>
          ))}
        </section>
        <section className="admin-card admin-card-wide">
          <h2>IA na leitura, sem criar regra</h2>
          <p>{PHOTO_DOES_NOT_APPROVE} {AI_DOES_NOT_COMPLETE_CONTROLS} {AI_DOES_NOT_RELEASE_MOBILIZATION} {AI_DOES_NOT_CHOOSE_OWNER} {AI_DOES_NOT_PUBLISH}</p>
          {snapshot.readings.length === 0 && <p>Ainda não há leitura de documento neste dispositivo. Quando houver, o painel aponta código, revisão se estiver no registro, e o que a foto não permite afirmar.</p>}
          {snapshot.readings.slice(0, 8).map((item) => {
            const help = describeDocumentReading({ matchedCode: item.matchedCode, typedRevision: item.revision });
            return (
              <div key={item.id} className="admin-gap">
                <strong>{help.code ?? "sem código"}</strong>
                <span>Revisão: {help.revision ?? "ainda não registrada nesta leitura"}</span>
                <span>{help.cannotAssert[0]} {help.cannotAssert[2]}</span>
                <span>{item.quality} · {item.lowConfidence ? "baixa confiança" : "leitura utilizável"}</span>
              </div>
            );
          })}
        </section>
        <section className="admin-card">
          <h2>Aprendizado do uso</h2>
          <p>{learning.episodes} episódio{learning.episodes === 1 ? "" : "s"} · {learning.useful} {learning.useful === 1 ? "memória útil" : "memórias úteis"} · {learning.feedbacks} retorno{learning.feedbacks === 1 ? "" : "s"}.</p>
          {learning.topMemories.length === 0 && <p>Ainda não há resposta marcada como útil neste dispositivo.</p>}
          {learning.topMemories.map((item) => (
            <div key={`${item.normalized || item.match}-${item.answer}`} className="admin-gap">
              <strong>{item.query || item.normalized || "Resposta reforçada"}</strong>
              <span>{item.answer}</span>
              <span>Recompensa {item.reward} · {item.source}</span>
            </div>
          ))}
        </section>
        <section className="admin-card">
          <h2>Lacunas do aprendizado</h2>
          {learning.gaps.length === 0 && <p>Nenhuma resposta marcada como Ainda não neste dispositivo.</p>}
          {learning.gaps.slice(0, 8).map((item) => (
            <div key={item.id} className="admin-gap">
              <strong>{item.query || "Ainda não"}</strong>
              <span>{item.reason}</span>
            </div>
          ))}
        </section>
        <section className="admin-card">
          <h2>Perguntas e usos frequentes</h2>
          {frequent.length === 0 && <p>Ainda não há uso registrado neste dispositivo.</p>}
          {frequent.map(([label, count]) => <div key={label} className="admin-row"><strong>{label}</strong><span>{count}</span></div>)}
        </section>
        <section className="admin-card">
          <h2>Localização dos acessos</h2>
          <p>{captured.length} acesso{captured.length === 1 ? "" : "s"} com coordenada. A zona operacional, frente de serviço ou escritório fica a classificar até a unidade informar os limites oficiais.</p>
          {locations.length === 0 && <p>Ainda não há registro de localização.</p>}
          {locations.slice(0, 12).map((item) => (
            <div key={item.id} className="admin-gap">
              <strong>{item.status === "capturada" ? `${formatCoord(item.latitude)}, ${formatCoord(item.longitude)}` : item.status}</strong>
              <span>{item.path} · {new Date(item.createdAt).toLocaleString("pt-BR")}</span>
              <span>{item.status === "capturada" ? `Precisão ${item.accuracyMeters ?? "—"} m · zona a classificar` : "Sem coordenada neste acesso"}</span>
            </div>
          ))}
        </section>
        <section className="admin-card">
          <h2>Fotos mal lidas</h2>
          {poorPhotos.length === 0 && <p>Nenhuma leitura com baixa confiança registrada.</p>}
          {poorPhotos.map((item) => <div key={item.id} className="admin-row"><strong>{item.quality}</strong><span>{item.matchedCode ?? "sem código"}</span></div>)}
        </section>
        <section className="admin-card">
          <h2>Lacunas e encaminhamentos</h2>
          {snapshot.escalations.length === 0 && <p>Nenhuma lacuna encaminhada neste dispositivo.</p>}
          {snapshot.escalations.map((item) => (
            <div key={item.id} className="admin-gap">
              <strong>{item.question}</strong>
              <span>{item.owner}</span>
              <span>{item.returnDeadline}</span>
            </div>
          ))}
        </section>
        <section className="admin-card">
          <h2>Documentos do acervo</h2>
          {officialDocuments.map((document) => (
            <div key={document.id} className="admin-row">
              <strong>{document.code}</strong>
              <span>{document.revision}</span>
            </div>
          ))}
        </section>
      </div>
    </AppShell>
  );
}
