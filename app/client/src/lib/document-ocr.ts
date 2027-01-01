import { createWorker } from "tesseract.js";

export async function readDocumentText(file: File) {
  const worker = await createWorker("por");
  try {
    const result = await worker.recognize(file);
    return result.data.text.replace(/\s+/g, " ").trim();
  } finally {
    await worker.terminate();
  }
}

export function extractRevisionHint(text: string) {
  const match =
    text.match(/revis[aãáä]o\s*[:\-]?\s*([0-9]+(?:[.,][0-9]+)?)/i) ||
    text.match(/\brev\.?\s*[:\-]?\s*([0-9]+(?:[.,][0-9]+)?)/i);
  return match?.[1]?.replace(",", ".") ?? null;
}
