import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const appRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const repoRoot = path.resolve(appRoot, "..");
const catalog = JSON.parse(fs.readFileSync(path.join(repoRoot, "acervo", "catalogo.json"), "utf8"));
const sourcesDir = path.join(appRoot, "client", "public", "sources");
const originais = path.join(repoRoot, "acervo", "originais");
const mappingOutput = path.join(appRoot, "client", "public", "published-sources.json");

const keepNames = {
  "src-pg-sus-sus-006": "pg-sus-sus-006-pt.pdf",
  "src-guia-bolso": "guia-de-bolso-ssma.pdf",
  "src-apr-133-a": "apr-exemplo-a.jpg",
  "src-apr-133-b": "apr-exemplo-b.jpg",
};

function fold(value) {
  return value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

function publishedName(item) {
  if (keepNames[item.id]) return keepNames[item.id];
  const ext = path.extname(item.caminho).toLowerCase();
  return `${item.id.replace(/^src-/, "")}${ext}`;
}

function findOriginal(relative) {
  const direct = path.join(repoRoot, "acervo", relative);
  if (fs.existsSync(direct)) return direct;
  const wanted = fold(path.basename(relative));
  const folder = path.join(repoRoot, "acervo", path.dirname(relative));
  if (!fs.existsSync(folder)) return null;
  const match = fs.readdirSync(folder).find((name) => fold(name) === wanted);
  return match ? path.join(folder, match) : null;
}

fs.mkdirSync(sourcesDir, { recursive: true });

let copied = 0;
const mapping = { byId: {}, byCode: {} };
for (const item of catalog.itens) {
  if (item.status !== "published" || item.escopo === "restrito") continue;
  if (/prototipo/i.test(item.id) || /prototipo/i.test(item.caminho)) continue;
  const from = findOriginal(item.caminho);
  if (!from) {
    console.warn(`Arquivo ausente: ${item.caminho}`);
    continue;
  }
  const name = publishedName(item);
  fs.copyFileSync(from, path.join(sourcesDir, name));
  mapping.byId[item.id] = `/sources/${name}`;
  if (!mapping.byCode[item.codigo]) mapping.byCode[item.codigo] = `/sources/${name}`;
  copied += 1;
  console.log(`${item.codigo} -> /sources/${name}`);
}

fs.writeFileSync(mappingOutput, JSON.stringify(mapping, null, 2));
console.log(`Publicados ${copied} arquivos em ${sourcesDir}`);
console.log(`Originais lidos de ${originais}`);
