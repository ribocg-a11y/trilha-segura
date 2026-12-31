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

const skip = [/MC-SUS-SSO-007/i, /do-prototipo/i, /prototipo/i, /comunicados[\\/]/i];

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return walk(full);
    return entry.name.toLowerCase().endsWith(".pdf") ? [full] : [];
  });
}

function catalogFor(file) {
  const relative = path.relative(path.join(repoRoot, "acervo"), file).replaceAll("\\", "/");
  return catalog.itens.find((item) => item.caminho === relative) ?? null;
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

const pages = [];
for (const file of walk(acervoRoot)) {
  if (skip.some((pattern) => pattern.test(file))) continue;
  const meta = catalogFor(file);
  const pagesText = await pagesOf(file);
  pagesText.forEach((texto, index) => {
    if (!texto) return;
    pages.push({
      id: `${path.basename(file)}#${index + 1}`,
      codigo: meta?.codigo ?? path.basename(file, ".pdf"),
      titulo: meta?.titulo ?? path.basename(file, ".pdf"),
      revisao: meta?.revisao && meta.revisao !== "a confirmar" ? meta.revisao : "Padrão Nexa",
      arquivo: path.basename(file),
      pagina: index + 1,
      autoridade: "oficial",
      texto,
    });
  });
  console.log(`${path.basename(file)}: ${pagesText.length} páginas`);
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
  }));
fs.writeFileSync(catalogOutput, JSON.stringify({ generatedAt: new Date().toISOString(), itens: publishedCatalog }));
console.log(`Índice com ${pages.length} páginas em ${output}`);
console.log(`Catálogo com ${publishedCatalog.length} documentos em ${catalogOutput}`);
