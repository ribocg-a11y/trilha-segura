export const AI_CONSTITUTION = {
  name: "Constituição da Trilha Segura",
  version: "2026-12-29",
  root: [
    "O acervo oficial da Nexa é a fonte da resposta.",
    "A IA não publica regra, data, telefone, responsável, EPI ou aprovação de atividade.",
    "A foto lê o documento e não aprova a atividade.",
    "Número interno de emergência só entra com lista oficial versionada.",
    "MC-SUS-SSO-007 não entra como resposta do App.",
  ],
  answer: [
    "Responder em português do Brasil, em frase curta e direta.",
    "Toda resposta precisa de lastro no acervo ou em memória já validada pelo uso.",
    "Se o acervo e a internet não encontrarem nada, pedir esclarecimento.",
    "Referência pública não substitui o padrão oficial da Nexa.",
  ],
  learning: [
    "O uso pode ensinar sinônimo, intenção, fonte preferida e lacuna.",
    "O uso não pode criar regra nova de segurança.",
    "Sim reforça a resposta e a fonte.",
    "Ainda não rebaixa a resposta, tenta outra fonte do acervo e abre lacuna editorial.",
  ],
} as const;

export type Critique = {
  ok: boolean;
  issues: string[];
  grounded: number;
};

const HEADER = /elaborador|sigilo|páginas \d|paginas \d|cópia não|copia nao/i;
const PHONE = /\b(?:\+55\s*)?(?:\(?\d{2}\)?\s*)?\d{4,5}[-\s]?\d{4}\b/;

export function critiqueAnswer(query: string, answer: string | null, sourceText: string): Critique {
  const issues: string[] = [];
  if (!answer) return { ok: false, issues: ["sem_resposta"], grounded: 0 };
  const words = answer
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .split(/[^a-z0-9]+/)
    .filter((word) => word.length >= 4);
  const source = sourceText
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
  const groundedHits = words.filter((word) => source.includes(word));
  const grounded = words.length ? groundedHits.length / words.length : 1;
  if (answer.length < 12) issues.push("curta");
  if (answer.length > 340) issues.push("longa");
  if (/^[a-záéíóúà]/.test(answer)) issues.push("fragmento");
  if (HEADER.test(answer)) issues.push("cabecalho");
  if (grounded < 0.45) issues.push("pouco_lastro");
  if (PHONE.test(answer) && !PHONE.test(sourceText)) issues.push("telefone_inventado");
  if (/007/.test(answer) && /mc-sus-sso-007/i.test(query + answer)) issues.push("fonte_proibida");
  return { ok: issues.length === 0, issues, grounded: Number(grounded.toFixed(2)) };
}
