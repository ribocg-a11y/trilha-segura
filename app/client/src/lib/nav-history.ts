import { routerBase } from "@/lib/asset-url";

const KEY = "trilha-nav-stack";

export function normalizeAppPath(path: string) {
  const base = routerBase();
  const clean = path.split("?")[0] || "/";
  if (base && (clean === base || clean === `${base}/`)) return "/";
  if (base && clean.startsWith(`${base}/`)) return clean.slice(base.length) || "/";
  return clean.startsWith("/") ? clean : `/${clean}`;
}

function readStack() {
  try {
    const raw = sessionStorage.getItem(KEY);
    const parsed = raw ? JSON.parse(raw) as string[] : [];
    return Array.isArray(parsed) ? parsed.map((path) => normalizeAppPath(String(path))) : [];
  } catch {
    return [];
  }
}

function writeStack(stack: string[]) {
  sessionStorage.setItem(KEY, JSON.stringify(stack.slice(-40)));
}

export function syncNavStack(location: string) {
  const current = normalizeAppPath(location);
  const stack = readStack();
  if (stack.length >= 2 && stack[stack.length - 2] === current) {
    stack.pop();
  } else if (stack[stack.length - 1] !== current) {
    stack.push(current);
  }
  writeStack(stack);
  return stack;
}

export function previousNavPath(current: string) {
  const path = normalizeAppPath(current);
  const stack = readStack();
  if (stack[stack.length - 1] === path && stack.length >= 2) {
    return stack[stack.length - 2];
  }
  return stack.filter((entry) => entry !== path).at(-1) ?? null;
}

export function mobilePageTitle(title: string) {
  return title.replace(/^Vazante ·\s*/, "");
}

export function fallbackParent(location: string) {
  const path = normalizeAppPath(location);
  if (path.startsWith("/documentos/")) return "/documentos";
  if (path.startsWith("/calendario/")) return "/calendario";
  if (path.startsWith("/checklists/")) return "/checklists";
  if (path.startsWith("/biblioteca/")) return "/biblioteca";
  if (path === "/mobilizacao") return "/biblioteca";
  if (path === "/404") return "/";
  return "/";
}
