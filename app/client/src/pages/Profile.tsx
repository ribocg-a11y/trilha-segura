import AppShell from "@/components/AppShell";
import { useIdentity } from "@/hooks/useIdentity";

export default function Profile() {
  const { identity, initials } = useIdentity();

  return (
    <AppShell eyebrow="CONTEXTO DA UNIDADE" title="Vazante · Perfil" active="Início">
      <section className="prazos-hero">
        <span className="eyebrow">PERFIL</span>
        <h1>{identity?.name ?? "Identificação pendente"}</h1>
        <p>O App reconhece este aparelho pelo nome, pela matrícula e pela empresa informados no primeiro acesso.</p>
      </section>
      <div className="prazo-item">
        <div>
          <span className="status-tag warning">IDENTIFICAÇÃO</span>
          <h3>{initials} · {identity?.name}</h3>
          <p>Matrícula {identity?.registration}. Empresa {identity?.company}. Contrato, papel e unidade oficiais entram depois da validação com a Nexa.</p>
          <small>Este cartão não autoriza acesso nem atividade. A matrícula ainda não é conferida com o cadastro oficial.</small>
        </div>
      </div>
    </AppShell>
  );
}
