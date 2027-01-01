import { mkdtemp, readFile, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { applySharedReinforcement, matchKey, readSharedFile } from "../scripts/apply-shared-reinforcement.mjs";

const answer = "A Nexa adotou 12 Regras de Ouro: trabalho em altura; bloqueio e isolamento de energias; espaço confinado; veículos leves e equipamentos móveis; álcool e drogas; queda de choco; cargas suspensas; proteção de máquinas; substâncias químicas perigosas; comunicação de acidentes; autorização de trabalho; avaliação de riscos.";
const source = "PG-SUS-SSO-053-PT — Regras de Ouro p. 2";
const match = matchKey("quais sao as regras de ouro");

describe("shared reinforcement file", () => {
  let dir = "";
  let file = "";

  beforeEach(async () => {
    dir = await mkdtemp(path.join(os.tmpdir(), "trilha-shared-"));
    file = path.join(dir, "learning-shared.json");
  });

  afterEach(async () => {
    await rm(dir, { recursive: true, force: true });
  });

  it("stores a Sim without the question text or the normalized form", async () => {
    await applySharedReinforcement({ match, intent: "tema", answer, source, value: "sim" }, file);
    const stored = await readSharedFile(file);
    const raw = await readFile(file, "utf8");
    expect(stored.memories[0]).toMatchObject({ match, answer, source, reward: 2 });
    expect(raw).not.toContain("Quais são as Regras de Ouro?");
    expect(raw).not.toContain("quais sao as regras de ouro");
    expect(raw).not.toContain("query");
    expect(raw).not.toContain("normalized");
  });

  it("refuses an invented answer", async () => {
    await expect(applySharedReinforcement({
      match,
      intent: "tema",
      answer: "Clique aqui e envie sua senha para o suporte.",
      source,
      value: "sim",
    }, file)).rejects.toThrow(/acervo/);
    expect((await readSharedFile(file)).memories).toHaveLength(0);
  });
});
