import { FormEvent, useEffect, useState, type ReactNode } from "react";
import { assetUrl } from "@/lib/asset-url";
import {
  readIdentity,
  registerIdentity,
  restoreIdentity,
  validateIdentity,
  type PilotIdentity,
} from "@/lib/identity";

export default function IdentityGate({ children }: { children: ReactNode }) {
  const [identity, setIdentity] = useState<PilotIdentity | null>(readIdentity);
  const [ready, setReady] = useState(Boolean(readIdentity()));
  const [name, setName] = useState("");
  const [registration, setRegistration] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    void restoreIdentity().then((value) => {
      if (!active) return;
      setIdentity(value);
      setReady(true);
    });
    const sync = () => setIdentity(readIdentity());
    window.addEventListener("trilha-identity", sync);
    return () => {
      active = false;
      window.removeEventListener("trilha-identity", sync);
    };
  }, []);

  async function submit(event: FormEvent) {
    event.preventDefault();
    const problem = validateIdentity(name, registration);
    if (problem) {
      setError(problem);
      return;
    }
    setSaving(true);
    setError("");
    try {
      const next = await registerIdentity(name, registration);
      setIdentity(next);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Não foi possível guardar a identificação.");
    } finally {
      setSaving(false);
    }
  }

  if (!ready) {
    return <div className="identity-gate"><p>Abrindo a Trilha Segura…</p></div>;
  }

  if (!identity) {
    return (
      <div className="identity-gate">
        <form className="identity-card" onSubmit={submit}>
          <div className="brand">
            <div className="brand-mark"><img src={assetUrl("/trilha-segura-mark.svg")} alt="" /></div>
            <div><strong>Trilha Segura</strong><span>CONTRATADAS NEXA</span></div>
          </div>
          <span className="eyebrow">PRIMEIRO ACESSO</span>
          <h1>Quem está usando o App?</h1>
          <p>Informe nome e matrícula uma vez. Nas próximas aberturas, este aparelho reconhece você sem pedir de novo.</p>
          <label>
            Nome
            <input value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" placeholder="Nome completo" />
          </label>
          <label>
            Matrícula
            <input value={registration} onChange={(event) => setRegistration(event.target.value)} autoComplete="off" placeholder="Matrícula" />
          </label>
          {error && <p className="identity-error">{error}</p>}
          <button type="submit" disabled={saving}>{saving ? "Guardando…" : "Entrar"}</button>
          <small>Este registro identifica o uso no piloto. Ele não autoriza atividade e ainda não confere a matrícula com o cadastro oficial da Nexa.</small>
        </form>
      </div>
    );
  }

  return <>{children}</>;
}
