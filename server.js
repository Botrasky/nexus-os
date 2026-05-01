/**
 * NEXUS EDUCATIONAL OS — Express Backend
 * Founded by Vathanankbotra Dos
 * 
 * API Endpoints:
 *   GET /api/meta              → site metadata
 *   GET /api/domains           → all domain categories
 *   GET /api/courses           → all courses
 *   GET /api/courses?category= → filter by category
 *   GET /api/courses/:id       → single course detail
 *   GET /api/search?q=         → search courses
 */

const express = require('express');
const cors    = require('cors');
const path    = require('path');
const fs      = require('fs');

const app  = express();
const PORT = process.env.PORT || 3000;

// ── Middleware ────────────────────────────────────────────────
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ── Load Data ─────────────────────────────────────────────────
const DATA_PATH = path.join(__dirname, 'data', 'courses.json');
let db;

try {
  db = JSON.parse(fs.readFileSync(DATA_PATH, 'utf8'));
  console.log(`[NEXUS] Data loaded: ${db.courses.length} courses across ${db.meta.domains} domains`);
} catch (err) {
  console.error('[NEXUS] Failed to load data:', err.message);
  process.exit(1);
}

// ── Helper ────────────────────────────────────────────────────
function sendJSON(res, data, status = 200) {
  res.status(status).json({
    success: true,
    timestamp: new Date().toISOString(),
    ...data
  });
}

// ── Routes ────────────────────────────────────────────────────

// GET /api/meta
app.get('/api/meta', (req, res) => {
  sendJSON(res, { meta: db.meta });
});

// GET /api/domains
app.get('/api/domains', (req, res) => {
  sendJSON(res, {
    count: db.domains.length,
    domains: db.domains
  });
});

// GET /api/courses?category=xxx
app.get('/api/courses', (req, res) => {
  const { category } = req.query;
  let courses = db.courses;

  if (category && category !== 'all') {
    courses = courses.filter(c => c.category === category);
  }

  sendJSON(res, {
    count: courses.length,
    courses: courses.map(c => ({
      id:       c.id,
      tag:      c.tag,
      title:    c.title,
      category: c.category,
      accent:   c.accent,
      icon_glow:c.icon_glow,
      icon_type:c.icon_type,
      progress: c.progress,
      pills:    c.pills,
      desc:     c.desc
    }))
  });
});

// GET /api/courses/:id  (encode slashes as dashes in client)
app.get('/api/courses/:courseId(*)', (req, res) => {
  const start = performance.now();
  const targetId = req.params.courseId.toUpperCase();
  
  // Normalize both the request ID and the DB IDs to a dash-based format for matching
  const course = db.courses.find(c => {
    const normalizedDbId = c.id.replace(/\//g, '-').toUpperCase();
    return normalizedDbId === targetId || normalizedDbId.includes(targetId);
  });

  const duration = (performance.now() - start).toFixed(4);

  if (!course) {
    return res.status(404).json({ 
      success: false, 
      error: 'Course not found', 
      id: targetId,
      ms: duration 
    });
  }
  
  sendJSON(res, { course, ms: duration });
});

// GET /api/search?q=xxx
app.get('/api/search', (req, res) => {
  const q = (req.query.q || '').toLowerCase().trim();
  if (!q) {
    return sendJSON(res, { count: db.courses.length, courses: db.courses });
  }

  const results = db.courses.filter(c => {
    const haystack = [
      c.title, c.desc, c.category, c.tag,
      ...(c.pills || []),
      ...(c.modules || []).flatMap(m => [
        m.title,
        ...(m.lessons || []).map(l => l.name)
      ])
    ].join(' ').toLowerCase();
    return haystack.includes(q);
  });

  sendJSON(res, { query: q, count: results.length, courses: results });
});

// POST /api/shutdown
app.post('/api/shutdown', (req, res) => {
  console.log('\n[NEXUS] Shutdown command received. Closing server...');
  res.json({ success: true, message: 'Server shutting down' });
  setTimeout(() => {
    process.exit(0);
  }, 500);
});

// ── Serve SPA ─────────────────────────────────────────────────
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// ── Start ─────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n  ╔══════════════════════════════════════╗`);
  console.log(`  ║   NEXUS EDUCATIONAL OS v2.1          ║`);
  console.log(`  ║   Founded by Vathanankbotra Dos       ║`);
  console.log(`  ║   http://localhost:${PORT}               ║`);
  console.log(`  ╚══════════════════════════════════════╝\n`);
});
