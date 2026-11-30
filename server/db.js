// Lead Capture — SQLite database
import Database from 'better-sqlite3';
import path from 'path';

const db = new Database(path.join(process.cwd(), 'leads.db'));
db.pragma('journal_mode = WAL');

db.exec(`
  CREATE TABLE IF NOT EXISTS sites (
    id           TEXT PRIMARY KEY,
    name         TEXT NOT NULL,
    domain       TEXT NOT NULL,
    widget_id    TEXT NOT NULL UNIQUE,
    primary_color TEXT NOT NULL DEFAULT '#0a0a0a',
    accent_color  TEXT NOT NULL DEFAULT '#c5a058',
    created_at   TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS leads (
    id          TEXT PRIMARY KEY,
    site_id     TEXT NOT NULL,
    name        TEXT NOT NULL,
    email       TEXT NOT NULL,
    phone       TEXT,
    message     TEXT,
    source_url  TEXT,
    user_agent  TEXT,
    created_at  TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (site_id) REFERENCES sites(id) ON DELETE CASCADE
  );

  CREATE INDEX IF NOT EXISTS idx_leads_site_id ON leads(site_id);
  CREATE INDEX IF NOT EXISTS idx_leads_created_at ON leads(created_at);
`);

function normalizeSite(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    domain: row.domain,
    widgetId: row.widget_id,
    primaryColor: row.primary_color,
    accentColor: row.accent_color,
    createdAt: row.created_at,
  };
}

function normalizeLead(row) {
  if (!row) return null;
  return {
    id: row.id,
    siteId: row.site_id,
    name: row.name,
    email: row.email,
    phone: row.phone,
    message: row.message,
    sourceUrl: row.source_url,
    userAgent: row.user_agent,
    createdAt: row.created_at,
  };
}

export { db, normalizeSite, normalizeLead };
