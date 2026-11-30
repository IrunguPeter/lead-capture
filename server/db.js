// Lead Capture — PostgreSQL database
import { Pool } from 'pg';

const pool = new Pool({
  host: process.env.PG_HOST || 'localhost',
  port: process.env.PG_PORT || 5432,
  user: process.env.PG_USER || 'leaduser',
  password: process.env.PG_PASSWORD || 'leadpass',
  database: process.env.PG_DATABASE || 'leads',
});

export async function query(text, params = []) {
  const start = Date.now();
  const res = await pool.query(text, params);
  const duration = Date.now() - start;
  return res;
}

export async function init() {
  await query(`
    CREATE TABLE IF NOT EXISTS sites (
      id           TEXT PRIMARY KEY,
      name         TEXT NOT NULL,
      domain       TEXT NOT NULL,
      widget_id    TEXT NOT NULL UNIQUE,
      primary_color TEXT NOT NULL DEFAULT '#0a0a0a',
      accent_color  TEXT NOT NULL DEFAULT '#c5a058',
      created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  await query(`
    CREATE TABLE IF NOT EXISTS leads (
      id          TEXT PRIMARY KEY,
      site_id     TEXT NOT NULL,
      name        TEXT NOT NULL,
      email       TEXT NOT NULL,
      phone       TEXT,
      message     TEXT,
      source_url  TEXT,
      user_agent  TEXT,
      created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      FOREIGN KEY (site_id) REFERENCES sites(id) ON DELETE CASCADE
    );
  `);

  await query(`CREATE INDEX IF NOT EXISTS idx_leads_site_id ON leads(site_id);`);
  await query(`CREATE INDEX IF NOT EXISTS idx_leads_created_at ON leads(created_at);`);
}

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

export { query, normalizeSite, normalizeLead };
export default pool;
