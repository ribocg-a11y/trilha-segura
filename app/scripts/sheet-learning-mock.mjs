import http from "node:http";
import path from "node:path";
import { applySim, readSheetFile, writeSheetFile } from "./sheet-learning.mjs";

const file = process.env.LEARNING_SHEET_FILE || path.resolve(process.cwd(), "data/learning-sheet.csv");
const port = Number(process.env.LEARNING_SHEET_PORT || "8791");

function send(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  });
  res.end(body);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on("data", (chunk) => chunks.push(chunk));
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

const server = http.createServer(async (req, res) => {
  if (req.method === "OPTIONS") {
    send(res, 204, {});
    return;
  }
  const url = new URL(req.url || "/", `http://127.0.0.1:${port}`);
  try {
    if (req.method === "GET" && (url.searchParams.get("action") === "shared" || url.pathname === "/" || url.pathname === "/exec")) {
      if (url.searchParams.get("action") === "sim") {
        const shared = applySim(readSheetFile(file), Object.fromEntries(url.searchParams.entries()));
        writeSheetFile(file, shared);
        send(res, 200, { ok: true });
        return;
      }
      send(res, 200, readSheetFile(file));
      return;
    }
    if (req.method === "POST") {
      const raw = await readBody(req);
      const payload = raw ? JSON.parse(raw) : {};
      const shared = applySim(readSheetFile(file), payload);
      writeSheetFile(file, shared);
      send(res, 200, { ok: true });
      return;
    }
    send(res, 404, { error: "Não encontrado." });
  } catch (error) {
    const status = error && typeof error === "object" && "status" in error ? Number(error.status) : 400;
    send(res, status === 400 ? 400 : 500, { error: error instanceof Error ? error.message : "Falha." });
  }
});

server.listen(port, "127.0.0.1", () => {
  writeSheetFile(file, readSheetFile(file));
  console.log(`Sheet mock listening on http://127.0.0.1:${port} file=${file}`);
});
