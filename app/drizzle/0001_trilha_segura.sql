CREATE DATABASE IF NOT EXISTS trilha_segura CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE trilha_segura;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  openId VARCHAR(64) NOT NULL UNIQUE,
  name TEXT,
  email VARCHAR(320),
  loginMethod VARCHAR(64),
  teamRole VARCHAR(64),
  role ENUM('user','admin') NOT NULL DEFAULT 'user',
  appRole VARCHAR(64),
  companyId VARCHAR(36),
  unitId VARCHAR(36),
  status VARCHAR(32) NOT NULL DEFAULT 'active',
  createdAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  lastSignedIn TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS companies (
  id VARCHAR(36) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  legalName VARCHAR(255),
  taxId VARCHAR(32),
  status VARCHAR(32) NOT NULL,
  createdAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS company_contacts (
  id VARCHAR(36) PRIMARY KEY,
  companyId VARCHAR(36) NOT NULL,
  name VARCHAR(255) NOT NULL,
  role VARCHAR(128),
  email VARCHAR(320),
  phone VARCHAR(64),
  status VARCHAR(32) NOT NULL,
  createdAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS memberships (
  id VARCHAR(36) PRIMARY KEY,
  userId INT NOT NULL,
  companyId VARCHAR(36) NOT NULL,
  contractId VARCHAR(36),
  unitId VARCHAR(36),
  role VARCHAR(64) NOT NULL,
  status VARCHAR(32) NOT NULL,
  createdAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS roles (
  id VARCHAR(36) PRIMARY KEY,
  code VARCHAR(64) NOT NULL,
  name VARCHAR(128) NOT NULL
);

CREATE TABLE IF NOT EXISTS permissions (
  id VARCHAR(36) PRIMARY KEY,
  roleId VARCHAR(36) NOT NULL,
  resource VARCHAR(64) NOT NULL,
  action VARCHAR(64) NOT NULL
);

CREATE TABLE IF NOT EXISTS access_audit (
  id VARCHAR(64) PRIMARY KEY,
  actorUserId INT,
  targetUserId INT,
  companyId VARCHAR(36),
  action VARCHAR(64) NOT NULL,
  detailJson JSON,
  createdAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS units (
  id VARCHAR(36) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  code VARCHAR(64) NOT NULL,
  createdAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS contracts (
  id VARCHAR(36) PRIMARY KEY,
  companyId VARCHAR(36) NOT NULL,
  unitId VARCHAR(36) NOT NULL,
  service VARCHAR(255) NOT NULL,
  riskProfile VARCHAR(64),
  lifecycleStage VARCHAR(64),
  status VARCHAR(32) NOT NULL,
  createdAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS source_documents (
  id VARCHAR(64) PRIMARY KEY,
  code VARCHAR(64) NOT NULL,
  title VARCHAR(512) NOT NULL,
  documentType VARCHAR(64) NOT NULL,
  revision VARCHAR(64) NOT NULL,
  ownerRole VARCHAR(128),
  checksumSha256 VARCHAR(64) NOT NULL,
  storageKey VARCHAR(512) NOT NULL,
  unitScope VARCHAR(64) NOT NULL,
  status ENUM('received','pilot','to_validate','published','superseded','expired') NOT NULL,
  validFrom TIMESTAMP NULL,
  validUntil TIMESTAMP NULL,
  createdAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS source_pages (
  id VARCHAR(64) PRIMARY KEY,
  sourceDocumentId VARCHAR(64) NOT NULL,
  pageNumber INT NOT NULL,
  itemRef VARCHAR(64),
  extractedText TEXT,
  ocrUsed TINYINT(1) NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS source_chunks (
  id VARCHAR(64) PRIMARY KEY,
  sourceDocumentId VARCHAR(64) NOT NULL,
  pageNumber INT NOT NULL,
  itemRef VARCHAR(64),
  heading VARCHAR(512),
  body TEXT NOT NULL,
  status ENUM('received','pilot','to_validate','published','superseded','expired') NOT NULL
);

CREATE TABLE IF NOT EXISTS source_embeddings (
  id VARCHAR(64) PRIMARY KEY,
  chunkId VARCHAR(64) NOT NULL,
  model VARCHAR(128) NOT NULL,
  vectorJson JSON NOT NULL,
  createdAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS content_cards (
  id VARCHAR(64) PRIMARY KEY,
  title VARCHAR(512) NOT NULL,
  intentJson JSON NOT NULL,
  shortAnswer TEXT NOT NULL,
  stepsJson JSON NOT NULL,
  ownerRole VARCHAR(128),
  deadlineRule TEXT,
  evidenceRule TEXT,
  consequence TEXT,
  indispensableControlsJson JSON,
  stopRule TEXT,
  sourceDocumentId VARCHAR(64) NOT NULL,
  sourcePage VARCHAR(64),
  sourceItem VARCHAR(64),
  unitScope VARCHAR(64) NOT NULL,
  status ENUM('received','pilot','to_validate','published','superseded','expired') NOT NULL,
  validFrom TIMESTAMP NULL,
  validUntil TIMESTAMP NULL,
  createdAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS content_relations (
  id VARCHAR(64) PRIMARY KEY,
  fromCardId VARCHAR(64) NOT NULL,
  toCardId VARCHAR(64) NOT NULL,
  relationType VARCHAR(64) NOT NULL
);

CREATE TABLE IF NOT EXISTS calendar_events (
  id VARCHAR(64) PRIMARY KEY,
  title VARCHAR(512) NOT NULL,
  category VARCHAR(64) NOT NULL,
  dateStatus ENUM('to_validate','confirmed','cancelled') NOT NULL,
  startsAt TIMESTAMP NULL,
  audience VARCHAR(128),
  sourceDocumentId VARCHAR(64),
  status ENUM('received','pilot','to_validate','published','superseded','expired') NOT NULL
);

CREATE TABLE IF NOT EXISTS deadlines (
  id VARCHAR(64) PRIMARY KEY,
  title VARCHAR(512) NOT NULL,
  ruleText TEXT NOT NULL,
  dateStatus ENUM('to_validate','confirmed','cancelled') NOT NULL,
  sourceDocumentId VARCHAR(64),
  status ENUM('received','pilot','to_validate','published','superseded','expired') NOT NULL
);

CREATE TABLE IF NOT EXISTS glossary_entries (
  id VARCHAR(64) PRIMARY KEY,
  acronym VARCHAR(32) NOT NULL,
  term VARCHAR(255) NOT NULL,
  definition TEXT NOT NULL,
  sourceDocumentId VARCHAR(64),
  status ENUM('received','pilot','to_validate','published','superseded','expired') NOT NULL
);

CREATE TABLE IF NOT EXISTS checklists (
  id VARCHAR(64) PRIMARY KEY,
  title VARCHAR(512) NOT NULL,
  activity VARCHAR(255) NOT NULL,
  riskLevel VARCHAR(64),
  lifecycleStage VARCHAR(64),
  version VARCHAR(32) NOT NULL,
  status ENUM('received','pilot','to_validate','published','superseded','expired') NOT NULL
);

CREATE TABLE IF NOT EXISTS checklist_items (
  id VARCHAR(64) PRIMARY KEY,
  checklistId VARCHAR(64) NOT NULL,
  position INT NOT NULL,
  label TEXT NOT NULL,
  detail TEXT,
  critical TINYINT(1) NOT NULL DEFAULT 0,
  sourceRef VARCHAR(128)
);

CREATE TABLE IF NOT EXISTS checklist_runs (
  id VARCHAR(64) PRIMARY KEY,
  checklistId VARCHAR(64) NOT NULL,
  userId INT NOT NULL,
  contractId VARCHAR(36),
  startedAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  completedAt TIMESTAMP NULL
);

CREATE TABLE IF NOT EXISTS checklist_answers (
  id VARCHAR(64) PRIMARY KEY,
  runId VARCHAR(64) NOT NULL,
  itemId VARCHAR(64) NOT NULL,
  value VARCHAR(64) NOT NULL,
  note TEXT,
  answeredAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  syncedAt TIMESTAMP NULL
);

CREATE TABLE IF NOT EXISTS document_types (
  id VARCHAR(64) PRIMARY KEY,
  code VARCHAR(64) NOT NULL,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  status ENUM('received','pilot','to_validate','published','superseded','expired') NOT NULL
);

CREATE TABLE IF NOT EXISTS query_photos (
  id VARCHAR(64) PRIMARY KEY,
  userId INT,
  companyId VARCHAR(36),
  purpose VARCHAR(64) NOT NULL,
  storageKey VARCHAR(512) NOT NULL,
  consentAt TIMESTAMP NOT NULL,
  expiresAt TIMESTAMP NOT NULL,
  approvesActivity TINYINT(1) NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS document_readings (
  id VARCHAR(64) PRIMARY KEY,
  queryPhotoId VARCHAR(64),
  interactionId VARCHAR(64),
  documentTypeId VARCHAR(64),
  formCode VARCHAR(64),
  identifiedTitle VARCHAR(512),
  extractedText TEXT,
  matchedDocumentId VARCHAR(64),
  guidanceJson JSON,
  topicsJson JSON NOT NULL,
  confidence VARCHAR(32) NOT NULL,
  approvesActivity TINYINT(1) NOT NULL DEFAULT 0,
  createdAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS critical_activities (
  id VARCHAR(64) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  unwantedEvent TEXT,
  sourceDocumentId VARCHAR(64),
  status ENUM('received','pilot','to_validate','published','superseded','expired') NOT NULL
);

CREATE TABLE IF NOT EXISTS critical_controls (
  id VARCHAR(64) PRIMARY KEY,
  activityId VARCHAR(64) NOT NULL,
  name VARCHAR(255) NOT NULL,
  kind VARCHAR(64),
  stopRule TEXT,
  verificationLayer ENUM('gerente','supervisor','executante'),
  sourceDocumentId VARCHAR(64),
  sourceItem VARCHAR(64),
  status ENUM('received','pilot','to_validate','published','superseded','expired') NOT NULL
);

CREATE TABLE IF NOT EXISTS control_verifications (
  id VARCHAR(64) PRIMARY KEY,
  controlId VARCHAR(64) NOT NULL,
  userId INT NOT NULL,
  companyId VARCHAR(36),
  contractId VARCHAR(36),
  layer ENUM('gerente','supervisor','executante') NOT NULL,
  result VARCHAR(32) NOT NULL,
  note TEXT,
  verifiedAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  syncedAt TIMESTAMP NULL
);

CREATE TABLE IF NOT EXISTS interactions (
  id VARCHAR(64) PRIMARY KEY,
  userId INT,
  sessionId VARCHAR(64) NOT NULL,
  query TEXT NOT NULL,
  intent VARCHAR(128),
  resultIdsJson JSON,
  confidence VARCHAR(32),
  outcome VARCHAR(64),
  createdAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS unanswered_questions (
  id VARCHAR(64) PRIMARY KEY,
  interactionId VARCHAR(64) NOT NULL,
  query TEXT NOT NULL,
  status VARCHAR(32) NOT NULL,
  createdAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS synonym_entries (
  id VARCHAR(64) PRIMARY KEY,
  canonical VARCHAR(128) NOT NULL,
  alias VARCHAR(128) NOT NULL,
  status ENUM('received','pilot','to_validate','published','superseded','expired') NOT NULL
);

CREATE TABLE IF NOT EXISTS editorial_suggestions (
  id VARCHAR(64) PRIMARY KEY,
  kind VARCHAR(64) NOT NULL,
  payloadJson JSON NOT NULL,
  status VARCHAR(32) NOT NULL,
  createdAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS editorial_changes (
  id VARCHAR(64) PRIMARY KEY,
  entityType VARCHAR(64) NOT NULL,
  entityId VARCHAR(64) NOT NULL,
  fromVersion VARCHAR(32),
  toVersion VARCHAR(32),
  authorId INT,
  createdAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS escalations (
  id VARCHAR(64) PRIMARY KEY,
  interactionId VARCHAR(64) NOT NULL,
  channel VARCHAR(128) NOT NULL,
  responsibleRole VARCHAR(128),
  status VARCHAR(32) NOT NULL,
  responseAt TIMESTAMP NULL
);

CREATE TABLE IF NOT EXISTS reminders (
  id VARCHAR(64) PRIMARY KEY,
  eventId VARCHAR(64) NOT NULL,
  userId INT NOT NULL,
  createdAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS sync_events (
  id VARCHAR(64) PRIMARY KEY,
  clientEventId VARCHAR(64) NOT NULL UNIQUE,
  userId INT,
  entityType VARCHAR(64) NOT NULL,
  entityId VARCHAR(64) NOT NULL,
  operation VARCHAR(32) NOT NULL,
  payloadJson JSON NOT NULL,
  createdAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS emergency_channels (
  id VARCHAR(64) PRIMARY KEY,
  label VARCHAR(255) NOT NULL,
  detail TEXT,
  number VARCHAR(64),
  internal TINYINT(1) NOT NULL,
  status ENUM('received','pilot','to_validate','published','superseded','expired') NOT NULL,
  sourceDocumentId VARCHAR(64)
);

CREATE TABLE IF NOT EXISTS favorites (
  id VARCHAR(64) PRIMARY KEY,
  userId INT NOT NULL,
  entityType VARCHAR(64) NOT NULL,
  entityId VARCHAR(64) NOT NULL,
  createdAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS history_entries (
  id VARCHAR(64) PRIMARY KEY,
  userId INT NOT NULL,
  entityType VARCHAR(64) NOT NULL,
  entityId VARCHAR(64) NOT NULL,
  createdAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS usage_events (
  id VARCHAR(64) PRIMARY KEY,
  userId INT,
  companyId VARCHAR(36),
  sessionId VARCHAR(64),
  eventName VARCHAR(64) NOT NULL,
  payloadJson JSON,
  createdAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS improvement_proposals (
  id VARCHAR(64) PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  rationale TEXT NOT NULL,
  marketRef VARCHAR(128),
  status VARCHAR(32) NOT NULL,
  createdAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS retention_jobs (
  id VARCHAR(64) PRIMARY KEY,
  entityType VARCHAR(64) NOT NULL,
  entityId VARCHAR(64) NOT NULL,
  expiresAt TIMESTAMP NOT NULL,
  status VARCHAR(32) NOT NULL,
  createdAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO units (id, name, code)
VALUES ('unit-vazante', 'Vazante', 'VAZANTE')
ON DUPLICATE KEY UPDATE name = VALUES(name);

INSERT INTO roles (id, code, name) VALUES
  ('role-colaborador', 'colaborador', 'Colaborador'),
  ('role-lider', 'lider', 'Liderança'),
  ('role-tecnico', 'tecnico', 'TST / engenharia'),
  ('role-editor', 'editor', 'Editor de conteúdo'),
  ('role-admin', 'admin', 'Administrador')
ON DUPLICATE KEY UPDATE name = VALUES(name);
