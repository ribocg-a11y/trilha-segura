import { CalendarClock, CalendarDays, FileText, Home as HomeIcon, LayoutGrid, LifeBuoy, Megaphone, Menu, Settings2, ShieldCheck, UsersRound } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Link, useLocation } from "wouter";
import BrandLockup from "@/components/BrandLockup";
import NexaIconTile from "@/components/NexaIconTile";
import { useIdentity } from "@/hooks/useIdentity";
import { useComunicados } from "@/hooks/useComunicados";

const menu = [
  { href: "/", label: "Início", icon: HomeIcon },
  { href: "/comunicados", label: "Comunicado", icon: Megaphone },
  { href: "/calendario", label: "Calendário Vazante", icon: CalendarDays },
  { href: "/prazos", label: "Prazos e rotinas", icon: CalendarClock },
  { href: "/documentos", label: "Documentos", icon: FileText },
  { href: "/sistemas", label: "Sistemas e acessos", icon: Settings2 },
  { href: "/checklists", label: "Checklists", icon: LayoutGrid },
  { href: "/ajuda", label: "Ajuda e contatos", icon: LifeBuoy },
  { href: "/admin", label: "Administração", icon: UsersRound },
];

export default function AppShell({
  eyebrow,
  title,
  children,
  active,
}: {
  eyebrow: string;
  title: string;
  children: ReactNode;
  active: string;
}) {
  const [location] = useLocation();
  const [open, setOpen] = useState(false);
  const { initials } = useIdentity();
  const { unread } = useComunicados();

  return (
    <div className="app-shell">
      <header className="topbar">
        <BrandLockup asLink compact />
        <div className="location"><span className="eyebrow">{eyebrow}</span><strong>{title}</strong></div>
        <div className="top-actions">
          <span className="status-pill online">Conteúdo local disponível</span>
          <Link href="/perfil" className="avatar" aria-label="Perfil">{initials}</Link>
          <button className="mobile-menu" onClick={() => setOpen(!open)} aria-label="Abrir menu"><Menu size={20} /></button>
        </div>
      </header>
      <div className="layout">
        <aside className="sidebar">
          <div className="side-intro"><span className="eyebrow">TRILHA SEGURA</span><h2>Da informação para a entrega.</h2><div className="trail-line"><span /><span /><span /><span /><span /></div></div>
          <nav>
            {menu.map((item) => (
              <Link key={item.label} href={item.href} className={active === item.label || location === item.href ? "nav-item active" : "nav-item"}>
                <NexaIconTile icon={item.icon} tone={active === item.label || location === item.href ? "orange" : "neutral"} size={17} className="nav-icon-tile" /><span>{item.label}</span>
                {item.label === "Comunicado" && unread > 0 && <b>{unread}</b>}
              </Link>
            ))}
          </nav>
          <div className="side-footer"><ShieldCheck size={15} /> Fontes com revisão e vigência</div>
        </aside>
        <main className="content">{children}</main>
      </div>
      {open && (
        <div className="mobile-drawer">
          <div className="drawer-head"><strong>Menu Trilha Segura</strong><button onClick={() => setOpen(false)}>Fechar</button></div>
          {menu.map((item) => (
            <Link key={item.label} href={item.href} onClick={() => setOpen(false)} className="drawer-link">
              <NexaIconTile icon={item.icon} tone="neutral" size={17} className="drawer-icon-tile" />
              <span>{item.label}{item.label === "Comunicado" && unread > 0 ? ` · ${unread}` : ""}</span>
            </Link>
          ))}
        </div>
      )}
      <footer className="mobile-nav">
        <Link href="/" className={location === "/" ? "active" : ""}><NexaIconTile icon={HomeIcon} tone={location === "/" ? "orange" : "neutral"} size={18} className="mobile-nav-tile" /><span>Início</span></Link>
        <Link href="/comunicados" className={location.startsWith("/comunicados") ? "active" : ""}><NexaIconTile icon={Megaphone} tone={location.startsWith("/comunicados") ? "orange" : "neutral"} size={18} className="mobile-nav-tile" /><span>Comunicado{unread > 0 ? ` ${unread}` : ""}</span></Link>
        <Link href="/calendario" className={location.startsWith("/calendario") ? "active" : ""}><NexaIconTile icon={CalendarDays} tone={location.startsWith("/calendario") ? "orange" : "neutral"} size={18} className="mobile-nav-tile" /><span>Calendário</span></Link>
        <Link href="/prazos" className={location.startsWith("/prazos") ? "active" : ""}><NexaIconTile icon={CalendarClock} tone={location.startsWith("/prazos") ? "orange" : "neutral"} size={18} className="mobile-nav-tile" /><span>Prazos</span></Link>
        <Link href="/documentos" className={location.startsWith("/documentos") ? "active" : ""}><NexaIconTile icon={FileText} tone={location.startsWith("/documentos") ? "orange" : "neutral"} size={18} className="mobile-nav-tile" /><span>Docs</span></Link>
      </footer>
    </div>
  );
}
