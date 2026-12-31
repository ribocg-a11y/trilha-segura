import { assetUrl } from "@/lib/asset-url";

export type OfflineChannel = {
  label: string;
  detail?: string;
  number: string;
  href?: string;
};

export type OfflineControlGroup = {
  activity: string;
  status: string;
  source: string;
  controls: string[];
};

export type OfflineDocument = {
  id: string;
  code: string;
  title: string;
  revision: string;
  path?: string;
};

export type OfflinePack = {
  unit: string;
  status: string;
  note: string;
  criticalControls: OfflineControlGroup[];
  emergency: {
    unit: string;
    channels: OfflineChannel[];
    report?: string[];
    siren: { tones: string; meaning: string }[];
    source: string;
  };
  requiredDocuments: OfflineDocument[];
};

const STORAGE_KEY = "trilha-offline-pack";
const PACK_ASSETS = [
  "/offline-pack.json",
  "/acervo-catalog.json",
  "/acervo-index.json",
  "/sources/guia-de-bolso-ssma.pdf",
  "/sources/pg-sus-sus-006-pt.pdf",
  "/sources/apr-exemplo-a.jpg",
  "/sources/apr-exemplo-b.jpg",
];

export function readSavedOfflinePack(): OfflinePack | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as OfflinePack;
  } catch {
    return null;
  }
}

export async function fetchOfflinePack(): Promise<OfflinePack> {
  const response = await fetch(assetUrl("/offline-pack.json"));
  if (!response.ok) throw new Error("Pacote offline indisponível.");
  return await response.json() as OfflinePack;
}

export async function loadOfflinePack(): Promise<{ pack: OfflinePack; saved: boolean }> {
  const saved = readSavedOfflinePack();
  if (saved) return { pack: saved, saved: true };
  return { pack: await fetchOfflinePack(), saved: false };
}

async function cachePackAssets() {
  await Promise.all(PACK_ASSETS.map(async (path) => {
    try {
      await fetch(assetUrl(path));
    } catch {
      // The saved JSON still opens even if one file fails to cache.
    }
  }));
}

export async function saveOfflinePack(): Promise<OfflinePack> {
  const pack = await fetchOfflinePack();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(pack));
  await cachePackAssets();
  return pack;
}
