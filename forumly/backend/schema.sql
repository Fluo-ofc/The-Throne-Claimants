CREATE TABLE IF NOT EXISTS link_challenges (
  id TEXT PRIMARY KEY,
  device_id TEXT NOT NULL,
  character_id TEXT NOT NULL,
  profile_url TEXT NOT NULL,
  code_hash TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('pending', 'verified', 'expired')),
  expires_at TEXT NOT NULL,
  verified_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_link_challenges_device ON link_challenges(device_id, id);
