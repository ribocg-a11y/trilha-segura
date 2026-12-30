import { AlertTriangle, Copy, PhoneCall, Radio, ShieldAlert } from "lucide-react";
import { toast } from "sonner";
import AppShell from "@/components/AppShell";
import {
  emergencyActions,
  emergencyReportItems,
  emergencySources,
  emergencyTriggers,
  sirenTones,
} from "@/lib/emergency-data";

async function copyValue(value: string, label: string) {
  try {
    await navigator.clipboard.writeText(value);
    toast.success(`${label} copiado`);
  } catch {
    toast(label, { description: value });
  }
}

export default function Emergency() {
  return (
    <AppShell eyebrow="ACIONAMENTO" title="Vazante · Emergência" active="Ajuda e contatos">
      <section className="emergency-hero">
        <span className="eyebrow">EMERGÊNCIA VAZANTE</span>
        <h1>Acione a unidade agora</h1>
        <p>Qualquer pessoa pode comunicar a emergência. Use o ramal, a Portaria ou o rádio Canal 02 e passe as informações do local.</p>
      </section>

      <section className="emergency-call-grid" aria-label="Canais oficiais de emergência">
        {emergencyActions.map((action) => (
          <article key={action.id} className="emergency-call-card">
            <div className="emergency-call-top">
              <span className="emergency-call-icon">{action.id === "radio" ? <Radio size={20} /> : <PhoneCall size={20} />}</span>
              <div>
                <h2>{action.label}</h2>
                <small>{action.detail}</small>
              </div>
            </div>
            <strong>{action.value}</strong>
            <div className="emergency-call-actions">
              {action.href ? (
                <a className="primary-button" href={action.href}>Ligar</a>
              ) : (
                <span className="emergency-radio-hint">Repita 3 vezes: EMERGÊNCIA!</span>
              )}
              <button type="button" className="text-button" onClick={() => copyValue(action.copyValue, action.label)}>
                <Copy size={14} /> Copiar
              </button>
            </div>
          </article>
        ))}
      </section>

      <section className="emergency-block">
        <span className="eyebrow">O QUE INFORMAR</span>
        <h2>Passe estas informações na comunicação</h2>
        <ol className="emergency-report-list">
          {emergencyReportItems.map((item) => <li key={item}>{item}</li>)}
        </ol>
        <p className="emergency-note">No rádio, comece repetindo EMERGÊNCIA! EMERGÊNCIA! EMERGÊNCIA! Durante o atendimento, o Canal 02 fica exclusivo para quem está no controle da emergência. Depois de ligar, deixe o telefone livre para retorno.</p>
      </section>

      <section className="emergency-block">
        <span className="eyebrow">QUANDO ACIONAR</span>
        <h2>Situações que pedem o canal de emergência</h2>
        <div className="emergency-trigger-grid">
          {emergencyTriggers.map((item) => (
            <div key={item} className="emergency-trigger">{item}</div>
          ))}
        </div>
        <p className="emergency-note">O PAE da unidade também trata outras hipóteses, como espaço confinado, produto perigoso, animal peçonhento e emergência no subsolo. Na dúvida, acione o canal oficial.</p>
      </section>

      <section className="emergency-block">
        <span className="eyebrow">TOQUES DE SIRENE</span>
        <h2>O que cada toque significa na superfície</h2>
        <div className="siren-grid">
          {sirenTones.map((item) => (
            <article key={item.tones} className="siren-card">
              <strong>{item.tones}</strong>
              <small>{item.duration}</small>
              <h3>{item.meaning}</h3>
              <p>{item.action}</p>
            </article>
          ))}
        </div>
        <p className="emergency-note">O teste da sirene é às quartas-feiras, às 07h05, com 1 toque de 10 segundos. No subsolo, a evacuação é comunicada por rádio ou pessoalmente. O PAE também registra alarme intermitente para brigada e contínuo para evacuação em algumas áreas.</p>
      </section>

      <section className="emergency-split">
        <article className="emergency-block">
          <span className="eyebrow">COMO AGIR</span>
          <h2>Enquanto a brigada se desloca</h2>
          <ul>
            <li>Mantenha a calma. Não mexa nem remova vítimas, salvo risco imediato no local.</li>
            <li>Alerte as pessoas próximas e acione o canal oficial.</li>
            <li>Não vá ao local da emergência se você não faz parte do atendimento.</li>
            <li>Ao entrar nas instalações, confira sinalização e saídas de emergência.</li>
          </ul>
        </article>
        <article className="emergency-block">
          <span className="eyebrow">EVACUAÇÃO NA SUPERFÍCIE</span>
          <h2>Quando soar 3 toques</h2>
          <ul>
            <li>Pare a atividade, desligue o equipamento quando possível e siga a sinalização.</li>
            <li>Vá ao ponto de encontro mais próximo, em ordem e sem correria.</li>
            <li>Não volte para buscar bens materiais.</li>
            <li>Não use elevador, salvo orientação da equipe de emergência.</li>
            <li>Permaneça no ponto de encontro até a liberação.</li>
          </ul>
        </article>
      </section>

      <section className="emergency-block">
        <span className="eyebrow">SUBSOLO</span>
        <h2>Saída de emergência na mina</h2>
        <p>A primeira opção é a rampa, com máscara de fuga se houver fumaça. Veículos de pessoal, quando disponíveis, sobem a no máximo 30 km/h. Se a rampa estiver bloqueada, use SKIP, raise de emergência ou a câmara de refúgio mais próxima. O Guia de Bolso registra autonomia de 48 horas na câmara de refúgio.</p>
      </section>

      <section className="emergency-split">
        <article className="emergency-block">
          <span className="eyebrow">INCIDENTE E ACIDENTE</span>
          <h2>Saiba o que comunicar</h2>
          <p><strong>Incidente:</strong> a condição perigosa se materializa em um evento indesejado.</p>
          <p><strong>Acidente de trabalho:</strong> evento durante o trabalho que causa lesão, distúrbio funcional, deficiência ou morte.</p>
          <p>A comunicação do incidente é imediata. O registro formal segue em até 24 horas.</p>
        </article>
        <article className="emergency-block">
          <span className="eyebrow">APOIO EXTERNO</span>
          <h2>Bombeiros, SAMU e polícia</h2>
          <p>O Coordenador de Emergências decide se é preciso acionar recurso externo. A unidade orienta o acesso. Equipe externa entra em área de risco acompanhada por brigadista.</p>
        </article>
      </section>

      <section className="emergency-source">
        <ShieldAlert size={18} />
        <div>
          <strong>Fontes oficiais usadas nesta página</strong>
          {emergencySources.map((source) => <span key={source}>{source}</span>)}
        </div>
      </section>
      <p className="emergency-foot-note"><AlertTriangle size={14} /> Esta página orienta o acionamento. Ela não substitui o PAE nem a ordem da brigada no momento da emergência.</p>
    </AppShell>
  );
}
