import {
  BookOpen,
  CalendarClock,
  ClipboardCheck,
  CalendarDays,
  CircleHelp,
  CloudOff,
  FileText,
  Hash,
  History,
  Home as HomeIcon,
  ListTodo,
  LayoutGrid,
  LifeBuoy,
  MapPinned,
  Megaphone,
  PhoneCall,
  Settings2,
  ShieldAlert,
  ShieldCheck,
  UserRound,
  UsersRound,
  type LucideIcon,
} from "lucide-react";

export type NavItem = {
  href: string;
  label: string;
  shortLabel?: string;
  icon: LucideIcon;
};

export type NavGroup = {
  title: string;
  items: NavItem[];
};

export const primaryNav: NavItem[] = [
  { href: "/", label: "Início", icon: HomeIcon },
  { href: "/prazos", label: "Prazos", icon: CalendarClock },
  { href: "/documentos", label: "Documentos", shortLabel: "Docs", icon: FileText },
  { href: "/comunicados", label: "Comunicado", icon: Megaphone },
];

export const moreNav: NavGroup[] = [
  {
    title: "No campo",
    items: [
      { href: "/checkin", label: "Check-in da frente", icon: MapPinned },
      { href: "/emergencia", label: "Emergência", icon: PhoneCall },
      { href: "/offline", label: "Consulta offline", icon: CloudOff },
      { href: "/regras-de-ouro", label: "Regras de Ouro", icon: ShieldCheck },
      { href: "/direito-de-recusa", label: "Direito de recusa", icon: ShieldAlert },
      { href: "/fadiga", label: "Fadiga e prontidão", icon: CircleHelp },
      { href: "/checklists", label: "Checklists", icon: LayoutGrid },
    ],
  },
  {
    title: "Consultar",
    items: [
      { href: "/calendario", label: "Calendário Vazante", icon: CalendarDays },
      { href: "/biblioteca", label: "Biblioteca", icon: BookOpen },
      { href: "/siglas", label: "Siglas", icon: Hash },
      { href: "/sistemas", label: "Sistemas e acessos", icon: Settings2 },
      { href: "/mobilizacao", label: "Mobilização", icon: ClipboardCheck },
      { href: "/ajuda", label: "Ajuda e contatos", icon: LifeBuoy },
    ],
  },
  {
    title: "Sua conta",
    items: [
      { href: "/perfil", label: "Perfil", icon: UserRound },
      { href: "/historico", label: "Histórico", icon: History },
      { href: "/minhas-rotinas", label: "Minhas rotinas", icon: ListTodo },
      { href: "/admin", label: "Administração", icon: UsersRound },
    ],
  },
];

export const sidebarNav: NavGroup[] = [
  { title: "Resolver", items: primaryNav },
  ...moreNav,
];

export function pathMatches(location: string, href: string) {
  if (href === "/") return location === "/";
  return location === href || location.startsWith(`${href}/`);
}

export function isPrimaryPath(location: string) {
  return primaryNav.some((item) => pathMatches(location, item.href));
}

export function isTabRoot(location: string) {
  const path = location.split("?")[0] || "/";
  return primaryNav.some((item) => item.href === path);
}

export function labelForPath(path: string) {
  if (path === "/") return "Início";
  if (path === "/admin/mapa" || path === "/mapa") return "Mapa das frentes";
  if (path === "/admin") return "Dashboard";
  const items = [...primaryNav, ...moreNav.flatMap((group) => group.items)];
  const exact = items.find((item) => item.href === path);
  if (exact) return exact.label;
  if (path.startsWith("/documentos/")) return "Documentos";
  if (path.startsWith("/calendario/")) return "Calendário";
  if (path.startsWith("/checklists/")) return "Checklists";
  if (path.startsWith("/biblioteca/")) return "Biblioteca";
  const nested = items.find((item) => pathMatches(path, item.href));
  return nested?.label ?? "Voltar";
}
