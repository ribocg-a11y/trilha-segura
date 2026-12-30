USE trilha_segura;

ALTER TABLE pilot_identities
  ADD COLUMN IF NOT EXISTS company VARCHAR(255) NOT NULL DEFAULT '';
