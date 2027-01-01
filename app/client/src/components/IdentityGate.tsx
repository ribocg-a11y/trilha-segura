import { FormEvent, useEffect, useState, type ReactNode } from "react";
import BrandLockup from "@/components/BrandLockup";
import {
  hasCompleteIdentity,
  readIdentity,
  registerIdentity,
  restoreIdentity,
  validateIdentity,
  type PilotIdentity,
} from "@/lib/identity";

function isAdminPath() {
  const path = window.location.pathname.replace(/\/$/, "");
  return path.endsWith("/admin") || path.includes("/admin/") || path.endsWith("/editor") || path.endsWith("/mapa");
}

export default function IdentityGate({ children }: { children: ReactNode }) {
  const stored = readIdentity();
  const [identity, setIdentity] = useState<PilotIdentity | null>(hasCompleteIdentity(stored) ? stored : null);
  const [ready, setReady] = useState(hasCompleteIdentity(stored));
  const [name, setName] = useState(stored?.name ?? "");
  const [registration, setRegistration] = useState(stored?.registration ?? "");
  const [company, setCompany] = useState(stored?.company ?? "");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    void restoreIdentity().then((value) => {
      if (!active) return;
      if (value?.name) setName(value.name);
      if (value?.registration) setRegistration(value.registration);
      if (value?.company) setCompany(value.company);
      setIdentity(hasCompleteIdentity(value) ? value : null);
      setReady(true);
    }).catch((cause) => {
      if (!active) return;
      setIdentity(null);
      setError(cause instanceof Error ? cause.message : "Acesso bloqueado.");
      setReady(true);
    });
    const sync = () => {
      const next = readIdentity();
      setIdentity(hasCompleteIdentity(next) ? next : null);
    };
    window.addEventListener("trilha-identity", sync);
    return () => {
      active = false;
      window.removeEventListener("trilha-identity", sync);
    };
  }, []);

  async function submit(event: FormEvent) {
    event.preventDefault();
    const problem = validateIdentity(name, registration, company);
    if (problem) {
      setError(problem);
      return;
    }
    setSaving(true);
    setError("");
    try {
      const next = await registerIdentity(name, registration, company);
      setIdentity(hasCompleteIdentity(next) ? next : null);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Não foi possível guardar a identificação.");
    } finally {
      setSaving(false);
    }
  }

  if (typeof window !== "undefined" && isAdminPath()) return <>{children}</>;

  if (!ready) {
    return <div className="identity-gate"><p>Abrindo a Trilha Segura…</p></div>;
  }

  if (!identity) {
    return (
      <div className="identity-gate">
        <form className="identity-card" onSubmit={submit}>
          <BrandLockup />
          <span className="eyebrow">PRIMEIRO ACESSO</span>
          <h1>Quem está usando o App?</h1>
          <p>Informe nome, matrícula e empresa uma vez. Nas próximas aberturas, este aparelho reconhece você sem pedir de novo.</p>
          <label>
            Nome
            <input value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" placeholder="Nome completo" />
          </label>
          <label>
            Matrícula
            <input value={registration} onChange={(event) => setRegistration(event.target.value)} autoComplete="off" placeholder="Matrícula" />
          </label>
          <label>
            Empresa
            <input value={company} onChange={(event) => setCompany(event.target.value)} autoComplete="organization" placeholder="Nome da empresa" />
          </label>
          {error && <p className="identity-error">{error}</p>}
          <button type="submit" disabled={saving}>{saving ? "Guardando…" : "Entrar"}</button>
          <small>Este registro identifica o uso neste aparelho. Ele não autoriza atividade e ainda não confere a matrícula com o cadastro oficial da Nexa.</small>
        </form>
      </div>
    );
  }

  return <>{children}</>;
}
