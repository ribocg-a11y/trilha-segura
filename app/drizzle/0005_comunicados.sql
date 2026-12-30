USE trilha_segura;

CREATE TABLE IF NOT EXISTS comunicados (
  id VARCHAR(36) PRIMARY KEY,
  publishedAt TIMESTAMP NOT NULL,
  date CHAR(10) NOT NULL,
  kind VARCHAR(16) NOT NULL,
  title VARCHAR(255) NULL,
  text TEXT NULL,
  imagePath VARCHAR(255) NULL,
  imageAlt VARCHAR(255) NULL,
  createdAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX comunicados_date (date)
);
