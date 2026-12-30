import {
  boolean,
  int,
  json,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/mysql-core";

/**
 * Identidade atual do protótipo. A identidade de produção da contratada
 * permanece pendente de definição com a Nexa.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  teamRole: varchar("teamRole", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  appRole: varchar("appRole", { length: 64 }),
  companyId: varchar("companyId", { length: 36 }),
  unitId: varchar("unitId", { length: 36 }),
  status: varchar("status", { length: 32 }).default("active").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/** Identificação do piloto: nome, matrícula e empresa informados uma vez, sem cadastro oficial da Nexa. */
export const pilotIdentities = mysqlTable("pilot_identities", {
  id: varchar("id", { length: 36 }).primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  registration: varchar("registration", { length: 64 }).notNull().unique(),
  company: varchar("company", { length: 255 }).notNull().default(""),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSeenAt: timestamp("lastSeenAt").defaultNow().notNull(),
});

export const pilotIdentityDevices = mysqlTable("pilot_identity_devices", {
  id: varchar("id", { length: 36 }).primaryKey(),
  identityId: varchar("identityId", { length: 36 }).notNull(),
  tokenHash: varchar("tokenHash", { length: 64 }).notNull().unique(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  lastSeenAt: timestamp("lastSeenAt").defaultNow().notNull(),
});

/** Comunicados da unidade. Os quatro mais recentes aparecem na página; o histórico fica no banco. */
export const comunicados = mysqlTable("comunicados", {
  id: varchar("id", { length: 36 }).primaryKey(),
  publishedAt: timestamp("publishedAt").notNull(),
  date: varchar("date", { length: 10 }).notNull(),
  kind: varchar("kind", { length: 16 }).notNull(),
  title: varchar("title", { length: 255 }),
  text: text("text"),
  imagePath: varchar("imagePath", { length: 255 }),
  imageAlt: varchar("imageAlt", { length: 255 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

const contentStatus = [
  "received",
  "pilot",
  "to_validate",
  "published",
  "superseded",
  "expired",
] as const;

export const companies = mysqlTable("companies", {
  id: varchar("id", { length: 36 }).primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  legalName: varchar("legalName", { length: 255 }),
  taxId: varchar("taxId", { length: 32 }),
  status: varchar("status", { length: 32 }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const companyContacts = mysqlTable("company_contacts", {
  id: varchar("id", { length: 36 }).primaryKey(),
  companyId: varchar("companyId", { length: 36 }).notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  role: varchar("role", { length: 128 }),
  email: varchar("email", { length: 320 }),
  phone: varchar("phone", { length: 64 }),
  status: varchar("status", { length: 32 }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const memberships = mysqlTable("memberships", {
  id: varchar("id", { length: 36 }).primaryKey(),
  userId: int("userId").notNull(),
  companyId: varchar("companyId", { length: 36 }).notNull(),
  contractId: varchar("contractId", { length: 36 }),
  unitId: varchar("unitId", { length: 36 }),
  role: varchar("role", { length: 64 }).notNull(),
  status: varchar("status", { length: 32 }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const roles = mysqlTable("roles", {
  id: varchar("id", { length: 36 }).primaryKey(),
  code: varchar("code", { length: 64 }).notNull(),
  name: varchar("name", { length: 128 }).notNull(),
});

export const permissions = mysqlTable("permissions", {
  id: varchar("id", { length: 36 }).primaryKey(),
  roleId: varchar("roleId", { length: 36 }).notNull(),
  resource: varchar("resource", { length: 64 }).notNull(),
  action: varchar("action", { length: 64 }).notNull(),
});

export const accessAudit = mysqlTable("access_audit", {
  id: varchar("id", { length: 64 }).primaryKey(),
  actorUserId: int("actorUserId"),
  targetUserId: int("targetUserId"),
  companyId: varchar("companyId", { length: 36 }),
  action: varchar("action", { length: 64 }).notNull(),
  detailJson: json("detailJson"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const units = mysqlTable("units", {
  id: varchar("id", { length: 36 }).primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  code: varchar("code", { length: 64 }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const contracts = mysqlTable("contracts", {
  id: varchar("id", { length: 36 }).primaryKey(),
  companyId: varchar("companyId", { length: 36 }).notNull(),
  unitId: varchar("unitId", { length: 36 }).notNull(),
  service: varchar("service", { length: 255 }).notNull(),
  riskProfile: varchar("riskProfile", { length: 64 }),
  lifecycleStage: varchar("lifecycleStage", { length: 64 }),
  status: varchar("status", { length: 32 }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const sourceDocuments = mysqlTable("source_documents", {
  id: varchar("id", { length: 64 }).primaryKey(),
  code: varchar("code", { length: 64 }).notNull(),
  title: varchar("title", { length: 512 }).notNull(),
  documentType: varchar("documentType", { length: 64 }).notNull(),
  revision: varchar("revision", { length: 64 }).notNull(),
  ownerRole: varchar("ownerRole", { length: 128 }),
  checksumSha256: varchar("checksumSha256", { length: 64 }).notNull(),
  storageKey: varchar("storageKey", { length: 512 }).notNull(),
  unitScope: varchar("unitScope", { length: 64 }).notNull(),
  status: mysqlEnum("status", contentStatus).notNull(),
  validFrom: timestamp("validFrom"),
  validUntil: timestamp("validUntil"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const sourcePages = mysqlTable("source_pages", {
  id: varchar("id", { length: 64 }).primaryKey(),
  sourceDocumentId: varchar("sourceDocumentId", { length: 64 }).notNull(),
  pageNumber: int("pageNumber").notNull(),
  itemRef: varchar("itemRef", { length: 64 }),
  extractedText: text("extractedText"),
  ocrUsed: boolean("ocrUsed").default(false).notNull(),
});

export const sourceChunks = mysqlTable("source_chunks", {
  id: varchar("id", { length: 64 }).primaryKey(),
  sourceDocumentId: varchar("sourceDocumentId", { length: 64 }).notNull(),
  pageNumber: int("pageNumber").notNull(),
  itemRef: varchar("itemRef", { length: 64 }),
  heading: varchar("heading", { length: 512 }),
  body: text("body").notNull(),
  status: mysqlEnum("status", contentStatus).notNull(),
});

export const sourceEmbeddings = mysqlTable("source_embeddings", {
  id: varchar("id", { length: 64 }).primaryKey(),
  chunkId: varchar("chunkId", { length: 64 }).notNull(),
  model: varchar("model", { length: 128 }).notNull(),
  vectorJson: json("vectorJson").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const contentCards = mysqlTable("content_cards", {
  id: varchar("id", { length: 64 }).primaryKey(),
  title: varchar("title", { length: 512 }).notNull(),
  intentJson: json("intentJson").notNull(),
  shortAnswer: text("shortAnswer").notNull(),
  stepsJson: json("stepsJson").notNull(),
  ownerRole: varchar("ownerRole", { length: 128 }),
  deadlineRule: text("deadlineRule"),
  evidenceRule: text("evidenceRule"),
  consequence: text("consequence"),
  indispensableControlsJson: json("indispensableControlsJson"),
  stopRule: text("stopRule"),
  sourceDocumentId: varchar("sourceDocumentId", { length: 64 }).notNull(),
  sourcePage: varchar("sourcePage", { length: 64 }),
  sourceItem: varchar("sourceItem", { length: 64 }),
  unitScope: varchar("unitScope", { length: 64 }).notNull(),
  status: mysqlEnum("status", contentStatus).notNull(),
  validFrom: timestamp("validFrom"),
  validUntil: timestamp("validUntil"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const contentRelations = mysqlTable("content_relations", {
  id: varchar("id", { length: 64 }).primaryKey(),
  fromCardId: varchar("fromCardId", { length: 64 }).notNull(),
  toCardId: varchar("toCardId", { length: 64 }).notNull(),
  relationType: varchar("relationType", { length: 64 }).notNull(),
});

export const calendarEvents = mysqlTable("calendar_events", {
  id: varchar("id", { length: 64 }).primaryKey(),
  title: varchar("title", { length: 512 }).notNull(),
  category: varchar("category", { length: 64 }).notNull(),
  dateStatus: mysqlEnum("dateStatus", ["to_validate", "confirmed", "cancelled"]).notNull(),
  startsAt: timestamp("startsAt"),
  audience: varchar("audience", { length: 128 }),
  sourceDocumentId: varchar("sourceDocumentId", { length: 64 }),
  status: mysqlEnum("status", contentStatus).notNull(),
});

export const deadlines = mysqlTable("deadlines", {
  id: varchar("id", { length: 64 }).primaryKey(),
  title: varchar("title", { length: 512 }).notNull(),
  ruleText: text("ruleText").notNull(),
  dateStatus: mysqlEnum("dateStatus", ["to_validate", "confirmed", "cancelled"]).notNull(),
  sourceDocumentId: varchar("sourceDocumentId", { length: 64 }),
  status: mysqlEnum("status", contentStatus).notNull(),
});

export const glossaryEntries = mysqlTable("glossary_entries", {
  id: varchar("id", { length: 64 }).primaryKey(),
  acronym: varchar("acronym", { length: 32 }).notNull(),
  term: varchar("term", { length: 255 }).notNull(),
  definition: text("definition").notNull(),
  sourceDocumentId: varchar("sourceDocumentId", { length: 64 }),
  status: mysqlEnum("status", contentStatus).notNull(),
});

export const checklists = mysqlTable("checklists", {
  id: varchar("id", { length: 64 }).primaryKey(),
  title: varchar("title", { length: 512 }).notNull(),
  activity: varchar("activity", { length: 255 }).notNull(),
  riskLevel: varchar("riskLevel", { length: 64 }),
  lifecycleStage: varchar("lifecycleStage", { length: 64 }),
  version: varchar("version", { length: 32 }).notNull(),
  status: mysqlEnum("status", contentStatus).notNull(),
});

export const checklistItems = mysqlTable("checklist_items", {
  id: varchar("id", { length: 64 }).primaryKey(),
  checklistId: varchar("checklistId", { length: 64 }).notNull(),
  position: int("position").notNull(),
  label: text("label").notNull(),
  detail: text("detail"),
  critical: boolean("critical").default(false).notNull(),
  sourceRef: varchar("sourceRef", { length: 128 }),
});

export const checklistRuns = mysqlTable("checklist_runs", {
  id: varchar("id", { length: 64 }).primaryKey(),
  checklistId: varchar("checklistId", { length: 64 }).notNull(),
  userId: int("userId").notNull(),
  contractId: varchar("contractId", { length: 36 }),
  startedAt: timestamp("startedAt").defaultNow().notNull(),
  completedAt: timestamp("completedAt"),
});

export const checklistAnswers = mysqlTable("checklist_answers", {
  id: varchar("id", { length: 64 }).primaryKey(),
  runId: varchar("runId", { length: 64 }).notNull(),
  itemId: varchar("itemId", { length: 64 }).notNull(),
  value: varchar("value", { length: 64 }).notNull(),
  note: text("note"),
  answeredAt: timestamp("answeredAt").defaultNow().notNull(),
  syncedAt: timestamp("syncedAt"),
});

export const documentTypes = mysqlTable("document_types", {
  id: varchar("id", { length: 64 }).primaryKey(),
  code: varchar("code", { length: 64 }).notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  status: mysqlEnum("status", contentStatus).notNull(),
});

export const queryPhotos = mysqlTable("query_photos", {
  id: varchar("id", { length: 64 }).primaryKey(),
  userId: int("userId"),
  companyId: varchar("companyId", { length: 36 }),
  purpose: varchar("purpose", { length: 64 }).notNull(),
  storageKey: varchar("storageKey", { length: 512 }).notNull(),
  consentAt: timestamp("consentAt").notNull(),
  expiresAt: timestamp("expiresAt").notNull(),
  approvesActivity: boolean("approvesActivity").default(false).notNull(),
});

export const documentReadings = mysqlTable("document_readings", {
  id: varchar("id", { length: 64 }).primaryKey(),
  queryPhotoId: varchar("queryPhotoId", { length: 64 }),
  interactionId: varchar("interactionId", { length: 64 }),
  documentTypeId: varchar("documentTypeId", { length: 64 }),
  formCode: varchar("formCode", { length: 64 }),
  identifiedTitle: varchar("identifiedTitle", { length: 512 }),
  extractedText: text("extractedText"),
  matchedDocumentId: varchar("matchedDocumentId", { length: 64 }),
  guidanceJson: json("guidanceJson"),
  topicsJson: json("topicsJson").notNull(),
  confidence: varchar("confidence", { length: 32 }).notNull(),
  approvesActivity: boolean("approvesActivity").default(false).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const criticalActivities = mysqlTable("critical_activities", {
  id: varchar("id", { length: 64 }).primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  unwantedEvent: text("unwantedEvent"),
  sourceDocumentId: varchar("sourceDocumentId", { length: 64 }),
  status: mysqlEnum("status", contentStatus).notNull(),
});

export const criticalControls = mysqlTable("critical_controls", {
  id: varchar("id", { length: 64 }).primaryKey(),
  activityId: varchar("activityId", { length: 64 }).notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  kind: varchar("kind", { length: 64 }),
  stopRule: text("stopRule"),
  verificationLayer: mysqlEnum("verificationLayer", ["gerente", "supervisor", "executante"]),
  sourceDocumentId: varchar("sourceDocumentId", { length: 64 }),
  sourceItem: varchar("sourceItem", { length: 64 }),
  status: mysqlEnum("status", contentStatus).notNull(),
});

export const controlVerifications = mysqlTable("control_verifications", {
  id: varchar("id", { length: 64 }).primaryKey(),
  controlId: varchar("controlId", { length: 64 }).notNull(),
  userId: int("userId").notNull(),
  companyId: varchar("companyId", { length: 36 }),
  contractId: varchar("contractId", { length: 36 }),
  layer: mysqlEnum("layer", ["gerente", "supervisor", "executante"]).notNull(),
  result: varchar("result", { length: 32 }).notNull(),
  note: text("note"),
  verifiedAt: timestamp("verifiedAt").defaultNow().notNull(),
  syncedAt: timestamp("syncedAt"),
});

export const interactions = mysqlTable("interactions", {
  id: varchar("id", { length: 64 }).primaryKey(),
  userId: int("userId"),
  sessionId: varchar("sessionId", { length: 64 }).notNull(),
  query: text("query").notNull(),
  intent: varchar("intent", { length: 128 }),
  resultIdsJson: json("resultIdsJson"),
  confidence: varchar("confidence", { length: 32 }),
  outcome: varchar("outcome", { length: 64 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const unansweredQuestions = mysqlTable("unanswered_questions", {
  id: varchar("id", { length: 64 }).primaryKey(),
  interactionId: varchar("interactionId", { length: 64 }).notNull(),
  query: text("query").notNull(),
  status: varchar("status", { length: 32 }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const synonymEntries = mysqlTable("synonym_entries", {
  id: varchar("id", { length: 64 }).primaryKey(),
  canonical: varchar("canonical", { length: 128 }).notNull(),
  alias: varchar("alias", { length: 128 }).notNull(),
  status: mysqlEnum("status", contentStatus).notNull(),
});

export const editorialSuggestions = mysqlTable("editorial_suggestions", {
  id: varchar("id", { length: 64 }).primaryKey(),
  kind: varchar("kind", { length: 64 }).notNull(),
  payloadJson: json("payloadJson").notNull(),
  status: varchar("status", { length: 32 }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const editorialChanges = mysqlTable("editorial_changes", {
  id: varchar("id", { length: 64 }).primaryKey(),
  entityType: varchar("entityType", { length: 64 }).notNull(),
  entityId: varchar("entityId", { length: 64 }).notNull(),
  fromVersion: varchar("fromVersion", { length: 32 }),
  toVersion: varchar("toVersion", { length: 32 }),
  authorId: int("authorId"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const escalations = mysqlTable("escalations", {
  id: varchar("id", { length: 64 }).primaryKey(),
  interactionId: varchar("interactionId", { length: 64 }).notNull(),
  channel: varchar("channel", { length: 128 }).notNull(),
  responsibleRole: varchar("responsibleRole", { length: 128 }),
  status: varchar("status", { length: 32 }).notNull(),
  responseAt: timestamp("responseAt"),
});

export const reminders = mysqlTable("reminders", {
  id: varchar("id", { length: 64 }).primaryKey(),
  eventId: varchar("eventId", { length: 64 }).notNull(),
  userId: int("userId").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const syncEvents = mysqlTable("sync_events", {
  id: varchar("id", { length: 64 }).primaryKey(),
  clientEventId: varchar("clientEventId", { length: 64 }).notNull().unique(),
  userId: int("userId"),
  entityType: varchar("entityType", { length: 64 }).notNull(),
  entityId: varchar("entityId", { length: 64 }).notNull(),
  operation: varchar("operation", { length: 32 }).notNull(),
  payloadJson: json("payloadJson").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const emergencyChannels = mysqlTable("emergency_channels", {
  id: varchar("id", { length: 64 }).primaryKey(),
  label: varchar("label", { length: 255 }).notNull(),
  detail: text("detail"),
  number: varchar("number", { length: 64 }),
  internal: boolean("internal").notNull(),
  status: mysqlEnum("status", contentStatus).notNull(),
  sourceDocumentId: varchar("sourceDocumentId", { length: 64 }),
});

export const favorites = mysqlTable("favorites", {
  id: varchar("id", { length: 64 }).primaryKey(),
  userId: int("userId").notNull(),
  entityType: varchar("entityType", { length: 64 }).notNull(),
  entityId: varchar("entityId", { length: 64 }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const historyEntries = mysqlTable("history_entries", {
  id: varchar("id", { length: 64 }).primaryKey(),
  userId: int("userId").notNull(),
  entityType: varchar("entityType", { length: 64 }).notNull(),
  entityId: varchar("entityId", { length: 64 }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const usageEvents = mysqlTable("usage_events", {
  id: varchar("id", { length: 64 }).primaryKey(),
  userId: int("userId"),
  companyId: varchar("companyId", { length: 36 }),
  sessionId: varchar("sessionId", { length: 64 }),
  eventName: varchar("eventName", { length: 64 }).notNull(),
  payloadJson: json("payloadJson"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const improvementProposals = mysqlTable("improvement_proposals", {
  id: varchar("id", { length: 64 }).primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  rationale: text("rationale").notNull(),
  marketRef: varchar("marketRef", { length: 128 }),
  status: varchar("status", { length: 32 }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const learningEpisodes = mysqlTable("learning_episodes", {
  id: varchar("id", { length: 64 }).primaryKey(),
  query: text("query").notNull(),
  normalized: varchar("normalized", { length: 255 }).notNull(),
  intent: varchar("intent", { length: 64 }),
  answer: text("answer").notNull(),
  source: varchar("source", { length: 255 }),
  critiqueOk: boolean("critiqueOk").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const learningMemories = mysqlTable("learning_memories", {
  id: varchar("id", { length: 64 }).primaryKey(),
  query: text("query").notNull(),
  normalized: varchar("normalized", { length: 255 }).notNull(),
  answer: text("answer").notNull(),
  source: varchar("source", { length: 255 }),
  reward: int("reward").notNull(),
  uses: int("uses").notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const learningGaps = mysqlTable("learning_gaps", {
  id: varchar("id", { length: 64 }).primaryKey(),
  query: text("query").notNull(),
  reason: text("reason").notNull(),
  status: varchar("status", { length: 32 }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const retentionJobs = mysqlTable("retention_jobs", {
  id: varchar("id", { length: 64 }).primaryKey(),
  entityType: varchar("entityType", { length: 64 }).notNull(),
  entityId: varchar("entityId", { length: 64 }).notNull(),
  expiresAt: timestamp("expiresAt").notNull(),
  status: varchar("status", { length: 32 }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});
