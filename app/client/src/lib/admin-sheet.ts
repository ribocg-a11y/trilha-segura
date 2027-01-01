import { assetUrl } from "@/lib/asset-url";
import { deviceToken, readIdentity } from "@/lib/identity";
import { clearAdminSession, readAdminSession, saveAdminSession, type AdminSession } from "@/lib/admin-session";
import { isFrontCheckin, type FrontCheckin } from "@/lib/front-map";
import type { AccessLocationRecord } from "@/lib/local-store";

export type AccessRow = {
  nome: string;
  matricula: string;
  empresa: string;
  data: string;
  aparelho: string;
};

export type BlockRow = {
  nome: string;
  matricula: string;
  motivo: string;
  data: string;
  ativo: boolean;
};

export type SearchRow = {
  texto: string;
  empresa: string;
  data: string;
};

export type HelpRow = {
  id: string;
  email: string;
  pergunta: string;
  status: string;
  resposta: string;
  data: string;
  nome: string;
  matricula: string;
};

export type AdminRow = {
  login: string;
  ativo: boolean;
  data: string;
};

export type AdminDashboard = {
  peopleCount: number;
  accessCount?: number;
  searchCount?: number;
  companies: { name: string; count: number }[];
  topSearches: { text: string; count: number }[];
  openHelp: number;
  answeredHelp: number;
  blocked: BlockRow[];
  admins: AdminRow[];
  accesses: AccessRow[];
  helps: HelpRow[];
};

export function adminTotals(dashboard: AdminDashboard) {
  return {
    people: dashboard.peopleCount,
    companies: dashboard.companies.length,
    accesses: dashboard.accessCount ?? dashboard.companies.reduce((sum, item) => sum + item.count, 0),
    searches: dashboard.searchCount ?? dashboard.topSearches.reduce((sum, item) => sum + item.count, 0),
    openHelp: dashboard.openHelp,
    answeredHelp: dashboard.answeredHelp,
    blocked: dashboard.blocked.length,
    admins: dashboard.admins.filter((item) => item.ativo).length,
  };
}

let sheetUrl: string | null = null;

function sheetActionUrl(base: string, action: string) {
  return `${base}${base.includes("?") ? "&" : "?"}action=${encodeURIComponent(action)}`;
}

export async function loadAdminSheetUrl() {
  if (sheetUrl !== null) return sheetUrl;
  try {
    const response = await fetch(assetUrl("/admin-sheet.json"));
    if (response.ok) {
      const payload = await response.json() as { webAppUrl?: string };
      sheetUrl = String(payload.webAppUrl ?? "").trim().replace(/\/$/, "");
      return sheetUrl;
    }
  } catch {
    // Sem o arquivo, a gestão compartilhada fica indisponível.
  }
  sheetUrl = "";
  return sheetUrl;
}

async function postAdmin<T>(payload: Record<string, unknown>): Promise<T> {
  const base = await loadAdminSheetUrl();
  if (!base) throw new Error("A gestão compartilhada ainda não está ligada.");
  const response = await fetch(base, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify(payload),
  });
  const data = await response.json().catch(() => ({})) as T & { error?: string };
  if (!response.ok || data.error) {
    throw new Error(data.error || "Não foi possível falar com a gestão.");
  }
  return data;
}

async function getAdmin<T>(action: string, params: Record<string, string> = {}): Promise<T> {
  const base = await loadAdminSheetUrl();
  if (!base) throw new Error("A gestão compartilhada ainda não está ligada.");
  const url = new URL(sheetActionUrl(base, action));
  Object.entries(params).forEach(([key, value]) => url.searchParams.set(key, value));
  const response = await fetch(url.toString());
  const data = await response.json().catch(() => ({})) as T & { error?: string };
  if (!response.ok || data.error) {
    throw new Error(data.error || "Não foi possível falar com a gestão.");
  }
  return data;
}

export async function checkBlockedAccess(name: string, registration: string) {
  const base = await loadAdminSheetUrl();
  if (!base) return { blocked: false, reason: "" };
  try {
    return await getAdmin<{ blocked: boolean; reason?: string }>("blocked", { name, registration });
  } catch {
    return { blocked: false, reason: "" };
  }
}

export async function recordManagementAccess(name: string, registration: string, company: string) {
  const base = await loadAdminSheetUrl();
  if (!base) return;
  await postAdmin({
    action: "access",
    name,
    registration,
    company,
    device: deviceToken(),
  });
}

