/**
 * Tipos da espinha dorsal da Trilha Segura.
 * Cartão publicado é a unidade de resposta. Original e foto de consulta não se misturam.
 */

export type ContentStatus =
  | "received"
  | "pilot"
  | "to_validate"
  | "published"
  | "superseded"
  | "expired";

export type DateStatus = "to_validate" | "confirmed" | "cancelled";

export type Perspective = "colaborador" | "lider" | "tecnico";

export type SourceRef = {
  documentId: string;
  code: string;
  title: string;
  page?: string;
  item?: string;
  revision: string;
  validity: string;
  owner: string;
  status: ContentStatus;
  path?: string;
};

export type ContentCard = {
  id: string;
  title: string;
  intent: string[];
  shortAnswer: string;
  indispensableControls: string[];
  stopRule: string | null;
  steps: string[];
  ownerRole: string;
  deadlineRule: string;
  evidenceRule: string;
  consequence: string;
  source: SourceRef;
  scope: {
    unit: string;
    contractStage?: string;
  };
  validFrom: string | null;
  validUntil: string | null;
  status: ContentStatus;
};

export type CalendarEvent = {
  id: string;
  title: string;
  category: "Prazos" | "Reuniões" | "Campanhas" | "Emergência" | "Rotinas";
  dateStatus: DateStatus;
  audience: string;
  scope: string;
  summary: string;
  owner: string;
  source: SourceRef;
};

export type Deadline = {
  id: string;
  title: string;
  perspective: Perspective[];
  dateStatus: DateStatus;
  ruleText: string;
  source: SourceRef;
};

export type GlossaryEntry = {
  acronym: string;
  term: string;
  area: string;
  definition: string;
  context: string;
  source: SourceRef;
};

export type ChecklistItem = {
  id: string;
  position: number;
  label: string;
  detail: string;
  critical: boolean;
  source: SourceRef;
};

export type Checklist = {
  id: string;
  title: string;
  activity: string;
  riskLevel: string;
  lifecycleStage: string;
  status: ContentStatus;
  version: string;
  items: ChecklistItem[];
};

export type Reminder = {
  id: string;
  eventId: string;
  userId: string;
  createdAt: string;
};

export type Escalation = {
  id: string;
  interactionId: string;
  channel: string;
  responsibleRole: string;
  status: "open" | "answered" | "closed";
};

export type QueryPhoto = {
  id: string;
  purpose: "entender_documento";
  storedTemporarily: true;
  approvesActivity: false;
};

export type DocumentGuidance = {
  documentType: string;
  whatItIs: string;
  purpose: string;
  howToUse: string[];
  indispensableControls: string[];
  stopRule: string | null;
  source: SourceRef | null;
  confidence: "alta" | "media" | "baixa";
  approvesActivity: false;
};

export type Company = {
  id: string;
  name: string;
  legalName?: string;
  taxId?: string;
  status: string;
};

export type ArchiveItem = {
  id: string;
  codigo: string;
  titulo: string;
  revisao: string;
  tipo: string;
  papel: string;
  caminho: string;
  autoridade: "oficial" | "derivado";
  status: ContentStatus;
  escopo: string;
  notas?: string;
};
