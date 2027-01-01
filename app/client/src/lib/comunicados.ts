import { assetUrl } from "@/lib/asset-url";

export type Comunicado = {
  id: string;
  publishedAt: string;
  date: string;
  kind: "texto" | "imagem";
  title?: string;
  text?: string;
  imagePath?: string;
  imageAlt?: string;
};

const READ_KEY = "trilha-comunicados-read";
const KNOWN_KEY = "trilha-comunicados-known";
export const COMUNICADOS_EVENT = "trilha-comunicados";

function readIds(key: string) {
  try {
    const value = JSON.parse(localStorage.getItem(key) ?? "[]");
    return Array.isArray(value) ? value.filter((item) => typeof item === "string") : [];
  } catch {
    return [];
  }
}

function writeIds(key: string, ids: string[]) {
  localStorage.setItem(key, JSON.stringify([...new Set(ids)]));
}

function notify() {
  window.dispatchEvent(new Event(COMUNICADOS_EVENT));
}

export function localDate(value = new Date()) {
  const year = value.getFullYear();
  const month = String(value.getMonth() + 1).padStart(2, "0");
  const day = String(value.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function formatComunicadoDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" });
}

function sortComunicados(items: Comunicado[]) {
  return [...items].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}

function parseCatalog(payload: unknown): Comunicado[] {
  const items = payload && typeof payload === "object" && Array.isArray((payload as { items?: unknown }).items)
    ? (payload as { items: Comunicado[] }).items
    : Array.isArray(payload) ? payload as Comunicado[] : [];
  return sortComunicados(items.filter((item) => item?.id && item?.publishedAt && item?.date && (item.kind === "texto" || item.kind === "imagem") && (item.text || item.imagePath)));
}

export async function loadComunicados(): Promise<Comunicado[]> {
  const stamp = Date.now();
  try {
    const api = await fetch(assetUrl(`/api/comunicados?t=${stamp}`), { cache: "no-store" });
    if (api.ok && api.headers.get("content-type")?.includes("application/json")) {
      return parseCatalog(await api.json());
    }
  } catch {
    // Pages não tem API. O catálogo publicado fica no arquivo estático.
  }
  const response = await fetch(assetUrl(`/comunicados.json?t=${stamp}`), { cache: "no-store" });
  if (!response.ok) return [];
  return parseCatalog(await response.json());
}

export function unreadComunicados(items: Comunicado[]) {
  const read = new Set(readIds(READ_KEY));
  return items.filter((item) => !read.has(item.id));
}

export function unreadComunicadoCount(items: Comunicado[]) {
  return unreadComunicados(items).length;
}

export function markComunicadosRead(items: Comunicado[]) {
  writeIds(READ_KEY, [...readIds(READ_KEY), ...items.map((item) => item.id)]);
  notify();
}

export function detectNewComunicados(items: Comunicado[]) {
  const known = new Set(readIds(KNOWN_KEY));
  const incoming = items.filter((item) => !known.has(item.id));
  if (incoming.length > 0) {
    writeIds(KNOWN_KEY, [...known, ...items.map((item) => item.id)]);
    notify();
  } else if (known.size === 0 && items.length === 0) {
    writeIds(KNOWN_KEY, []);
  }
  return incoming;
}

export function latestComunicados(items: Comunicado[], limit = 4) {
  return sortComunicados(items).slice(0, limit);
}

export function comunicadosOnDate(items: Comunicado[], date: string) {
  return sortComunicados(items).filter((item) => item.date === date);
}

let audioContext: AudioContext | null = null;
let pendingSound = false;

function context() {
  const Ctor = window.AudioContext || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!audioContext) audioContext = new Ctor();
  return audioContext;
}

export async function playComunicadoSound() {
  const ctx = context();
  if (!ctx) return;
  try {
    if (ctx.state === "suspended") await ctx.resume();
    if (ctx.state !== "running") {
      pendingSound = true;
      return;
    }
    const now = ctx.currentTime;
    const tones = [880, 1174];
    tones.forEach((frequency, index) => {
      const oscillator = ctx.createOscillator();
      const gain = ctx.createGain();
      oscillator.type = "sine";
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0.0001, now + index * 0.16);
      gain.gain.exponentialRampToValueAtTime(0.18, now + index * 0.16 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + index * 0.16 + 0.18);
      oscillator.connect(gain);
      gain.connect(ctx.destination);
      oscillator.start(now + index * 0.16);
      oscillator.stop(now + index * 0.16 + 0.2);
    });
    pendingSound = false;
  } catch {
    pendingSound = true;
  }
}

export function unlockComunicadoSound() {
  const resume = () => {
    const ctx = context();
    if (ctx?.state === "suspended") void ctx.resume();
    if (pendingSound) void playComunicadoSound();
  };
  window.addEventListener("pointerdown", resume, { once: true });
  window.addEventListener("keydown", resume, { once: true });
}
