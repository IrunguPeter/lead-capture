// Lead Capture — Express API server
import express from 'express';
import cors from 'cors';
import { db, normalizeSite, normalizeLead } from './db.js';

const app = express();
const PORT = process.env.PORT || 5001;

// Middleware
app.use(cors());
app.use(express.json({ limit: '100kb' }));

// Security headers
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
  next();
});

// Helper: error response
function errorResponse(res, status, message, code) {
  return res.status(status).json({ error: message, code });
}

// Helper: generate short ID
function makeId() {
  return 'lc_' + crypto.randomUUID().replace(/-/g, '').slice(0, 16);
}

// ============ SITES ============

// Register a new website (returns widget config)
app.post('/api/sites', (req, res) => {
  const { name, domain, primaryColor = '#0a0a0a', accentColor = '#c5a058' } = req.body;

  if (!name || !domain) {
    return errorResponse(res, 400, 'Name and domain are required.', 'VALIDATION_ERROR');
  }

  const id = makeId();
  const widgetId = 'lcw_' + crypto.randomUUID().replace(/-/g, '').slice(0, 12);

  try {
    const stmt = db.prepare(
      `INSERT INTO sites (id, name, domain, widget_id, primary_color, accent_color)
       VALUES (?, ?, ?, ?, ?, ?)`
    );
    stmt.run(id, name, domain, widgetId, primaryColor, accentColor);

    res.status(201).json(normalizeSite(
      db.prepare('SELECT * FROM sites WHERE id = ?').get(id)
    ));
  } catch (err) {
    console.error('CREATE SITE ERROR:', err);
    return errorResponse(res, 500, 'Failed to create site.', 'SERVER_ERROR');
  }
});

// List all sites
app.get('/api/sites', (req, res) => {
  const rows = db.prepare('SELECT * FROM sites ORDER BY created_at DESC').all();
  res.json(rows.map(normalizeSite));
});

// Get single site
app.get('/api/sites/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM sites WHERE id = ?').get(req.params.id);
  if (!row) return errorResponse(res, 404, 'Site not found.', 'NOT_FOUND');
  res.json(normalizeSite(row));
});

// ============ LEADS ============

// Capture a lead (public endpoint used by the widget)
app.post('/api/leads', (req, res) => {
  const {
    siteId, name, email, phone, message, sourceUrl, userAgent
  } = req.body;

  if (!siteId || !name || !email) {
    return errorResponse(res, 400, 'siteId, name, and email are required.', 'VALIDATION_ERROR');
  }

  // Verify site exists
  const site = db.prepare('SELECT id FROM sites WHERE id = ?').get(siteId);
  if (!site) return errorResponse(res, 400, 'Invalid site.', 'VALIDATION_ERROR');

  const id = makeId();

  try {
    const stmt = db.prepare(
      `INSERT INTO leads (id, site_id, name, email, phone, message, source_url, user_agent)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    );
    stmt.run(id, siteId, name, email, phone || null, message || null, sourceUrl || null, userAgent || null);

    res.status(201).json({
      ...normalizeLead(db.prepare('SELECT * FROM leads WHERE id = ?').get(id)),
      message: 'Lead captured successfully.',
    });
  } catch (err) {
    console.error('CREATE LEAD ERROR:', err);
    return errorResponse(res, 500, 'Failed to capture lead.', 'SERVER_ERROR');
  }
});

// List leads (dashboard) with optional ?siteId=, ?q= search, ?status= filter
app.get('/api/leads', (req, res) => {
  const { siteId, q, limit = '50', offset = '0' } = req.query;

  let sql = 'SELECT * FROM leads';
  const params = [];
  const clauses = [];

  if (siteId) {
    clauses.push('site_id = ?');
    params.push(siteId);
  }
  if (q) {
    clauses.push('(name LIKE ? OR email LIKE ? OR phone LIKE ?)');
    const like = `%${q}%`;
    params.push(like, like, like);
  }

  if (clauses.length) sql += ' WHERE ' + clauses.join(' AND ');
  sql += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
  params.push(Number(limit), Number(offset));

  const rows = db.prepare(sql).all(params).map(normalizeLead);

  // Total count for pagination
  let countSql = 'SELECT COUNT(*) as total FROM leads';
  const countParams = [];
  const countClauses = [];
  if (siteId) {
    countClauses.push('site_id = ?');
    countParams.push(siteId);
  }
  if (q) {
    countClauses.push('(name LIKE ? OR email LIKE ? OR phone LIKE ?)');
    const like = `%${q}%`;
    countParams.push(like, like, like);
  }
  if (countClauses.length) countSql += ' WHERE ' + countClauses.join(' AND ');
  const total = db.prepare(countSql).get(countParams).total;

  res.json({ leads: rows, total, limit: Number(limit), offset: Number(offset) });
});

// Get single lead
app.get('/api/leads/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM leads WHERE id = ?').get(req.params.id);
  if (!row) return errorResponse(res, 404, 'Lead not found.', 'NOT_FOUND');
  res.json(normalizeLead(row));
});

// Delete a lead
app.delete('/api/leads/:id', (req, res) => {
  const existing = db.prepare('SELECT id FROM leads WHERE id = ?').get(req.params.id);
  if (!existing) return errorResponse(res, 404, 'Lead not found.', 'NOT_FOUND');
  db.prepare('DELETE FROM leads WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

// Export leads as CSV
app.get('/api/leads/export', (req, res) => {
  const { siteId } = req.query;
  let sql = 'SELECT * FROM leads';
  const params = [];
  if (siteId) {
    sql += ' WHERE site_id = ?';
    params.push(siteId);
  }
  sql += ' ORDER BY created_at DESC';

  const rows = db.prepare(sql).all(params);

  const headers = ['id', 'site_id', 'name', 'email', 'phone', 'message', 'source_url', 'created_at'];
  const escape = (v) => {
    if (v == null) return '';
    const s = String(v);
    if (s.includes(',') || s.includes('"') || s.includes('\n')) {
      return '"' + s.replace(/"/g, '""') + '"';
    }
    return s;
  };

  const lines = [headers.join(','), ...rows.map((r) =>
    [r.id, r.site_id, r.name, r.email, r.phone, r.message, r.source_url, r.created_at].map(escape).join(',')
  )].join('\n');

  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', `attachment; filename="leads-${new Date().toISOString().slice(0, 10)}.csv"`);
  res.send(lines);
});

// ============ STATS ============

app.get('/api/stats', (req, res) => {
  const { siteId } = req.query;
  const where = siteId ? 'WHERE site_id = ?' : '';
  const params = siteId ? [siteId] : [];

  const total = db.prepare(`SELECT COUNT(*) as c FROM leads ${where}`).get(params).c;
  const today = db.prepare(
    `SELECT COUNT(*) as c FROM leads ${where} ${where ? 'AND' : ''} date(created_at) = date('now')`
  ).get(params).c;
  const thisWeek = db.prepare(
    `SELECT COUNT(*) as c FROM leads ${where} ${where ? 'AND' : ''} date(created_at) >= date('now', '-6 days')`
  ).get(params).c;

  // Leads per day (last 7 days)
  const daily = db.prepare(
    `SELECT date(created_at) as day, COUNT(*) as c FROM leads ${where} ${where ? 'AND' : ''} date(created_at) >= date('now', '-6 days') GROUP BY day ORDER BY day`
  ).all(params);

  res.json({ total, today, thisWeek, daily });
});

app.listen(PORT, () => {
  console.log(`Lead Capture API listening on http://localhost:${PORT}`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('Shutting down...');
  db.close();
  process.exit(0);
});
