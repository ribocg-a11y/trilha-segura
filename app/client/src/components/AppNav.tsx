import { ArrowRight, Menu, ShieldCheck, UsersRound, X } from "lucide-react";
import { Link, useLocation } from "wouter";
import NexaIconTile from "@/components/NexaIconTile";
import { isPrimaryPath, moreNav, pathMatches, primaryNav, sidebarNav, type NavItem } from "@/lib/app-nav";

function NavLink({
  item,
  unread,
  compact,
  onNavigate,
}: {
  item: NavItem;
  unread: number;
  compact?: boolean;
  onNavigate?: () => void;
}) {
  const [location] = useLocation();
  const active = pathMatches(location, item.href);
  const label = compact ? item.shortLabel ?? item.label : item.label;
  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      className={compact ? (active ? "active" : "") : active ? "nav-item active" : "nav-item"}
    >
      <span className="nav-icon-wrap">
        <NexaIconTile icon={item.icon} tone={active ? "orange" : "neutral"} size={compact ? 18 : 17} className={compact ? "mobile-nav-tile" : "nav-icon-tile"} />
        {compact && item.href === "/comunicados" && unread > 0 && <b className="mobile-nav-badge">{unread}</b>}
      </span>
      <span>{label}</span>
      {!compact && item.href === "/comunicados" && unread > 0 && <b>{unread}</b>}
    </Link>
  );
}

export function AppSidebar({ unread }: { unread: number }) {
  return (
    <aside className="sidebar">
      <div className="side-intro">
        <span className="eyebrow">TRILHA SEGURA</span>
        <h2>O caminho para resolver.</h2>
        <div className="trail-line"><span /><span /><span /><span /><span /></div>
      </div>
      <nav className="sidebar-nav">
        {sidebarNav.map((group) => (
          <div key={group.title} className="nav-group">
            <span className="nav-group-title">{group.title}</span>
            {group.items.map((item) => (
              <NavLink key={item.href} item={item} unread={unread} />
            ))}
          </div>
        ))}
      </nav>
      <Link href="/ajuda" className="help-card">
        <div className="help-icon"><UsersRound size={19} /></div>
        <strong>Não achou?</strong>
        <p>Encaminhe sua dúvida para a pessoa responsável pelo assunto.</p>
        <span>Pedir ajuda <ArrowRight size={14} /></span>
      </Link>
      <div className="side-footer"><ShieldCheck size={15} /> Fontes com revisão e vigência</div>
    </aside>
  );
}

export function AppMobileNav({
  unread,
  moreOpen,
  onToggleMore,
}: {
  unread: number;
  moreOpen: boolean;
  onToggleMore: () => void;
}) {
  const [location] = useLocation();
  const moreActive = moreOpen || !isPrimaryPath(location);
  return (
    <footer className="mobile-nav">
      {primaryNav.map((item) => (
        <NavLink key={item.href} item={item} unread={unread} compact />
      ))}
      <button
        type="button"
        className={moreActive ? "active" : ""}
        onClick={onToggleMore}
        aria-expanded={moreOpen}
        aria-label="Mais páginas"
      >
        <NexaIconTile icon={Menu} tone={moreActive ? "orange" : "neutral"} size={18} className="mobile-nav-tile" />
        <span>Mais</span>
      </button>
    </footer>
  );
}

export function AppMoreSheet({
  open,
  unread,
  onClose,
}: {
  open: boolean;
  unread: number;
  onClose: () => void;
}) {
  if (!open) return null;
  return (
    <div className="more-sheet-backdrop" onClick={onClose}>
      <div className="more-sheet" role="dialog" aria-modal="true" aria-label="Mais páginas" onClick={(event) => event.stopPropagation()}>
        <div className="more-sheet-head">
          <div>
            <span className="eyebrow">NAVEGAÇÃO</span>
            <strong>Mais páginas</strong>
          </div>
          <button type="button" onClick={onClose} aria-label="Fechar mais páginas"><X size={19} /></button>
        </div>
        {moreNav.map((group) => (
          <section key={group.title} className="more-sheet-group">
            <span className="nav-group-title">{group.title}</span>
            {group.items.map((item) => (
              <Link key={item.href} href={item.href} onClick={onClose} className="drawer-link">
                <NexaIconTile icon={item.icon} tone="neutral" size={17} className="drawer-icon-tile" />
                <span>
                  {item.label}
                  {item.href === "/comunicados" && unread > 0 ? ` · ${unread}` : ""}
                </span>
              </Link>
            ))}
          </section>
        ))}
      </div>
    </div>
  );
}
