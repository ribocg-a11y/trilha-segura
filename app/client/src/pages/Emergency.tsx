import { toast } from "sonner";
import AppShell from "@/components/AppShell";
import { emergencyChannels } from "@/lib/support-data";

export default function Emergency() {
  async function copyNumber(number: string, label: string) {
    try {
      await navigator.clipboard.writeText(number);
      toast.success(`${label} copiado`);
    } catch {
      toast(label, { description: number });
    }
  }

  return (
    <AppShell eyebrow="ACIONAMENTO" title="Vazante · Emergência" active="Ajuda e contatos">
      <section className="prazos-hero">
        <span className="eyebrow">EMERGÊNCIA VAZANTE</span>
        <h1>Use o canal oficial da situação</h1>
        <p>Números internos só entram depois da validação formal. O PAE recebido confirma Canal 02, sirenes e teste às quartas 07h05. Os números públicos abaixo ainda devem ser revisados localmente.</p>
      </section>
      <div className="support-list">
        {emergencyChannels.map((channel) => (
          <article key={channel.label} className="prazo-item">
            <div>
              <span className="status-tag warning">{channel.internal ? "VALIDAR CONTATO" : "NÚMERO PÚBLICO · REVISAR"}</span>
              <h3>{channel.label}</h3>
              <p>{channel.detail}</p>
              {channel.internal ? (
                <small>O número precisa ser validado pela Nexa, pela Unidade Vazante e pela contratada.</small>
              ) : (
                <button className="primary-button" onClick={() => copyNumber(channel.number ?? "", channel.label)}>{channel.number} · copiar</button>
              )}
            </div>
          </article>
        ))}
      </div>
    </AppShell>
  );
}
