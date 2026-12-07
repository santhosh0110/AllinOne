-- EverydayKit 2.0 — Cloudflare D1 Operational Metadata Schema
-- Stores ONLY catalog, sector/subcategory structure, site settings, and optional feedback.
-- Never stores user accounts, passwords, or public tool inputs.

CREATE TABLE IF NOT EXISTS sectors (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  icon TEXT NOT NULL,
  sector_group TEXT NOT NULL DEFAULT 'Everyday Life',
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS subcategories (
  id TEXT PRIMARY KEY,
  sector_id TEXT NOT NULL,
  name TEXT NOT NULL,
  icon TEXT NOT NULL,
  is_expansion INTEGER NOT NULL DEFAULT 0,
  FOREIGN KEY (sector_id) REFERENCES sectors(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS tools (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  sector_id TEXT NOT NULL,
  subcategory_id TEXT NOT NULL,
  tags_json TEXT NOT NULL DEFAULT '[]',
  icon TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('Planned', 'In Development', 'Completed', 'Tested')),
  is_popular INTEGER NOT NULL DEFAULT 0,
  usage_count INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (sector_id) REFERENCES sectors(id) ON DELETE CASCADE,
  FOREIGN KEY (subcategory_id) REFERENCES subcategories(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_tools_sector ON tools(sector_id);
CREATE INDEX IF NOT EXISTS idx_tools_subcategory ON tools(subcategory_id);
CREATE INDEX IF NOT EXISTS idx_tools_status ON tools(status);

CREATE TABLE IF NOT EXISTS site_settings (
  key TEXT PRIMARY KEY,
  value_json TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS feedback_submissions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  tool_id TEXT,
  topic TEXT NOT NULL,
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'reviewed', 'resolved')),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS ai_usage_logs (
  day_key TEXT NOT NULL,
  provider TEXT NOT NULL,
  model TEXT NOT NULL,
  request_count INTEGER NOT NULL DEFAULT 0,
  estimated_tokens INTEGER NOT NULL DEFAULT 0,
  estimated_cost_usd REAL NOT NULL DEFAULT 0,
  PRIMARY KEY (day_key, provider, model)
);

CREATE TABLE IF NOT EXISTS operational_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  event_type TEXT NOT NULL,
  tool_id TEXT,
  detail TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_operational_events_type ON operational_events(event_type, created_at);

CREATE TABLE IF NOT EXISTS active_visitors (
  session_token TEXT PRIMARY KEY,
  page_path TEXT NOT NULL DEFAULT '/',
  last_seen_epoch INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_active_visitors_seen ON active_visitors(last_seen_epoch);

CREATE TABLE IF NOT EXISTS site_counters (
  key TEXT PRIMARY KEY,
  value INTEGER NOT NULL DEFAULT 0
);
