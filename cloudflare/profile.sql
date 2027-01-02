-- Spielerprofile und Zwischenspeicher der Achievement-Zaehlung (02.01.2027), Worker: POST/GET /profile
CREATE TABLE IF NOT EXISTS profiles (id TEXT PRIMARY KEY, prof TEXT NOT NULL, got TEXT NOT NULL DEFAULT '[]', ip_hash TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')), at TEXT NOT NULL DEFAULT (datetime('now')));
CREATE INDEX IF NOT EXISTS profiles_ip ON profiles (ip_hash, created_at);
CREATE TABLE IF NOT EXISTS ach_cache (k INTEGER PRIMARY KEY, data TEXT NOT NULL, at TEXT NOT NULL);
