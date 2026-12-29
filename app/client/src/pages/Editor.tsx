import AppShell from "@/components/AppShell";

export default function Editor() {
  return (
    <AppShell eyebrow="GOVERNANÇA EDITORIAL" title="Vazante · Editor" active="Administração">
      <section className="prazos-hero">
        <span className="eyebrow">EDITOR · PUBLICAÇÃO HUMANA</span>
        <h1>A IA sugere. A pessoa autorizada publica.</h1>
        <p>Nenhuma regra, data, telefone ou controle entra no App sem revisão humana. Esta área ainda depende do perfil autorizado pela Nexa.</p>
      </section>
      <div className="prazo-item">
        <div>
          <span className="status-tag warning">ACESSO A VALIDAR</span>
          <h3>Fila editorial</h3>
          <p>Perguntas sem resposta, conflitos de fonte e sinônimos sugeridos ficam para revisão. A publicação automática permanece bloqueada.</p>
        </div>
      </div>
    </AppShell>
  );
}
