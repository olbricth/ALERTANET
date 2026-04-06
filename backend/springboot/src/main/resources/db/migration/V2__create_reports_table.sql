-- ═══════════════════════════════════════════════════════════
-- V2 — Create reports table
-- PostgreSQL syntax
-- ═══════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS reports (
    id           BIGSERIAL    PRIMARY KEY,
    reporter     VARCHAR(255) NOT NULL,
    contact      VARCHAR(100) DEFAULT NULL,
    description  TEXT         DEFAULT NULL,
    location     VARCHAR(255) DEFAULT NULL,
    status       VARCHAR(50)  NOT NULL DEFAULT 'Ongoing',
    submitted_at TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    submitted_by VARCHAR(100) DEFAULT NULL
);

CREATE INDEX IF NOT EXISTS idx_reports_status        ON reports (status);
CREATE INDEX IF NOT EXISTS idx_reports_submitted_at  ON reports (submitted_at);
CREATE INDEX IF NOT EXISTS idx_reports_submitted_by  ON reports (submitted_by);