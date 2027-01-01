import { publishedDeadline, type DeadlineCatalogItem } from "@/lib/deadline-catalog";
import type { Comunicado } from "@/lib/comunicados";

export const OPENING_NOTICE_EVENT = "trilha-opening-notice";
export const REMINDERS_KEY = "trilha-deadline-reminders";
export const NOTICE_DISMISS_KEY = "trilha-opening-notice-dismissed";

export type DeadlineReminder = {
  id: string;
  remindAt: string;
  clock: string;
  acknowledgedAt?: string;
};

export type OpeningNotice = {
  id: string;
  kind: "comunicado" | "prazo";
  title: string;
  body: string;
  rule: string;
  href: string;
  openLabel: string;
};

function readJson<T>(key: string, fallback: T): T {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "null") ?? fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown) {
  localStorage.setItem(key, JSON.stringify(value));
}

export function notifyOpeningNotices() {
  window.dispatchEvent(new Event(OPENING_NOTICE_EVENT));
}

export function currentClock(now = new Date()) {
  return `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
}

export function remindAtFromClock(clock: string, now = new Date()) {
  const match = /^(\d{2}):(\d{2})$/.exec(clock);
  const hours = match ? Number(match[1]) : now.getHours();
  const minutes = match ? Number(match[2]) : now.getMinutes();
  const at = new Date(now);
  at.setHours(hours, minutes, 0, 0);
  if (at.getTime() < now.getTime() - 60_000) at.setDate(at.getDate() + 1);
  return at.toISOString();
}

export function readDeadlineReminders(): DeadlineReminder[] {
  const value = readJson<DeadlineReminder[]>(REMINDERS_KEY, []);
  return Array.isArray(value)
    ? value.filter((item) => item && typeof item.id === "string" && typeof item.remindAt === "string")
    : [];
}

export function writeDeadlineReminders(items: DeadlineReminder[]) {
  writeJson(REMINDERS_KEY, items);
  notifyOpeningNotices();
  return items;
}

export function saveDeadlineReminder(id: string, clock = currentClock(), now = new Date()) {
  const next = [
    ...readDeadlineReminders().filter((item) => item.id !== id),
    { id, clock, remindAt: remindAtFromClock(clock, now) },
  ];
  return writeDeadlineReminders(next);
}

export function removeDeadlineReminder(id: string) {
  return writeDeadlineReminders(readDeadlineReminders().filter((item) => item.id !== id));
}

export function acknowledgeDeadlineReminder(id: string, now = new Date()) {
  return writeDeadlineReminders(readDeadlineReminders().map((item) => (
    item.id === id ? { ...item, acknowledgedAt: now.toISOString() } : item
  )));
}

export function migrateAlertReminders(alertIds: string[], now = new Date()) {
  const current = readDeadlineReminders();
  const known = new Set(current.map((item) => item.id));
  const missing = alertIds.filter((id) => publishedDeadline(id) && !known.has(id));
  if (missing.length === 0) return current;
  return writeDeadlineReminders([
    ...current,
    ...missing.map((id) => ({ id, clock: currentClock(now), remindAt: now.toISOString() })),
  ]);
}

export function readDismissedNoticeIds() {
  const value = readJson<string[]>(NOTICE_DISMISS_KEY, []);
  return Array.isArray(value) ? value.filter((item) => typeof item === "string") : [];
}

export function dismissOpeningNotice(id: string) {
  const next = [...new Set([...readDismissedNoticeIds(), id])];
  writeJson(NOTICE_DISMISS_KEY, next);
  notifyOpeningNotices();
  return next;
}

export function clearDismissedOpeningNotices() {
  writeJson(NOTICE_DISMISS_KEY, []);
}

function excerpt(value: string | undefined, limit = 180) {
  const text = (value ?? "").replace(/\s+/g, " ").trim();
  if (!text) return "";
  return text.length > limit ? `${text.slice(0, limit).trim()}…` : text;
}

export function comunicadoNotice(item: Comunicado): OpeningNotice {
  return {
    id: `comunicado:${item.id}`,
    kind: "comunicado",
    title: item.title || "Comunicado da unidade",
    body: excerpt(item.text) || "A unidade publicou um comunicado novo.",
    rule: "Regra da unidade: o comunicado publicado vale para esta frente. Abra em Comunicado para ler o aviso completo.",
    href: "/comunicados",
    openLabel: "Abrir em Comunicado",
  };
}

export function deadlineNotice(item: DeadlineCatalogItem, clock: string): OpeningNotice {
  return {
    id: `prazo:${item.id}`,
    kind: "prazo",
    title: item.title,
    body: `${item.summary} Horário combinado neste aparelho: ${clock}.`,
    rule: `O que vence: ${item.path}. Fonte: ${item.source}. Este aviso não cria data que o padrão Nexa não publicou.`,
    href: "/prazos",
    openLabel: "Abrir em Prazos",
  };
}

export function dueDeadlineReminders(reminders: DeadlineReminder[], now = new Date()) {
  return reminders.filter((item) => {
    if (item.acknowledgedAt) return false;
    const at = new Date(item.remindAt);
    return !Number.isNaN(at.getTime()) && at.getTime() <= now.getTime();
  });
}

export function buildOpeningNotices(input: {
  comunicados: Comunicado[];
  unreadIds: string[];
  dismissedIds: string[];
  reminders: DeadlineReminder[];
  now?: Date;
}): OpeningNotice[] {
  const now = input.now ?? new Date();
  const dismissed = new Set(input.dismissedIds);
  const unread = new Set(input.unreadIds);
  const comunicados = input.comunicados
    .filter((item) => unread.has(item.id) && !dismissed.has(`comunicado:${item.id}`))
    .map(comunicadoNotice);
  const prazos = dueDeadlineReminders(input.reminders, now)
    .map((reminder) => {
      const item = publishedDeadline(reminder.id);
      return item ? deadlineNotice(item, reminder.clock) : null;
    })
    .filter((item): item is OpeningNotice => Boolean(item))
    .filter((item) => !dismissed.has(item.id));
  return [...comunicados, ...prazos];
}

export function showDeviceNotice(title: string, body: string) {
  if (typeof Notification === "undefined" || Notification.permission !== "granted") return;
  try {
    new Notification(title, { body, tag: title });
  } catch {
    // O aviso na abertura continua neste aparelho mesmo sem notificação do sistema.
  }
}

export async function requestDeviceNoticePermission() {
  if (typeof Notification === "undefined" || Notification.permission !== "default") return;
  try {
    await Notification.requestPermission();
  } catch {
    // Sem permissão, o aviso segue na abertura do App.
  }
}
