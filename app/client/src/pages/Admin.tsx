import { useEffect, useMemo, useState } from "react";
import AppShell from "@/components/AppShell";
import { learningSnapshot } from "@/lib/learning-store";
import { readAdminSnapshot, type AccessLocationRecord } from "@/lib/local-store";
import { criticalActivities, officialDocuments } from "@/lib/pilot-data";
import { assetUrl } from "@/lib/asset-url";

function formatCoord(value?: number) {
  return typeof value === "number" ? value.toFixed(5) : "—";
}

export default function Admin() {
  const [snapshot] = useState(readAdminSnapshot);
  const [learning] = useState(learningSnapshot);
  const [locations, setLocations] = useState<AccessLocationRecord[]>(snapshot.locations);
  const frequent = useMemo(() => {
    const counts = new Map<string, number>();
    snapshot.usage.forEach((item) => counts.set(item.detail, (counts.get(item.detail) ?? 0) + 1));
    return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8);
  }, [snapshot.usage]);
  const poorPhotos = snapshot.readings.filter((item) => item.lowConfidence);
  const captured = locations.filter((item) => item.status === "capturada");

  useEffect(() => {
    fetch(assetUrl("/api/usage/locations"))
      .then((response) => response.json())
      .then((payload: { items?: AccessLocationRecord[] }) => {
        if (payload.items?.length) setLocations(payload.items);
      })
      .catch(() => undefined);
  }, []);

  return (
    <AppShell eyebrow="GOVERNANÇA LOCAL" title="Administração do piloto" active="Administração">
      <section className="prazos-hero">
        <span className="eyebrow">PAINEL ADM · PILOTO</span>
        <h1>O que o uso está mostrando</h1>
        <p>Perguntas frequentes, aprendizado do uso, fotos mal lidas, lacunas e localização dos acessos. O painel não expõe o conteúdo pessoal da imagem.</p>
      </section>
      <div className="admin-grid">
        <section className="admin-card">
          <h2>Aprendizado do uso</h2>
          <p>{learning.episodes} episódio{learning.episodes === 1 ? "" : "s"} · {learning.useful} {learning.useful === 1 ? "memória útil" : "memórias úteis"} · {learning.feedbacks} retorno{learning.feedbacks === 1 ? "" : "s"}.</p>
          {learning.topMemories.length === 0 && <p>Ainda não há resposta marcada como útil neste dispositivo.</p>}
          {learning.topMemories.map((item) => (
            <div key={`${item.normalized}-${item.answer}`} className="admin-gap">
              <strong>{item.query}</strong>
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
              <strong>{item.query}</strong>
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
          <h2>Catálogo de atividades críticas</h2>
          {criticalActivities.map((activity) => (
            <div key={activity.id} className="admin-row">
              <strong>{activity.name}</strong>
              <span>{activity.indispensableControls.length ? "CRM demonstrativo" : "CRM pendente"}</span>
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
