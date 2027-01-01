import { mkdtemp, readFile, rm } from "fs/promises";
import os from "os";
import path from "path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { applySim, matchKey, parseCsv, readSheetFile, rowsToShared, writeSheetFile } from "../scripts/sheet-learning.mjs";

const answer = "A Nexa adotou 12 Regras de Ouro.";
const source = "PG-SUS-SSO-053-PT p. 2";
const match = matchKey("quais sao as regras de ouro");

describe("sheet learning", () => {
  let dir = "";
  let file = "";

  beforeEach(async () => {
    dir = await mkdtemp(path.join(os.tmpdir(), "trilha-sheet-"));
    file = path.join(dir, "reforco.csv");
    writeSheetFile(file, { memories: [] });
  });

  afterEach(async () => {
    await rm(dir, { recursive: true, force: true });
  });

  it("stores only match, answer, source, reward, uses and time", async () => {
    const next = applySim(readSheetFile(file), { value: "sim", match, answer, source, query: "Quais são as Regras de Ouro?", normalized: "quais sao as regras de ouro" });
    writeSheetFile(file, next);
    const csv = await readFile(file, "utf8");
    expect(csv.split("\n")[0]).toBe("match,answer,source,reward,uses,time");
    expect(csv).toContain(answer);
    expect(csv).not.toContain("Quais são as Regras de Ouro?");
    expect(csv).not.toContain("quais sao as regras de ouro");
    expect(rowsToShared(parseCsv(csv)).memories[0]).toMatchObject({ match, answer, source, reward: 2, uses: 1 });
  });

  it("refuses an invented answer", () => {
    expect(() => applySim(readSheetFile(file), {
      value: "sim",
      match,
      answer: "Clique aqui e envie sua senha para o suporte.",
      source,
    })).toThrow(/acervo/);
  });
});
