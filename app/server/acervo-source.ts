import { readFileSync } from "node:fs";
import path from "node:path";

type Catalog = { itens?: { codigo?: string }[] };

function loadCodes() {
  const file = path.resolve(process.cwd(), "client/public/acervo-catalog.json");
  const catalog = JSON.parse(readFileSync(file, "utf8")) as Catalog;
  const codes = (catalog.itens ?? [])
    .map((item) => item.codigo ?? "")
    .filter((code) => code && !code.includes(" "));
  return [...new Set(codes)].sort((a, b) => b.length - a.length);
}

const codes = loadCodes();
const blocked = ["MC-SUS-SSO-007-PT"];

export function sourceInAcervo(source: string) {
  if (!source.trim()) return false;
  if (blocked.some((code) => source.includes(code))) return false;
  return codes.some((code) => source.includes(code));
}
