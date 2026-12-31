import { useMemo, useState } from "react";
import { ExternalLink } from "lucide-react";
import { Link } from "wouter";
import AppShell from "@/components/AppShell";
import { supportSystems, systemNeeds, type SystemAudience } from "@/lib/support-data";

const groups: { id: SystemAudience; title: string; detail: string }[] = [
  { id: "contratada", title: "Uso direto da contratada", detail: "Sistemas e canais que a empresa e a equipe usam para entrar, relatar, registrar e entregar." },
  { id: "interno", title: "Uso interno da Nexa", detail: "Aparecem nos manuais. A contratada não opera esses sistemas." },
  { id: "citado", title: "Também citados nos padrões", detail: "Entram em Agenda do Líder, fadiga, contrato ou homologação. O acervo nem sempre publica o endereço." },
];

const audienceLabel: Record<SystemAudience, string> = {
  contratada: "USO DA CONTRATADA",
  interno: "USO INTERNO NEXA",
  citado: "CITADO NO PADRÃO",
};

export default function Systems() {
  const [query, setQuery] = useState("");
  const [need, setNeed] = useState<string>("");

  const filtered = useMemo(() => {
    const value = query.trim().toLowerCase();
    const selected = systemNeeds.find((item) => item.id === need);
    return supportSystems.filter((system) => {
      const matchesNeed = !selected || (selected.systemIds as readonly string[]).includes(system.id);
      const haystack = `${system.name} ${system.purpose} ${system.whenToUse} ${system.access} ${system.tags.join(" ")}`.toLowerCase();
      return matchesNeed && (!value || haystack.includes(value));
    });
  }, [need, query]);

  return (
    <AppShell eyebrow="ACESSOS DA CONTRATADA" title="Vazante · Sistemas" active="Sistemas e acessos">
      <section className="prazos-hero">
        <span className="eyebrow">SISTEMAS E ACESSOS</span>
        <h1>Onde entrar, para que serve e a quem pedir acesso</h1>
        <p>Escolha a obrigação de agora e entre no sistema certo. Assim a equipe mobiliza, relata e entrega no prazo, com o acesso pedido a quem pode liberar.</p>
      </section>

      <div className="system-summary">
        <span>Mobilização e documentos → Rainbow</span>
        <span>Incidentes e acidentes → SICLOPE</span>
        <span>Relatório mensal → SharePoint</span>
        <span>Desvios e quase acidentes → Fale Fácil</span>
        <span>Obrigação legal → eSocial</span>
      </div>

      <Link href="/mobilizacao" className="prazo-item">
        <div>
          <span className="status-tag warning">ADMINISTRATIVO · TESTE</span>
          <h3>Conferir pessoas e validades</h3>
          <p>Abre a tela de mobilização com empresa, pessoa, documento, validade e situação. Enquanto a lista oficial não entra, os dados são de teste. Esta tela não consulta Rainbow, SICLOPE nem Fale Fácil.</p>
        </div>
      </Link>

      <div className="field-ask">
        <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Ex.: Rainbow, incidente, relatório mensal" aria-label="Buscar um sistema" />
      </div>

      <div className="activity-chips system-needs">
        <button className={!need ? "active" : ""} onClick={() => setNeed("")}>Todos</button>
        {systemNeeds.map((item) => (
          <button key={item.id} className={need === item.id ? "active" : ""} onClick={() => setNeed(item.id)}>{item.label}</button>
        ))}
      </div>

      {groups.map((group) => {
        const items = filtered.filter((system) => system.audience === group.id);
        if (!items.length) return null;
        return (
          <section key={group.id} className="system-group">
            <div className="prazos-list-head">
              <div>
                <span className="eyebrow">{group.title.toUpperCase()}</span>
                <h2>{group.title}</h2>
                <p>{group.detail}</p>
              </div>
            </div>
            <div className="support-list">
              {items.map((system) => (
                <article key={system.id} className="prazo-item system-card">
                  <div>
                    <span className={system.audience === "contratada" ? "status-tag received" : "status-tag warning"}>{audienceLabel[system.audience]}</span>
                    <h3>{system.name}</h3>
                    <p>{system.purpose}</p>
                    <dl className="system-meta">
                      <div><dt>Quando usar</dt><dd>{system.whenToUse}</dd></div>
                      <div><dt>Como entrar</dt><dd>{system.access}</dd></div>
                      <div><dt>Pré-requisito</dt><dd>{system.prerequisite}</dd></div>
                      <div><dt>Suporte</dt><dd>{system.support}</dd></div>
                      {system.ifLate && <div><dt>Se atrasar</dt><dd>{system.ifLate}</dd></div>}
                    </dl>
                    <small>{system.source}</small>
                    <div className="prazo-item-actions">
                      {system.href && (
                        <a className="primary-button" href={system.href} target="_blank" rel="noreferrer">
                          <ExternalLink size={15} /> {system.hrefLabel}
                        </a>
                      )}
                      <Link href="/ajuda" className="text-button">Pedir acesso ou suporte</Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        );
      })}

      {!filtered.length && <p className="search-status">Nenhum sistema do acervo corresponde a essa busca.</p>}
    </AppShell>
  );
}
