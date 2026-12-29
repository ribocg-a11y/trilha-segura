/**
 * Fila editorial. A IA sugere sinônimo, cartão ou lacuna.
 * Somente um editor autorizado publica.
 */

export type EditorialDecision = "approve" | "reject" | "revise";

export async function enqueueSuggestion(_kind: string, _payload: unknown): Promise<string> {
  throw new Error("Governança editorial entra na Fase 7.");
}

export async function publishSuggestion(_id: string, _decision: EditorialDecision): Promise<void> {
  throw new Error("Publicação exige revisão humana.");
}
