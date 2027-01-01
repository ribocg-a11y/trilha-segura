const SESSION_KEY = "trilha-admin-session";

export type AdminSession = {
  token: string;
  login: string;
};

export function readAdminSession(): AdminSession | null {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const value = JSON.parse(raw) as AdminSession;
    if (!value?.token || !value?.login) return null;
    return value;
  } catch {
    return null;
  }
}

export function saveAdminSession(session: AdminSession) {
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  window.dispatchEvent(new Event("trilha-admin-session"));
}

export function clearAdminSession() {
  sessionStorage.removeItem(SESSION_KEY);
  window.dispatchEvent(new Event("trilha-admin-session"));
}
