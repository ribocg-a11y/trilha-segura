import { mkdtemp, rm } from "fs/promises";
import os from "os";
import path from "path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { parseLearningEvent, readSharedLearning, saveLearningEvent, summarizeShared } from "./learning-store";

const episode = {
  id: "ep-1",
  query: "Quais são as Regras de Ouro?",
  normalized: "quais sao as regras de ouro",
  intent: "tema",
  answer: "A Nexa adotou 12 Regras de Ouro: trabalho em altura; bloqueio e isolamento de energias; espaço confinado; veículos leves e equipamentos móveis; álcool e drogas; queda de choco; cargas suspensas; proteção de máquinas; substâncias químicas perigosas; comunicação de acidentes; autorização de trabalho; avaliação de riscos.",
  source: "PG-SUS-SSO-053-PT p. 2",
  critiqueOk: true,
  createdAt: "2026-12-31T12:00:00.000Z",
};

describe("shared learning store", () => {
  let dir = "";

  beforeEach(async () => {
    dir = await mkdtemp(path.join(os.tmpdir(), "trilha-learning-"));
    process.env.LEARNING_DATA_DIR = dir;
  });

  afterEach(async () => {
    delete process.env.LEARNING_DATA_DIR;
    await rm(dir, { recursive: true, force: true });
  });

  it("rejects incomplete events", () => {
    expect(parseLearningEvent({ kind: "feedback", value: "talvez" })).toBeNull();
    expect(parseLearningEvent({ kind: "episode" })).toBeNull();
  });

  it("turns Sim into a shared memory another session can read", async () => {
    await saveLearningEvent({ kind: "episode", episode });
    await saveLearningEvent({ kind: "feedback", episodeId: episode.id, value: "sim", episode });
    const shared = summarizeShared(await readSharedLearning());
    expect(shared.useful).toBe(1);
    expect(shared.memories[0]).toMatchObject({
      answer: episode.answer,
      reward: 2,
    });
    expect(shared.memories[0]).not.toHaveProperty("normalized");
  });

  it("turns Ainda não into a rejection and a gap", async () => {
    await saveLearningEvent({ kind: "feedback", episodeId: episode.id, value: "nao", episode });
    const shared = summarizeShared(await readSharedLearning());
    expect(shared.rejected).toBe(1);
    expect(shared.gaps).toHaveLength(1);
    expect(shared.memories[0]?.reward).toBe(-3);
  });

  it("does not return the raw question text", async () => {
    await saveLearningEvent({ kind: "feedback", episodeId: episode.id, value: "sim", episode });
    const shared = summarizeShared(await readSharedLearning());
    expect(shared.memories[0]).not.toHaveProperty("query");
    expect(JSON.stringify(shared)).not.toContain(episode.query);
    expect(JSON.stringify(shared)).not.toContain(episode.normalized);
  });

  it("refuses reinforcement whose source is not in the acervo", async () => {
    await expect(saveLearningEvent({
      kind: "feedback",
      episodeId: "ep-x",
      value: "sim",
      episode: { ...episode, id: "ep-x", source: "fonte inventada" },
    })).rejects.toThrow(/acervo/);
  });

  it("refuses reinforcement whose answer is not in the acervo", async () => {
    await expect(saveLearningEvent({
      kind: "feedback",
      episodeId: "ep-y",
      value: "sim",
      episode: { ...episode, id: "ep-y", answer: "Clique aqui e envie sua senha para o suporte." },
    })).rejects.toThrow(/acervo/);
  });
});
