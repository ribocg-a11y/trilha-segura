import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const pdf = require("pdf-parse");

const appRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const repoRoot = path.resolve(appRoot, "..");
const acervoRoot = path.join(repoRoot, "acervo", "originais");
const catalog = JSON.parse(fs.readFileSync(path.join(repoRoot, "acervo", "catalogo.json"), "utf8"));
const output = path.join(appRoot, "client", "public", "acervo-index.json");
const catalogOutput = path.join(appRoot, "client", "public", "acervo-catalog.json");
const publishedMapPath = path.join(appRoot, "client", "public", "published-sources.json");
const publishedMap = fs.existsSync(publishedMapPath)
  ? JSON.parse(fs.readFileSync(publishedMapPath, "utf8"))
  : { byId: {}, byCode: {} };

const skip = [/MC-SUS-SSO-007/i, /do-prototipo/i, /prototipo/i];

function fold(value) {
  return String(value || "").normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

function walk(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return walk(full);
    return [full];
  });
}

function catalogFor(file) {
  const relative = path.relative(path.join(repoRoot, "acervo"), file).replaceAll("\\", "/");
  const exact = catalog.itens.find((item) => item.caminho === relative);
  if (exact) return exact;
  const wanted = fold(path.basename(file));
  return catalog.itens.find((item) => fold(path.basename(item.caminho)) === wanted) ?? null;
}

async function pagesOf(file) {
  const pages = [];
  await pdf(fs.readFileSync(file), {
    pagerender: async (pageData) => {
      const content = await pageData.getTextContent();
      const text = content.items.map((item) => item.str).join(" ").replace(/\s+/g, " ").trim();
      pages.push(text);
      return text;
    },
  });
  return pages;
}

function metadataText(meta, file) {
  return [meta?.codigo, meta?.titulo, meta?.papel, meta?.notas, path.basename(file)]
    .filter(Boolean)
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
}

const pages = [];
for (const file of walk(acervoRoot)) {
  if (skip.some((pattern) => pattern.test(file))) continue;
  const meta = catalogFor(file);
  if (meta && (meta.status !== "published" || meta.escopo === "restrito" || /prototipo/i.test(meta.id))) continue;
  const ext = path.extname(file).toLowerCase();
  const codigo = meta?.codigo ?? path.basename(file, ext);
  const titulo = meta?.titulo ?? path.basename(file, ext);
  const revisao = meta?.revisao && meta.revisao !== "a confirmar" ? meta.revisao : "Padrão Nexa";
  if (ext === ".pdf") {
    const pagesText = await pagesOf(file);
    pagesText.forEach((texto, index) => {
      const enriched = `${metadataText(meta, file)} ${texto}`.replace(/\s+/g, " ").trim();
      if (!enriched) return;
      pages.push({
        id: `${path.basename(file)}#${index + 1}`,
        codigo,
        titulo,
        revisao,
        arquivo: path.basename(file),
        pagina: index + 1,
        autoridade: "oficial",
        texto: enriched,
      });
    });
    console.log(`${path.basename(file)}: ${pagesText.length} páginas`);
    continue;
  }
  if (![".jpg", ".jpeg", ".png", ".pptx", ".xlsx", ".xlsm"].includes(ext)) continue;
  const texto = metadataText(meta, file);
  if (!texto) continue;
  pages.push({
    id: `${path.basename(file)}#1`,
    codigo,
    titulo,
    revisao,
    arquivo: path.basename(file),
    pagina: 1,
    autoridade: "oficial",
    texto,
  });
  console.log(`${path.basename(file)}: metadados indexados`);
}

fs.writeFileSync(output, JSON.stringify({ generatedAt: new Date().toISOString(), pages }));
const publishedCatalog = catalog.itens
  .filter((item) => item.status === "published" && item.escopo !== "restrito" && !/prototipo/i.test(item.id) && !/prototipo/i.test(item.caminho))
  .map((item) => ({
    id: item.id,
    codigo: item.codigo,
    titulo: item.titulo,
    revisao: item.revisao && item.revisao !== "a confirmar" ? item.revisao : "Padrão Nexa",
    tipo: item.tipo,
    papel: item.papel,
    escopo: item.escopo,
    notas: item.notas ?? "",
    arquivo: publishedMap.byId[item.id] || publishedMap.byCode[item.codigo] || "",
  }));
fs.writeFileSync(catalogOutput, JSON.stringify({ generatedAt: new Date().toISOString(), itens: publishedCatalog }));
console.log(`Índice com ${pages.length} páginas em ${output}`);
console.log(`Catálogo com ${publishedCatalog.length} documentos em ${catalogOutput}`);
