import { assetUrl } from "@/lib/asset-url";
import { checkBlockedAccess, recordManagementAccess } from "@/lib/admin-sheet";

const IDENTITY_KEY = "trilha-identity";
const DEVICE_KEY = "trilha-device-id";

export type PilotIdentity = {
  id?: string;
  name: string;
  registration: string;
  company: string;
  pendingSync?: boolean;
};

export function initialsFromName(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function readIdentity(): PilotIdentity | null {
  try {
    const raw = localStorage.getItem(IDENTITY_KEY);
    if (!raw) return null;
    const value = JSON.parse(raw) as PilotIdentity;
    if (!value?.name || !value?.registration) return null;
    return { ...value, company: value.company ?? "" };
  } catch {
    return null;
  }
}

export function saveIdentity(identity: PilotIdentity) {
  localStorage.setItem(IDENTITY_KEY, JSON.stringify(identity));
  window.dispatchEvent(new Event("trilha-identity"));
}

export function clearIdentity() {
  localStorage.removeItem(IDENTITY_KEY);
  window.dispatchEvent(new Event("trilha-identity"));
}

export function deviceToken() {
  const current = localStorage.getItem(DEVICE_KEY);
  if (current) return current;
  const next = crypto.randomUUID();
  localStorage.setItem(DEVICE_KEY, next);
  return next;
}

export function normalizeName(value: string) {
  return value.replace(/\s+/g, " ").trim();
}

export function normalizeRegistration(value: string) {
  return value.replace(/\s+/g, "").trim().toUpperCase();
}

export function normalizeCompany(value: string) {
  return value.replace(/\s+/g, " ").trim();
}

export function hasCompleteIdentity(identity: PilotIdentity | null): identity is PilotIdentity {
  return Boolean(identity?.name && identity?.registration && identity?.company);
}

export function blockedAccessMessage(reason?: string) {
  const extra = String(reason || "").trim();
  if (!extra || /^acesso bloqueado\.?$/i.test(extra)) return "Acesso bloqueado.";
  return `Acesso bloqueado. ${extra}`;
}

export function validateIdentity(name: string, registration: string, company: string) {
  const cleanName = normalizeName(name);
  const cleanRegistration = normalizeRegistration(registration);
  const cleanCompany = normalizeCompany(company);
  if (cleanName.length < 3) return "Informe o nome completo.";
  if (!/^[\p{L}][\p{L}\s'.-]*$/u.test(cleanName)) return "Use apenas letras no nome.";
  if (!/^[A-Z0-9-]{2,32}$/.test(cleanRegistration)) return "Informe a matrícula com letras ou números.";
  if (cleanCompany.length < 2) return "Informe o nome da empresa.";
  if (cleanCompany.length > 120) return "Informe o nome da empresa.";
  if (!/^[\p{L}\p{N}][\p{L}\p{N}\s.&'/-]*$/u.test(cleanCompany)) return "Informe o nome da empresa.";
  return null;
}

async function postIdentity(path: string, body: unknown) {
  const response = await fetch(assetUrl(path), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const payload = await response.json().catch(() => ({})) as { identity?: PilotIdentity; error?: string };
  return { ok: response.ok, status: response.status, payload };
}

export async function restoreIdentity(): Promise<PilotIdentity | null> {
  const local = readIdentity();
  if (hasCompleteIdentity(local)) {
    const block = await checkBlockedAccess(local.name, local.registration);
    if (block.blocked) {
      clearIdentity();
      throw new Error(blockedAccessMessage(block.reason));
    }
  }
  try {
    const result = await postIdentity("/api/identity/session", { deviceToken: deviceToken() });
    if (result.ok && result.payload.identity) {
      const identity = {
        ...result.payload.identity,
        company: result.payload.identity.company || local?.company || "",
        pendingSync: false,
      };
      saveIdentity(identity);
      return identity;
    }
    if (local?.pendingSync && hasCompleteIdentity(local)) {
      const synced = await registerIdentity(local.name, local.registration, local.company);
      return synced;
    }
  } catch (error) {
    if (error instanceof Error && /bloqueado/i.test(error.message)) throw error;
    // Sem servidor, o aparelho continua reconhecendo quem já se identificou.
  }
  return local;
}

export async function registerIdentity(name: string, registration: string, company: string): Promise<PilotIdentity> {
  const cleanName = normalizeName(name);
  const cleanRegistration = normalizeRegistration(registration);
  const cleanCompany = normalizeCompany(company);
  const local: PilotIdentity = { name: cleanName, registration: cleanRegistration, company: cleanCompany, pendingSync: true };
  const block = await checkBlockedAccess(cleanName, cleanRegistration);
  if (block.blocked) throw new Error(blockedAccessMessage(block.reason));
  try {
    await recordManagementAccess(cleanName, cleanRegistration, cleanCompany);
  } catch (error) {
    if (error instanceof Error && /bloqueado/i.test(error.message)) throw error;
  }
  try {
    const result = await postIdentity("/api/identity/register", {
      name: cleanName,
      registration: cleanRegistration,
      company: cleanCompany,
      deviceToken: deviceToken(),
    });
    if (result.status === 409) throw new Error(result.payload.error || "Esta matrícula já foi informada com outro nome.");
    if (result.ok && result.payload.identity) {
      const identity = { ...result.payload.identity, pendingSync: false };
      saveIdentity(identity);
      return identity;
    }
  } catch (error) {
    if (error instanceof Error && error.message.includes("outro nome")) throw error;
  }
  saveIdentity(local);
  return local;
}
