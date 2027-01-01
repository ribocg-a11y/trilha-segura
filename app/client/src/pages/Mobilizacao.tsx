import { useEffect, useMemo, useState } from "react";
import { AlertTriangle } from "lucide-react";
import { Link } from "wouter";
import AppShell from "@/components/AppShell";
import {
  countBySituacao,
  formatValidade,
  loadMobilizacaoFonte,
  type MobilizacaoFonte,
  type MobilizacaoSituacao,
} from "@/lib/mobilizacao";

const filters: { id: "" | MobilizacaoSituacao; label: string }[] = [
  { id: "", label: "Todos" },
  { id: "apto", label: "Apto" },
  { id: "pendente", label: "Pendente" },
  { id: "vencido", label: "Vencido" },
];

const situacaoLabel: Record<MobilizacaoSituacao, string> = {
  apto: "APTO",
  pendente: "PENDENTE",
  vencido: "VENCIDO",
};

const situacaoClass: Record<MobilizacaoSituacao, string> = {
  apto: "status-tag apto",
  pendente: "status-tag warning",
  vencido: "status-tag vencido",
};

export default function Mobilizacao() {
  const [fonte, setFonte] = useState<MobilizacaoFonte | null>(null);
  const [situacao, setSituacao] = useState<"" | MobilizacaoSituacao>("");
  const [query, setQuery] = useState("");

  useEffect(() => {
    void loadMobilizacaoFonte().then(setFonte);
  }, []);

  const registros = fonte?.registros ?? [];
  const counts = countBySituacao(registros);
  const teste = fonte?.origem !== "oficial";

  const visible = useMemo(() => {
    const value = query.trim().toLowerCase();
    return registros.filter((item) => {
      const matchesSituacao = !situacao || item.situacao === situacao;
      const haystack = `${item.empresa} ${item.pessoa} ${item.documento} ${item.situacao}`.toLowerCase();
      return matchesSituacao && (!value || haystack.includes(value));
    });
  }, [query, registros, situacao]);

  return (
    <AppShell eyebrow="ADMINISTRATIVO DA CONTRATADA" title="Vazante · Mobilização" active="Biblioteca">
      <section className="prazos-hero">
        <span className="eyebrow">MOBILIZAÇÃO</span>
        <h1>Pessoas, documentos e validade</h1>
        <p>Tela do administrativo para conferir empresa, pessoa, documento, validade e se a situação está apta, pendente ou vencida. A lista oficial ainda não entrou. O fluxo abaixo usa dados de teste.</p>
      </section>

      {teste && (
        <div className="prazos-warning">
          <AlertTriangle size={16} />
          <span>DADOS DE TESTE. Nenhuma linha desta lista é pessoa, empresa ou validade da Nexa. Quando a lista oficial de pessoas e validades entrar, esta mesma tela passa a ler essa fonte.</span>
        </div>
      )}

      {!teste && (
        <div className="quality-ok">
          <strong>Lista oficial</strong>
          <span>Esta tela está lendo a lista oficial de pessoas e validades publicada para a unidade.</span>
        </div>
      )}

      {fonte && (
      <div className="prazos-stats">
        <div><strong>{counts.apto}</strong><span>{teste ? "apto · teste" : "apto"}</span></div>
        <div><strong>{counts.pendente}</strong><span>{teste ? "pendente · teste" : "pendente"}</span></div>
        <div><strong>{counts.vencido}</strong><span>{teste ? "vencido · teste" : "vencido"}</span></div>
      </div>
      )}

      <div className="field-ask">
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Ex.: empresa, pessoa ou documento"
          aria-label="Buscar na lista de mobilização"
        />
      </div>

      <div className="activity-chips system-needs">
        {filters.map((item) => (
          <button key={item.id || "todos"} className={situacao === item.id ? "active" : ""} onClick={() => setSituacao(item.id)}>
            {item.label}
          </button>
        ))}
      </div>

      <div className="support-list">
        {visible.map((item) => (
          <article key={item.id} className="prazo-item mobilizacao-card">
            <div>
              <div className="mobilizacao-tags">
                {item.teste && <span className="status-tag warning">TESTE</span>}
                <span className={situacaoClass[item.situacao]}>{situacaoLabel[item.situacao]}{item.teste ? " · TESTE" : ""}</span>
              </div>
              <h3>{item.pessoa}</h3>
              <p>{item.empresa}</p>
              <dl className="mobilizacao-meta">
                <div><dt>Empresa</dt><dd>{item.empresa}{item.teste ? " · teste" : ""}</dd></div>
                <div><dt>Pessoa</dt><dd>{item.pessoa}{item.teste ? " · teste" : ""}</dd></div>
                <div><dt>Documento</dt><dd>{item.documento}{item.teste ? " · teste" : ""}</dd></div>
                <div><dt>Validade</dt><dd>{formatValidade(item.validade)}{item.teste ? " · teste" : ""}</dd></div>
                <div><dt>Situação</dt><dd>{item.situacao}{item.teste ? " · teste" : ""}</dd></div>
              </dl>
            </div>
          </article>
        ))}
      </div>

      {fonte && !visible.length && <p className="search-status">Nenhum registro corresponde a essa busca.</p>}
      {!fonte && <p className="search-status">Abrindo a lista de mobilização…</p>}

      <section className="guide-panel">
        <span className="eyebrow">SISTEMAS JÁ DESCRITOS NO APP</span>
        <h2>Onde a unidade já aponta o caminho</h2>
        <p>Esta tela não entra no Rainbow, no SICLOPE nem no Fale Fácil. Ela só aponta o que o App já descreve e o que ainda depende da unidade.</p>
        <dl className="system-meta">
          <div>
            <dt>Rainbow</dt>
            <dd>O App descreve o Rainbow como o sistema de recebimento e validade dos documentos de entrada e permanência. O endereço de login não está no acervo. Esta tela não consulta o Rainbow.</dd>
          </div>
          <div>
            <dt>SICLOPE</dt>
            <dd>O App descreve o SICLOPE como a plataforma de Fale Fácil, incidentes e Agenda do Líder. Não é a lista de pessoas e validades da mobilização. Esta tela não consulta o SICLOPE.</dd>
          </div>
          <div>
            <dt>Fale Fácil</dt>
            <dd>O App descreve o Fale Fácil como o canal de desvio, quase acidente e direito de recusa, registrado no SICLOPE. Não libera mobilização. Esta tela não consulta o Fale Fácil.</dd>
          </div>
        </dl>
        <div className="prazo-item-actions">
          <Link href="/sistemas" className="text-button">Ver sistemas e acessos</Link>
          <Link href="/biblioteca/mobilizacao" className="text-button">Voltar ao tema Mobilização</Link>
        </div>
      </section>

      <section className="guide-panel">
        <span className="eyebrow">AINDA DEPENDE DA UNIDADE</span>
        <h2>O que esta tela ainda não pode afirmar</h2>
        <ul>
          <li>A lista oficial de pessoas e validades da unidade ainda não foi publicada no App.</li>
          <li>O endereço de login do Rainbow continua fora do acervo.</li>
          <li>Quem confirma a mobilização na unidade, o prazo de retorno e o canal oficial ainda precisam ser informados.</li>
          <li>Não há integração com Rainbow, SICLOPE ou Fale Fácil. Qualquer consulta ou baixa nesses sistemas continua no caminho já descrito em Sistemas.</li>
        </ul>
      </section>
    </AppShell>
  );
}
