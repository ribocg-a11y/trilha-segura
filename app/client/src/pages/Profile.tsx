import AppShell from "@/components/AppShell";

export default function Profile() {
  return (
    <AppShell eyebrow="CONTEXTO DO PILOTO" title="Vazante · Perfil" active="Início">
      <section className="prazos-hero">
        <span className="eyebrow">PERFIL</span>
        <h1>Contratada piloto · Unidade Vazante</h1>
        <p>A identidade, o perfil e o escopo de acesso da contratada ainda precisam ser definidos com a Nexa.</p>
      </section>
      <div className="prazo-item">
        <div>
          <span className="status-tag warning">CADASTRO PENDENTE</span>
          <h3>JN</h3>
          <p>Este perfil é demonstrativo. Empresa, contrato, papel e unidade oficiais entram depois da validação.</p>
          <small>Não use este cartão como autorização de acesso ou de atividade.</small>
        </div>
      </div>
    </AppShell>
  );
}
