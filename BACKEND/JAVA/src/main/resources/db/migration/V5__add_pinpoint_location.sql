-- Flyway migration: Add pinpoint location columns to reports table
ALTER TABLE reports
    ADD COLUMN IF NOT EXISTS latitude         DOUBLE PRECISION,
    ADD COLUMN IF NOT EXISTS longitude        DOUBLE PRECISION,
    ADD COLUMN IF NOT EXISTS pinpoint_address TEXT;
