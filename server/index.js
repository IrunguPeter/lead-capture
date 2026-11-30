// Lead Capture — Express API server (PostgreSQL)
import express from 'express';
import cors from 'cors';
import pool, { query, init, normalizeSite, normalizeLead } from './db.js';

const app = express();
const PORT = process.env.PORT || 5001;

// Initialize database on startup
init().catch((err) => {
  console.error('Failed to initialize database:', err);
  process.exit(1);
});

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
app.post('/api/sites', async (req, res) => {
  const { name, domain, primaryColor = '#0a0a0a', accentColor = '#c5a058' } = req.body;

  if (!name || !domain) {
    return errorResponse(res, 400, 'Name and domain are required.', 'VALIDATION_ERROR');
  }

  const id = makeId();
  const widgetId = 'lcw_' + crypto.randomUUID().replace(/-/g, '').slice(0, 12);

  try {
    await query(
      `INSERT INTO sites (id, name, domain, widget_id, primary_color, accent_color)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [id, name, domain, widgetId, primaryColor, accentColor]
    );

    const { rows } = await query('SELECT * FROM sites WHERE id = $1', [id]);
    res.status(201).json(normalizeSite(rows[0]));
  } catch (err) {
    console.error('CREATE SITE ERROR:', err);
    return errorResponse(res, 500, 'Failed to create site.', 'SERVER_ERROR');
  }
});

// List all sites
app.get('/api/sites', async (req, res) => {
  const { rows } = await query('SELECT * FROM sites ORDER BY created_at DESC');
  res.json(rows.map(normalizeSite));
});

// Get single site
app.get('/api/sites/:id', async (req, res) => {
  const { rows } = await query('SELECT * FROM sites WHERE id = $1', [req.params.id]);
  if (!rows[0]) return errorResponse(res, 404, 'Site not found.', 'NOT_FOUND');
  res.json(normalizeSite(rows[0]));
});

// ============ LEADS ============

// Capture a lead (public endpoint used by the widget)
app.post('/api/leads', async (req, res) => {
  const { siteId, name, email, phone, message, sourceUrl, userAgent } = req.body;

  if (!siteId || !name || !email) {
    return errorResponse(res, 400, 'siteId, name, and email are required.', 'VALIDATION_ERROR');
  }

  // Verify site exists
  const site = await query('SELECT id FROM sites WHERE id = $1', [siteId]);
  if (!site.rows[0]) return errorResponse(res, 400, 'Invalid site.', 'VALIDATION_ERROR');

  const id = makeId();

  try {
    await query(
      `INSERT INTO leads (id, site_id, name, email, phone, message, source_url, user_agent)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [id, siteId, name, email, phone || null, message || null, sourceUrl || null, userAgent || null]
    );

    const { rows } = await query('SELECT * FROM leads WHERE id = $1', [id]);
    res.status(201).json({
      ...normalizeLead(rows[0]),
      message: 'Lead captured successfully.',
    });
  } catch (err) {
    console.error('CREATE LEAD ERROR:', err);
    return errorResponse(res, 500, 'Failed to capture lead.', 'SERVER_ERROR');
  }
});

// List leads (dashboard) with optional ?siteId=, ?q= search, ?status= filter
app.get('/api/leads', async (req, res) => {
  const { siteId, q, limit = '50', offset = '0' } = req.query;

  let sql = 'SELECT * FROM leads';
  const params = [];
  const clauses = [];
  let paramIdx = 1;

  if (siteId) {
    clauses.push(`site_id = $${paramIdx++}`);
    params.push(siteId);
  }
  if (q) {
    clauses.push(`(name ILIKE $${paramIdx} OR email ILIKE $${paramIdx + 1} OR phone ILIKE $${paramIdx + 2})`);
    const like = `%${q}%`;
    params.push(like, like, like);
    paramIdx += 3;
  }

  if (clauses.length) sql += ' WHERE ' + clauses.join(' AND ');
  sql += ` ORDER BY created_at DESC LIMIT $${paramIdx++} OFFSET $${paramIdx++}`;
  params.push(Number(limit), Number(offset));

  const { rows } = await query(sql, params);
  const leads = rows.map(normalizeLead);

  // Total count for pagination
  let countSql = 'SELECT COUNT(*) as total FROM leads';
  const countParams = [];
  const countClauses = [];
  let cIdx = 1;
  if (siteId) {
    countClauses.push(`site_id = $${cIdx++}`);
    countParams.push(siteId);
  }
  if (q) {
    countClauses.push(`(name ILIKE $${cIdx} OR email ILIKE $${cIdx + 1} OR phone ILIKE $${cIdx + 2})`);
    const like = `%${q}%`;
    countParams.push(like, like, like);
    cIdx += 3;
  }
  if (countClauses.length) countSql += ' WHERE ' + countClauses.join(' AND ');
  const { rows: countRows } = await query(countSql, countParams);
  const total = parseInt(countRows[0].total, 10);

  res.json({ leads, total, limit: Number(limit), offset: Number(offset) });
});

// Get single lead
app.get('/api/leads/:id', async (req, res) => {
  const { rows } = await query('SELECT * FROM leads WHERE id = $1', [req.params.id]);
  if (!rows[0]) return errorResponse(res, 404, 'Lead not found.', 'NOT_FOUND');
  res.json(normalizeLead(rows[0]));
});

// Delete a lead
app.delete('/api/leads/:id', async (req, res) => {
  const { rows } = await query('SELECT id FROM leads WHERE id = $1', [req.params.id]);
  if (!rows[0]) return errorResponse(res, 404, 'Lead not found.', 'NOT_FOUND');
  await query('DELETE FROM leads WHERE id = $1', [req.params.id]);
  res.json({ ok: true });
});

// Export leads as CSV
app.get('/api/leads/export', async (req, res) => {
  const { siteId } = req.query;
  let sql = 'SELECT * FROM leads';
  const params = [];
  let pIdx = 1;
  if (siteId) {
    sql += ` WHERE site_id = $${pIdx++}`;
    params.push(siteId);
  }
  sql += ' ORDER BY created_at DESC';

  const { rows } = await query(sql, params);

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

app.get('/api/stats', async (req, res) => {
  const { siteId } = req.query;
  const where = siteId ? 'WHERE site_id = $1' : '';
  const params = siteId ? [siteId] : [];

  const total = await query(`SELECT COUNT(*) as c FROM leads ${where}`, params);
  const today = await query(
    `SELECT COUNT(*) as c FROM leads ${where} ${where ? 'AND' : ''} created_at::date = CURRENT_DATE`,
    params
  );
  const thisWeek = await query(
    `SELECT COUNT(*) as c FROM leads ${where} ${where ? 'AND' : ''} created_at::date >= CURRENT_DATE - INTERVAL '6 days'`,
    params
  );

  const daily = await query(
    `SELECT created_at::date as day, COUNT(*) as c FROM leads ${where} ${where ? 'AND' : ''} created_at::date >= CURRENT_DATE - INTERVAL '6 days' GROUP BY day ORDER BY day`,
    params
  );

  res.json({
    total: parseInt(total.rows[0].c, 10),
    today: parseInt(today.rows[0].c, 10),
    thisWeek: parseInt(thisWeek.rows[0].c, 10),
    daily: daily.rows.map((r) => ({ day: r.day, c: parseInt(r.c, 10) })),
  });
});

app.listen(PORT, () => {
  console.log(`Lead Capture API listening on http://localhost:${PORT}`);
});

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('Shutting down...');
  await pool.end();
  process.exit(0);
});
