-- D1-Tabelle fuer Absturz-/Haenger-Berichte (Datenbank: into-the-abyss-leaderboard, Binding DB)
CREATE TABLE IF NOT EXISTS crash_reports (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  report_id TEXT NOT NULL UNIQUE,      -- Sitzungs-ID + Suffix (e1.. Fehler, h Haenger, u unsauberes Ende); doppelte Berichte werden ignoriert
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  kind TEXT NOT NULL,                  -- error | hang | stutter | unclean
  stall_ms INTEGER NOT NULL DEFAULT 0, -- Dauer des Haengers (bei stutter: echte Dauer bis zur Erholung)
  version TEXT, build INTEGER, phase TEXT, room INTEGER, biome TEXT, role TEXT, exe INTEGER,
  player TEXT,                         -- Hash des Spielernamens (8 Zeichen), nie der Name
  msg TEXT, stack TEXT, file TEXT, line INTEGER,
  ctx TEXT, crumbs TEXT, cur TEXT, log TEXT,   -- JSON
  snap TEXT,                           -- Spielstand: gzip + base64 (Speicherstand des Slots)
  ip_hash TEXT                         -- nur Tages-Hash fuer die Mengenbegrenzung, nicht rueckrechenbar
);
CREATE INDEX IF NOT EXISTS idx_crash_created ON crash_reports(created_at);
