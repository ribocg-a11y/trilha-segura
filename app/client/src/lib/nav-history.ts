const KEY = "trilha-nav-stack";

function readStack() {
  try {
    const raw = sessionStorage.getItem(KEY);
    const parsed = raw ? JSON.parse(raw) as string[] : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeStack(stack: string[]) {
  sessionStorage.setItem(KEY, JSON.stringify(stack.slice(-40)));
}

export function syncNavStack(location: string) {
  const stack = readStack();
  if (stack.length >= 2 && stack[stack.length - 2] === location) {
    stack.pop();
  } else if (stack[stack.length - 1] !== location) {
    stack.push(location);
  }
  writeStack(stack);
  return stack;
}

export function previousNavPath(current: string) {
  const stack = readStack();
  if (stack[stack.length - 1] === current && stack.length >= 2) {
    return stack[stack.length - 2];
  }
  return stack.filter((path) => path !== current).at(-1) ?? null;
}

export function mobilePageTitle(title: string) {
  return title.replace(/^Vazante ·\s*/, "");
}

export function fallbackParent(location: string) {
  if (location.startsWith("/documentos/")) return "/documentos";
  if (location.startsWith("/calendario/")) return "/calendario";
  if (location.startsWith("/checklists/")) return "/checklists";
  return "/";
}
