'use strict';
// Vercel Function: every /api/* request (vercel.json rewrites /api/:path* here). Static, student-safe files are
// served by Vercel from public/; this Function holds the server code and the private grading registries.
// Server-only environment: DATABASE_URL (Neon), BLOB_READ_WRITE_TOKEN (private Blob), SESSION_SECRET,
// TEACHER_SETUP_KEY, APP_ORIGIN. Migrations run before deployment (lms/server/cloud/migrate.js), not here.
const {createDb} = require('../lms/server/cloud/db.js');
const {createBlobStore} = require('../lms/server/cloud/blob.js');
const {createApp} = require('../lms/server/cloud/app.js');

let app = null;
function getApp() {
  if (!app) app = createApp({db: createDb({url: process.env.DATABASE_URL}), blob: createBlobStore(), secure: true});
  return app;
}

module.exports = async (req, res) => {
  // Rewrites keep the original path in req.url; fall back to the rewritten "?__p=" form if a platform changes that.
  const u = new URL(req.url, 'http://x');
  if (!u.pathname.startsWith('/api/') || u.pathname === '/api/index') {
    const p = u.searchParams.get('__p');
    u.searchParams.delete('__p');
    req.url = '/api/' + String(p || '').replace(/^\/+/, '') + (u.search || '');
  } else if (u.searchParams.has('__p')) {
    u.searchParams.delete('__p');
    req.url = u.pathname + (u.search || '');
  }
  if (!process.env.DATABASE_URL || !process.env.SESSION_SECRET) {
    res.writeHead(503, {'Content-Type': 'application/json', 'Cache-Control': 'no-store'});
    return res.end(JSON.stringify({error: 'The LMS is not configured yet.'}));
  }
  return getApp().handle(req, res);
};
