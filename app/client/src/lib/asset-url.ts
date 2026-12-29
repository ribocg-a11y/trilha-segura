const base = import.meta.env?.BASE_URL || "/";

export function assetUrl(path?: string) {
  if (!path) return "";
  if (/^https?:\/\//.test(path)) return path;
  const normalized = path.startsWith("/") ? path.slice(1) : path;
  return `${base}${normalized}`;
}

export function routerBase() {
  return base.replace(/\/$/, "");
}
