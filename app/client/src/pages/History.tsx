import AppShell from "@/components/AppShell";
import { readAdminSnapshot } from "@/lib/local-store";

export default function History() {
  const snapshot = readAdminSnapshot();
  const consultas = snapshot.usage.filter((item) => item.kind !== "localizacao");

  return (
    <AppShell eyebrow="USO NESTE DISPOSITIVO" title="Vazante · Histórico" active="Início">
      <section className="prazos-hero">
        <span className="eyebrow">HISTÓRICO LOCAL</span>
        <h1>O que você já consultou aqui</h1>
        <p>Este histórico fica neste dispositivo. Ele não substitui o registro oficial da unidade.</p>
      </section>
      <div className="support-list">
        {consultas.length === 0 && <p>Ainda não há consultas registradas neste dispositivo.</p>}
        {consultas.map((item) => (
          <article key={item.id} className="prazo-item">
            <div>
              <span className="status-tag">{item.kind}</span>
              <h3>{item.detail}</h3>
              <small>{new Date(item.createdAt).toLocaleString("pt-BR")}</small>
            </div>
          </article>
        ))}
      </div>
    </AppShell>
  );
}
