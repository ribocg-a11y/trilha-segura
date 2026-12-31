import { ChevronLeft, Menu } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Link, useLocation } from "wouter";
import BrandLockup from "@/components/BrandLockup";
import { AppMobileNav, AppMoreSheet, AppSidebar } from "@/components/AppNav";
import { useIdentity } from "@/hooks/useIdentity";
import { useComunicados } from "@/hooks/useComunicados";
import { isTabRoot, labelForPath } from "@/lib/app-nav";
import { fallbackParent, mobilePageTitle, normalizeAppPath, previousNavPath } from "@/lib/nav-history";

export default function AppShell({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: string;
  children: ReactNode;
  active?: string;
}) {
  const [location, navigate] = useLocation();
  const [moreOpen, setMoreOpen] = useState(false);
  const { initials } = useIdentity();
  const { unread } = useComunicados();
  const path = normalizeAppPath(location);
  const showBack = !isTabRoot(path);
  const previous = previousNavPath(path);
  const backLabel = previous ? labelForPath(previous) : "Voltar";
  const backAria = previous ? `Voltar para ${backLabel}` : "Voltar";

  function goBack() {
    if (previousNavPath(path)) {
      window.history.back();
      return;
    }
    navigate(fallbackParent(path));
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <BrandLockup asLink compact />
        <div className="location"><span className="eyebrow">{eyebrow}</span><strong>{title}</strong></div>
        <div className="top-actions">
          <span className="status-pill online">Conteúdo local disponível</span>
          <Link href="/perfil" className="avatar" aria-label="Perfil">{initials}</Link>
          <button className="mobile-menu" onClick={() => setMoreOpen(!moreOpen)} aria-label="Abrir menu"><Menu size={20} /></button>
        </div>
      </header>
      <div className="mobile-pagebar">
        {showBack ? (
          <button type="button" className="mobile-back" onClick={goBack} aria-label={backAria}>
            <ChevronLeft size={22} />
            <span>{backLabel}</span>
          </button>
        ) : (
          <span className="mobile-pagebar-spacer" />
        )}
        <strong>{mobilePageTitle(title)}</strong>
      </div>
      <div className="layout">
        <AppSidebar unread={unread} />
        <main className="content">{children}</main>
      </div>
      <AppMoreSheet open={moreOpen} unread={unread} onClose={() => setMoreOpen(false)} />
      <AppMobileNav unread={unread} moreOpen={moreOpen} onToggleMore={() => setMoreOpen((open) => !open)} />
    </div>
  );
}
