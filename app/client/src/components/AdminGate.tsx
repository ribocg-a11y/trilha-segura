import { FormEvent, useEffect, useState, type ReactNode } from "react";
import { Link, useLocation } from "wouter";
import BrandLockup from "@/components/BrandLockup";
import { loginAdmin, logoutAdmin } from "@/lib/admin-sheet";
import { readAdminSession, type AdminSession } from "@/lib/admin-session";
import { pathMatches } from "@/lib/app-nav";

const adminPages = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/mapa", label: "Mapa das frentes" },
];

export default function AdminGate({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const [session, setSession] = useState<AdminSession | null>(() => readAdminSession());
  const [login, setLogin] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const sync = () => setSession(readAdminSession());
    window.addEventListener("trilha-admin-session", sync);
    return () => window.removeEventListener("trilha-admin-session", sync);
  }, []);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const next = await loginAdmin(login, password);
      setSession(next);
      setPassword("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Não foi possível entrar.");
    } finally {
      setSaving(false);
    }
  }

  if (!session) {
    return (
      <div className="identity-gate">
        <form className="identity-card" onSubmit={submit}>
          <BrandLockup />
          <span className="eyebrow">ADMINISTRAÇÃO</span>
          <h1>Acesso restrito</h1>
          <p>Entre com login e senha de ADM. Sem essa identificação, o painel não mostra pessoas, buscas nem pedidos de ajuda.</p>
          <label>
            Login
            <input value={login} onChange={(event) => setLogin(event.target.value)} autoComplete="username" placeholder="Login" />
          </label>
          <label>
            Senha
            <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" placeholder="Senha" />
          </label>
          {error && <p className="identity-error">{error}</p>}
          <button type="submit" disabled={saving}>{saving ? "Entrando…" : "Entrar"}</button>
        </form>
      </div>
    );
  }

  return (
    <>
      <div className="admin-session-bar">
        <span>Sessão ADM · {session.login}</span>
        <nav className="admin-session-pages" aria-label="Páginas da sessão ADM">
          {adminPages.map((page) => {
            const active = page.href === "/admin" ? location === "/admin" : pathMatches(location, page.href);
            return (
              <Link key={page.href} href={page.href} className={active ? "active" : ""}>
                {page.label}
              </Link>
            );
          })}
        </nav>
        <button type="button" className="text-button" onClick={() => void logoutAdmin()}>Sair</button>
      </div>
      {children}
    </>
  );
}