export type PersonLocation = {
  name: string;
  registration: string;
  company: string;
  status: AccessLocationRecord["status"];
  latitude?: number;
  longitude?: number;
  accuracyMeters?: number;
  updatedAt: string;
};

export async function recordManagementLocation(record: AccessLocationRecord) {
  const identity = readIdentity();
  if (!identity?.name || !identity.registration || !identity.company) return;
  const base = await loadAdminSheetUrl();
  if (!base) return;
  try {
    await postAdmin({
      action: "location",
      name: identity.name,
      registration: identity.registration,
      company: identity.company,
      device: deviceToken(),
      status: record.status,
      latitude: record.latitude,
      longitude: record.longitude,
      accuracyMeters: record.accuracyMeters,
      path: record.path,
      createdAt: record.createdAt,
    });
  } catch {
    // O aparelho continua com o ponto local se a planilha ainda não receber localização.
  }
}

function isPersonLocation(value: unknown): value is PersonLocation {
  if (!value || typeof value !== "object") return false;
  const item = value as Partial<PersonLocation>;
  return Boolean(item.name && item.registration && item.company && item.status && item.updatedAt);
}

export async function loadLocationMap() {
  const session = requireSession();
  const payload = await getAdmin<{ items?: unknown }>("locationMap", { token: session.token });
  if (!Array.isArray(payload.items)) {
    throw new Error("A planilha ainda não devolveu as localizações.");
  }
  return { items: payload.items.filter(isPersonLocation) };
}

export async function recordManagementSearch(text: string, company: string) {
  const base = await loadAdminSheetUrl();
  if (!base || !text.trim()) return;
  try {
    await postAdmin({
      action: "search",
      text: text.trim(),
      company: company.trim(),
    });
  } catch {
    // A busca local continua mesmo se o registro compartilhado falhar.
  }
}

export function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export async function submitHelpRequest(question: string, email: string) {
  const identity = readIdentity();
  return postAdmin<{ ok: boolean; id: string }>({
    action: "help",
    question: question.trim(),
    email: email.trim(),
    name: identity?.name ?? "",
    registration: identity?.registration ?? "",
  });
}

export async function loginAdmin(login: string, password: string) {
  const result = await postAdmin<{ token: string; login: string }>({
    action: "login",
    login: login.trim(),
    password,
  });
  const session = { token: result.token, login: result.login };
  saveAdminSession(session);
  return session;
}

export async function logoutAdmin() {
  const session = readAdminSession();
  clearAdminSession();
  if (!session) return;
  try {
    await postAdmin({ action: "logout", token: session.token });
  } catch {
    // A sessão local já foi encerrada.
  }
}

function requireSession(): AdminSession {
  const session = readAdminSession();
  if (!session) throw new Error("Entre com login e senha de ADM.");
  return session;
}

export async function loadAdminDashboard() {
  const session = requireSession();
  return getAdmin<AdminDashboard>("dashboard", { token: session.token });
}

export async function blockPerson(name: string, registration: string, reason: string) {
  const session = requireSession();
  return postAdmin({
    action: "block",
    token: session.token,
    name,
    registration,
    reason,
  });
}

export async function unblockPerson(name: string, registration: string) {
  const session = requireSession();
  return postAdmin({
    action: "unblock",
    token: session.token,
    name,
    registration,
  });
}

export async function createAdminAccount(login: string, password: string) {
  const session = requireSession();
  return postAdmin({
    action: "createAdmin",
    token: session.token,
    login,
    password,
  });
}

export async function replyHelpRequest(id: string, answer: string) {
  const session = requireSession();
  return postAdmin({
    action: "replyHelp",
    token: session.token,
    id,
    answer,
  });
}

function parseFrontItems(payload: { items?: unknown }) {
  if (!Array.isArray(payload.items)) {
    throw new Error("A planilha ainda não devolveu o mapa compartilhado.");
  }
  return payload.items.filter(isFrontCheckin);
}

export async function recordFrontCheckin(record: FrontCheckin) {
  return postAdmin<{ ok: boolean }>({
    action: "checkin",
    ...record,
  });
}

export async function loadFrontSummary() {
  const payload = await getAdmin<{ items?: unknown }>("frontSummary");
  return { items: parseFrontItems(payload) };
}

export async function loadFrontMap() {
  const session = requireSession();
  const payload = await getAdmin<{ items?: unknown }>("frontMap", { token: session.token });
  return { items: parseFrontItems(payload) };
}
