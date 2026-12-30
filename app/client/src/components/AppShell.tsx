import { CalendarClock, CalendarDays, FileText, Home as HomeIcon, LayoutGrid, LifeBuoy, Megaphone, Menu, Settings2, ShieldCheck, UsersRound } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { assetUrl } from "@/lib/asset-url";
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
        <Link href="/" className="brand">
          <div className="brand-mark"><img src={assetUrl("/trilha-segura-mark.svg")} alt="" /></div>
          <div><strong>Trilha Segura</strong><span>CONTRATADAS NEXA</span></div>
        </Link>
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
                <item.icon size={18} /><span>{item.label}</span>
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
            <Link key={item.label} href={item.href} onClick={() => setOpen(false)}>
              {item.label}{item.label === "Comunicado" && unread > 0 ? ` ${unread}` : ""}
            </Link>
          ))}
        </div>
      )}
      <footer className="mobile-nav">
        <Link href="/" className={location === "/" ? "active" : ""}><HomeIcon size={19} /><span>Início</span></Link>
        <Link href="/comunicados" className={location.startsWith("/comunicados") ? "active" : ""}><Megaphone size={19} /><span>Comunicado{unread > 0 ? ` ${unread}` : ""}</span></Link>
        <Link href="/calendario" className={location.startsWith("/calendario") ? "active" : ""}><CalendarDays size={19} /><span>Calendário</span></Link>
        <Link href="/prazos" className={location.startsWith("/prazos") ? "active" : ""}><CalendarClock size={19} /><span>Prazos</span></Link>
        <Link href="/documentos" className={location.startsWith("/documentos") ? "active" : ""}><FileText size={19} /><span>Docs</span></Link>
      </footer>
    </div>
  );
}
