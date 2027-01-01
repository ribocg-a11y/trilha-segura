import { saveAccessLocation, readAccessLocations, type AccessLocationRecord } from "@/lib/local-store";
import { assetUrl } from "@/lib/asset-url";
import { recordManagementLocation } from "@/lib/admin-sheet";

const CONSENT_KEY = "trilha-location-consent";
const SESSION_KEY = "trilha-location-session";
export const LOCATION_INTERVAL_MS = 30 * 60 * 1000;

export type LocationConsent = "pending" | "granted" | "denied";

export function readLocationConsent(): LocationConsent {
  const value = localStorage.getItem(CONSENT_KEY);
  if (value === "granted" || value === "denied") return value;
  return "pending";
}

export function saveLocationConsent(value: Exclude<LocationConsent, "pending">) {
  localStorage.setItem(CONSENT_KEY, value);
}

export function shouldRefreshLocation(lastCreatedAt: string | undefined, now = Date.now()) {
  if (!lastCreatedAt) return true;
  const last = Date.parse(lastCreatedAt);
  if (Number.isNaN(last)) return true;
  return now - last >= LOCATION_INTERVAL_MS;
}

function sessionId() {
  const current = sessionStorage.getItem(SESSION_KEY);
  if (current) return current;
  const next = crypto.randomUUID();
  sessionStorage.setItem(SESSION_KEY, next);
  return next;
}

async function persist(record: AccessLocationRecord) {
  saveAccessLocation(record);
  void recordManagementLocation(record);
  try {
    await fetch(assetUrl("/api/usage/location"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(record),
    });
  } catch {
    // O registro local permanece disponível se o envio falhar.
  }
  return record;
}

function baseRecord(status: AccessLocationRecord["status"]): AccessLocationRecord {
  return {
    id: crypto.randomUUID(),
    sessionId: sessionId(),
    path: window.location.pathname,
    status,
    zone: "a_classificar",
    createdAt: new Date().toISOString(),
  };
}

export async function recordDeniedAccess() {
  return persist(baseRecord("negada"));
}

export function captureAccessLocation() {
  return new Promise<AccessLocationRecord>((resolve) => {
    if (!navigator.geolocation) {
      void persist(baseRecord("indisponivel")).then(resolve);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        void persist({
          ...baseRecord("capturada"),
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracyMeters: Math.round(position.coords.accuracy),
        }).then(resolve);
      },
      () => {
        void persist(baseRecord("erro")).then(resolve);
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 },
    );
  });
}

export function startLocationWatch() {
  if (readLocationConsent() !== "granted") return () => undefined;

  const refresh = () => {
    if (readLocationConsent() !== "granted") return;
    const last = readAccessLocations()[0];
    if (!shouldRefreshLocation(last?.createdAt)) return;
    void captureAccessLocation();
  };

  const timer = window.setInterval(refresh, LOCATION_INTERVAL_MS);
  const onVisible = () => {
    if (document.visibilityState === "visible") refresh();
  };
  document.addEventListener("visibilitychange", onVisible);
  return () => {
    window.clearInterval(timer);
    document.removeEventListener("visibilitychange", onVisible);
  };
}
