import AppShell from "@/components/AppShell";
import { supportSystems } from "@/lib/support-data";

export default function Systems() {
  return (
    <AppShell eyebrow="ACESSOS DA CONTRATADA" title="Vazante · Sistemas" active="Sistemas e acessos">
      <section className="prazos-hero">
        <span className="eyebrow">SISTEMAS E ACESSOS</span>
        <h1>Onde entrar, sem inventar o caminho</h1>
        <p>Cada sistema aparece com o que já foi recebido. Endereço, perfil e suporte só entram depois da confirmação da unidade.</p>
      </section>
      <div className="support-list">
        {supportSystems.map((system) => (
          <article key={system.id} className="prazo-item">
            <div>
              <span className="status-tag warning">{system.status === "pendente" ? "VALIDAR COM VAZANTE" : "FONTE RECEBIDA"}</span>
              <h3>{system.name}</h3>
              <p>{system.purpose}</p>
              <small>{system.access}</small>
              <small>{system.source}</small>
            </div>
          </article>
        ))}
      </div>
    </AppShell>
  );
}
