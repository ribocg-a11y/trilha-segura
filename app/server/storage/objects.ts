/**
 * Object storage privado para PDFs, fotos de acervo e fotos temporárias de consulta.
 * Foto de consulta expira e nunca aprova atividade.
 */

export async function putPrivateObject(_key: string, _bytes: Uint8Array): Promise<void> {
  throw new Error("Storage privado entra na Fase 6.");
}

export async function getPrivateObjectUrl(_key: string): Promise<string> {
  throw new Error("Storage privado entra na Fase 6.");
}
