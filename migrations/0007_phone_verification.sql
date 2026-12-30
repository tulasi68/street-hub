ALTER TABLE users ADD COLUMN phone_verified_at TEXT;

CREATE TABLE IF NOT EXISTS phone_verification_requests (
  id TEXT PRIMARY KEY,
  phone TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_phone_verification_requests_phone_created
  ON phone_verification_requests(phone, created_at);
