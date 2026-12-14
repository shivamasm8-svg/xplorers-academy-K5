'use strict';
// Local development server for the cloud LMS: the same API as the Vercel Function, on embedded Postgres (PGlite)
// and a private local folder instead of Neon and Vercel Blob. Static files come from the same allowlist the
// deployment uses, so nothing private is served here either.
//   node lms/server/cloud/dev-server.js [port]        data in lms/server/data/cloud-dev (gitignored)
//   XP_CLOUD_DATA=<dir> to use another folder; DATABASE_URL=postgres://… to use a real Postgres instead.
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const PublicAssets = require('../public-assets.js');
const {createDb, migrate} = require('./db.js');
const {createBlobStore} = require('./blob.js');
const {createApp} = require('./app.js');

const ROOT = path.resolve(__dirname, '..', '..', '..');
const MIME = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.svg': 'image/svg+xml', '.gif': 'image/gif', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.ico': 'image/x-icon', '.txt': 'text/plain; charset=utf-8'};
// Same as the deployment bundle: the online LMS shows the full curriculum.
const withSettings = buf => Buffer.from(String(buf).replace(/(<meta name="viewport"[^>]*>)/, '$1\n<meta name="xa-curriculum" content="all">'));
const SHELL = /^\/(?:lms\/)?(?:academic-hub(?:\/(pre-k|kindergarten|grade-[1-8]))?(\/(math|elar|science)(\/[^/]+)?)?|(?:pre-k|kindergarten|grade-[1-8])(\/(math|elar|science)(\/[^/]+)?)?)\/?$/;

async function start({port = +(process.argv[2] || process.env.XP_PORT || 8095), dataDir = process.env.XP_CLOUD_DATA || path.join(__dirname, '..', 'data', 'cloud-dev'), memory = false, quiet = false} = {}) {
  fs.mkdirSync(dataDir, {recursive: true});
  if (!process.env.SESSION_SECRET) {
    const f = path.join(dataDir, 'dev-session-secret');
    if (!fs.existsSync(f)) fs.writeFileSync(f, crypto.randomBytes(48).toString('base64url'), {mode: 0o600});
    process.env.SESSION_SECRET = fs.readFileSync(f, 'utf8').trim();
  }
  const db = createDb(process.env.DATABASE_URL && !memory ? {} : memory ? {memory: true} : {pgliteDir: path.join(dataDir, 'pglite')});
  await migrate(db, quiet ? () => {} : m => console.log('  database: ' + m));
  const blob = createBlobStore({dir: path.join(dataDir, 'private-blob')});
  const app = createApp({db, blob, secure: false});
  const server = http.createServer(async (req, res) => {
    const u = new URL(req.url, 'http://x');
    if (u.pathname.startsWith('/api/')) return app.handle(req, res);
    if (u.pathname === '/') return res.writeHead(302, {Location: '/lms/'}).end();
    let rel; try { rel = decodeURIComponent(u.pathname); } catch (_) { return res.writeHead(400).end('Bad request'); }
    if (rel.endsWith('/')) rel += 'index.html';
    const asset = PublicAssets.resolve(rel); let data = asset && PublicAssets.read(asset);
    if (data && rel === '/lms/index.html') data = withSettings(data);
    const headers = {'Cache-Control': 'no-cache', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'same-origin', 'X-Frame-Options': 'SAMEORIGIN'};
    if (data) { res.writeHead(200, Object.assign({'Content-Type': MIME[path.extname(asset.file).toLowerCase()] || 'application/octet-stream', 'Content-Length': data.length}, headers)); return res.end(data); }
    if (SHELL.test(u.pathname)) { const shell = withSettings(fs.readFileSync(path.join(ROOT, 'lms', 'index.html'))); res.writeHead(200, Object.assign({'Content-Type': 'text/html; charset=utf-8'}, headers)); return res.end(shell); }
    res.writeHead(404, Object.assign({'Content-Type': 'text/plain; charset=utf-8'}, headers)); res.end('Not found');
  });
  await new Promise(ok => server.listen(port, '127.0.0.1', ok));
  if (!quiet) {
    console.log('Xplorers LMS (cloud mode, local development) on http://localhost:' + port + '/lms/');
    console.log('  Teacher setup key: ' + await app.store.setupKey());
  }
  return {server, db, app, close: async () => { await new Promise(ok => server.close(ok)); await db.close(); }};
}

if (require.main === module) start().catch(e => { console.error(e); process.exit(1); });
module.exports = {start};
